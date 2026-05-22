import Session from '../models/Session.js';
import CodeAnalysis from '../models/CodeAnalysis.js';
import TravelPlan from '../models/TravelPlan.js';
import LearningPlan from '../models/LearningPlan.js';
import TaskPlan from '../models/TaskPlan.js';
import { createError } from '../middleware/errorHandler.js';

export const getAllSessions = async (req, res, next) => {
  try {
    const { mode, page = 1, limit = 20, search, startDate, endDate } = req.query;
    const query = { userId: req.user._id };
    if (mode && mode !== 'all') query.mode = mode;
    if (search) query.title = { $regex: search, $options: 'i' };
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [sessions, total] = await Promise.all([
      Session.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Session.countDocuments(query),
    ]);
    res.json({ success: true, sessions, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { next(err); }
};

export const getSession = async (req, res, next) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.user._id });
    if (!session) return next(createError('Session not found.', 404));
    res.json({ success: true, session });
  } catch (err) { next(err); }
};

export const deleteSession = async (req, res, next) => {
  try {
    const session = await Session.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!session) return next(createError('Session not found.', 404));
    res.json({ success: true, message: 'Session deleted.' });
  } catch (err) { next(err); }
};

export const toggleFavourite = async (req, res, next) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.user._id });
    if (!session) return next(createError('Session not found.', 404));
    session.isFavourite = !session.isFavourite;
    await session.save();
    res.json({ success: true, isFavourite: session.isFavourite });
  } catch (err) { next(err); }
};

export const shareSession = async (req, res, next) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.user._id });
    if (!session) return next(createError('Session not found.', 404));

    await session.enableSharing(7); // generates shareToken, sets isShared to true and expires in 7 days

    const updated = await Session.findById(session._id);
    res.json({
      success: true,
      shareToken: updated.shareToken,
      shareExpiresAt: updated.shareExpiresAt,
      isShared: updated.isShared,
    });
  } catch (err) { next(err); }
};

export const getSharedSession = async (req, res, next) => {
  try {
    const { token } = req.params;
    const session = await Session.findOne({ shareToken: token });
    if (!session) return next(createError('Shared session not found or link invalid.', 404));

    if (session.shareExpiresAt && session.shareExpiresAt < new Date()) {
      return next(createError('This shared link has expired.', 410));
    }

    await session.recordView();

    let modeData = null;
    if (session.mode === 'codequest') {
      modeData = await CodeAnalysis.findOne({ sessionId: session._id });
    } else if (session.mode === 'tripflow') {
      modeData = await TravelPlan.findOne({ sessionId: session._id });
    } else if (session.mode === 'learnsprint') {
      modeData = await LearningPlan.findOne({ sessionId: session._id });
    } else if (session.mode === 'taskpilot') {
      modeData = await TaskPlan.findOne({ sessionId: session._id });
    }

    res.json({
      success: true,
      session: {
        mode: session.mode,
        title: session.title,
        input: session.input,
        createdAt: session.createdAt,
        viewCount: session.viewCount + 1,
      },
      modeData,
    });
  } catch (err) { next(err); }
};
