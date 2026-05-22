import Session from '../models/Session.js';
import TaskPlan from '../models/TaskPlan.js';
import User from '../models/User.js';
import { createError } from '../middleware/errorHandler.js';

export const createPlan = async (req, res, next) => {
  try {
    const { goal, urgency, context, resources } = req.body;
    const session = await Session.create({
      userId: req.user._id,
      mode: 'taskpilot',
      title: goal.slice(0, 80),
      input: { goal, urgency, context, resources },
    });
    const plan = await TaskPlan.create({
      sessionId: session._id,
      goal, urgency: urgency || 'this_week',
      context: context || '',
      resourcesAvailable: resources || [],
    });
    const user = await User.findById(req.user._id);
    if (user) {
      await user.logActivity('taskpilot');
      await user.addXP(25);
    }
    res.status(201).json({ success: true, sessionId: session._id, planId: plan._id });
  } catch (err) { next(err); }
};

export const savePlanData = async (req, res, next) => {
  try {
    const { sessionId, planData } = req.body;
    const plan = await TaskPlan.findOneAndUpdate({ sessionId }, planData, { new: true, upsert: true });
    await Session.findByIdAndUpdate(sessionId, { output: { title: plan.title, category: plan.category } });
    res.json({ success: true, plan });
  } catch (err) { next(err); }
};

export const toggleStep = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { stepId, status } = req.body;
    const plan = await TaskPlan.findOne({ sessionId });
    if (!plan) return next(createError('Plan not found.', 404));
    const step = plan.steps.find(s => s.id === stepId);
    if (!step) return next(createError('Step not found.', 404));
    // Cycle: pending → in_progress → done
    const oldStatus = step.status;
    if (status) {
      step.status = status;
    } else {
      const cycle = ['pending', 'in_progress', 'done'];
      step.status = cycle[(cycle.indexOf(step.status) + 1) % 3];
    }
    if (step.status === 'done' && oldStatus !== 'done') {
      step.completedAt = new Date();
      const user = await User.findById(req.user._id);
      if (user) {
        user.stats.tasksCompleted = (user.stats.tasksCompleted || 0) + 1;
        await user.addXP(10);
      }
    }
    // Only one step in_progress at a time
    if (step.status === 'in_progress') {
      plan.steps.forEach(s => { if (s.id !== stepId && s.status === 'in_progress') s.status = 'pending'; });
    }
    const done = plan.steps.filter(s => s.status === 'done').length;
    plan.progressPercent = Math.round((done / plan.steps.length) * 100);
    if (plan.progressPercent === 100) {
      await Session.findOneAndUpdate({ _id: sessionId }, { isCompleted: true });
      const user = await User.findById(req.user._id);
      if (user) {
        await user.addXP(100);
      }
    }
    await plan.save();
    res.json({ success: true, step, progressPercent: plan.progressPercent });
  } catch (err) { next(err); }
};

export const breakdownStep = async (req, res, next) => {
  try {
    const { stepId } = req.params;
    const { sessionId } = req.body;
    const plan = await TaskPlan.findOne({ sessionId });
    if (!plan) return next(createError('Plan not found.', 404));
    const step = plan.steps.find(s => s.id === parseInt(stepId));
    if (!step) return next(createError('Step not found.', 404));
    res.json({ success: true, step });
  } catch (err) { next(err); }
};

export const getSession = async (req, res, next) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.user._id });
    const plan = await TaskPlan.findOne({ sessionId: req.params.id });
    if (!session) return next(createError('Session not found.', 404));
    res.json({ success: true, session, plan });
  } catch (err) { next(err); }
};

export const logPomodoroSession = async (req, res, next) => {
  try {
    const { sessionId, stepId } = req.params;
    const plan = await TaskPlan.findOne({ sessionId });
    if (!plan) return next(createError('Plan not found.', 404));

    await plan.logPomodoro(parseInt(stepId));

    const user = await User.findById(req.user._id);
    if (user) {
      await user.addXP(15);
    }

    res.json({ success: true, totalPomodorosCompleted: plan.totalPomodorosCompleted });
  } catch (err) { next(err); }
};

