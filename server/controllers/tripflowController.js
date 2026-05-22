import Session from '../models/Session.js';
import TravelPlan from '../models/TravelPlan.js';
import User from '../models/User.js';
import { generateMapUrl } from '../services/mapsService.js';
import { createError } from '../middleware/errorHandler.js';

export const createPlan = async (req, res, next) => {
  try {
    const { source, destination, budgetType, travelMode, departureDate, travelers, preferences } = req.body;
    const mapEmbedUrl = generateMapUrl(source, destination);
    const session = await Session.create({
      userId: req.user._id,
      mode: 'tripflow',
      title: `${source} → ${destination}`,
      input: { source, destination, budgetType, travelMode, departureDate, travelers, preferences },
    });
    const plan = await TravelPlan.create({
      sessionId: session._id,
      source, destination, budgetType, travelMode, departureDate,
      travelers: travelers || 1,
      preferences: preferences || [],
      mapEmbedUrl,
    });
    const user = await User.findById(req.user._id);
    if (user) {
      await user.logActivity('tripflow');
      await user.addXP(25);
    }
    res.status(201).json({ success: true, sessionId: session._id, planId: plan._id, mapEmbedUrl });
  } catch (err) { next(err); }
};

export const savePlanData = async (req, res, next) => {
  try {
    const { sessionId, planData } = req.body;
    const plan = await TravelPlan.findOneAndUpdate({ sessionId }, planData, { new: true });
    await Session.findByIdAndUpdate(sessionId, { isCompleted: true, output: planData });
    const user = await User.findById(req.user._id);
    if (user) {
      await user.addXP(100);
    }
    res.json({ success: true, plan });
  } catch (err) { next(err); }
};

export const getSession = async (req, res, next) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.user._id });
    const plan = await TravelPlan.findOne({ sessionId: req.params.id });
    if (!session) return next(createError('Session not found.', 404));
    res.json({ success: true, session, plan });
  } catch (err) { next(err); }
};
