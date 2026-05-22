import Session from '../models/Session.js';
import LearningPlan from '../models/LearningPlan.js';
import User from '../models/User.js';
import { fetchVideos } from '../services/youtubeService.js';
import { createError } from '../middleware/errorHandler.js';

export const createRoadmap = async (req, res, next) => {
  try {
    const { topic, level, availableTime, learningGoal, learningStyle } = req.body;
    const session = await Session.create({
      userId: req.user._id,
      mode: 'learnsprint',
      title: `Learn: ${topic}`,
      input: { topic, level, availableTime, learningGoal, learningStyle },
    });
    const videos = await fetchVideos(topic, level);
    const plan = await LearningPlan.create({
      sessionId: session._id,
      userId: req.user._id,
      topic, level, availableTime, learningGoal,
      learningStyle: learningStyle || [],
      videos,
    });
    const user = await User.findById(req.user._id);
    if (user) {
      await user.logActivity('learnsprint');
      await user.addXP(25);
    }
    res.status(201).json({ success: true, sessionId: session._id, planId: plan._id, videos });
  } catch (err) { next(err); }
};

export const saveRoadmapData = async (req, res, next) => {
  try {
    const { sessionId, roadmap, quiz, notesSummary, relatedTopics, flashcards } = req.body;
    const plan = await LearningPlan.findOneAndUpdate(
      { sessionId },
      { roadmap, quiz, notesSummary, relatedTopics, flashcards },
      { new: true }
    );
    await Session.findByIdAndUpdate(sessionId, { output: { notesSummary }, isCompleted: true });
    const user = await User.findById(req.user._id);
    if (user) {
      await user.addXP(100);
    }
    res.json({ success: true, plan });
  } catch (err) { next(err); }
};

export const submitQuiz = async (req, res, next) => {
  try {
    const { sessionId, answers } = req.body;
    const plan = await LearningPlan.findOne({ sessionId });
    if (!plan) return next(createError('Plan not found.', 404));
    let score = 0;
    plan.quiz.forEach((q, i) => { if (answers[i] === q.correct) score++; });
    plan.quizScore = score;
    plan.quizAnswers = answers;
    await plan.save();
    res.json({ success: true, score, total: plan.quiz.length });
  } catch (err) { next(err); }
};

export const completePhase = async (req, res, next) => {
  try {
    const { sessionId, phaseIndex } = req.body;
    const plan = await LearningPlan.findOne({ sessionId });
    if (!plan) return next(createError('Plan not found.', 404));
    if (!plan.completedPhases.includes(phaseIndex)) plan.completedPhases.push(phaseIndex);
    if (plan.roadmap[phaseIndex]) plan.roadmap[phaseIndex].isCompleted = true;
    await plan.save();
    res.json({ success: true, completedPhases: plan.completedPhases });
  } catch (err) { next(err); }
};

export const getSession = async (req, res, next) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.user._id });
    const plan = await LearningPlan.findOne({ sessionId: req.params.id });
    if (!session) return next(createError('Session not found.', 404));
    res.json({ success: true, session, plan });
  } catch (err) { next(err); }
};

export const getPublicRoadmaps = async (req, res, next) => {
  try {
    const { search, level } = req.query;
    const query = { isPublic: true };
    if (search) {
      query.topic = { $regex: search, $options: 'i' };
    }
    if (level) {
      query.level = level;
    }
    const plans = await LearningPlan.find(query)
      .populate('userId', 'name avatarColor avatar')
      .sort({ upvotes: -1, createdAt: -1 })
      .limit(30);
    res.json({ success: true, plans });
  } catch (err) { next(err); }
};

export const togglePublicRoadmap = async (req, res, next) => {
  try {
    const { id } = req.params;
    const plan = await LearningPlan.findOne({ sessionId: id });
    if (!plan) return next(createError('Learning plan not found.', 404));

    const session = await Session.findById(id);
    if (!session || session.userId.toString() !== req.user._id.toString()) {
      return next(createError('Unauthorized to publish this plan.', 403));
    }

    plan.isPublic = !plan.isPublic;
    if (!plan.userId) plan.userId = req.user._id;
    await plan.save();

    res.json({ success: true, isPublic: plan.isPublic });
  } catch (err) { next(err); }
};

export const upvoteRoadmap = async (req, res, next) => {
  try {
    const { id } = req.params;
    const plan = await LearningPlan.findOne({ sessionId: id });
    if (!plan) return next(createError('Learning plan not found.', 404));

    plan.upvotes = (plan.upvotes || 0) + 1;
    await plan.save();

    res.json({ success: true, upvotes: plan.upvotes });
  } catch (err) { next(err); }
};

export const clonePublicRoadmap = async (req, res, next) => {
  try {
    const { id } = req.params;
    const sourcePlan = await LearningPlan.findOne({ sessionId: id });
    if (!sourcePlan) return next(createError('Learning plan not found.', 404));

    const newSession = await Session.create({
      userId: req.user._id,
      mode: 'learnsprint',
      title: `Learn: ${sourcePlan.topic} (Cloned)`,
      input: {
        topic: sourcePlan.topic,
        level: sourcePlan.level,
        availableTime: sourcePlan.availableTime,
        learningGoal: sourcePlan.learningGoal,
        learningStyle: sourcePlan.learningStyle || [],
      },
    });

    const newPlan = await LearningPlan.create({
      sessionId: newSession._id,
      userId: req.user._id,
      topic: sourcePlan.topic,
      level: sourcePlan.level,
      availableTime: sourcePlan.availableTime,
      learningGoal: sourcePlan.learningGoal,
      learningStyle: sourcePlan.learningStyle || [],
      roadmap: sourcePlan.roadmap.map(p => ({
        phaseNumber: p.phaseNumber,
        title: p.title,
        concepts: p.concepts,
        keyTerms: p.keyTerms,
        estimatedTime: p.estimatedTime,
        resources: p.resources,
        isCompleted: false,
      })),
      videos: sourcePlan.videos,
      quiz: sourcePlan.quiz.map(q => ({
        question: q.question,
        options: q.options,
        correct: q.correct,
        explanation: q.explanation,
        difficulty: q.difficulty,
        topic: q.topic,
      })),
      flashcards: sourcePlan.flashcards.map(f => ({
        front: f.front,
        back: f.back,
        phase: f.phase,
        mastered: false,
      })),
      notesSummary: sourcePlan.notesSummary,
      relatedTopics: sourcePlan.relatedTopics,
    });

    const user = await User.findById(req.user._id);
    if (user) {
      await user.logActivity('learnsprint');
      await user.addXP(25);
    }

    res.status(201).json({ success: true, sessionId: newSession._id });
  } catch (err) { next(err); }
};


