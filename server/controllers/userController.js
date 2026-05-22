import User from '../models/User.js';
import Session from '../models/Session.js';
import { createError } from '../middleware/errorHandler.js';

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, user });
  } catch (err) { next(err); }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, bio, username, preferredLanguage, timezone, avatarColor, settings } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return next(createError('User not found.', 404));

    if (username !== undefined) {
      const trimmed = username.trim().toLowerCase();
      if (trimmed) {
        const existing = await User.findOne({ username: trimmed, _id: { $ne: req.user._id } });
        if (existing) return next(createError('Username is already taken.', 400));
        user.username = trimmed;
      } else {
        user.username = undefined; // Allow clearing username if sent empty/falsy
      }
    }

    if (name !== undefined) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (preferredLanguage !== undefined) user.preferredLanguage = preferredLanguage;
    if (timezone !== undefined) user.timezone = timezone;
    if (avatarColor !== undefined) user.avatarColor = avatarColor;
    if (settings !== undefined) {
      user.settings = { ...user.settings.toObject(), ...settings };
    }

    await user.save();
    res.json({ success: true, user });
  } catch (err) { next(err); }
};

export const getStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [user, sessions, favCount, weeklyRaw] = await Promise.all([
      User.findById(userId),
      Session.find({ userId }),
      Session.countDocuments({ userId, isFavourite: true }),
      Session.aggregate([
        { $match: { userId, createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
        { $group: { _id: { $dayOfWeek: '$createdAt' }, count: { $sum: 1 } } },
      ]),
    ]);

    if (!user) return next(createError('User not found.', 404));

    const modeBreakdown = { codequest: 0, tripflow: 0, learnsprint: 0, taskpilot: 0 };
    sessions.forEach(s => { if (modeBreakdown[s.mode] !== undefined) modeBreakdown[s.mode]++; });

    const weeklyActivity = Array(7).fill(0);
    weeklyRaw.forEach(d => { weeklyActivity[(d._id - 1 + 6) % 7] += d.count; });

    res.json({
      success: true,
      totalSessions: sessions.length,
      activeSprints: sessions.filter(s => !s.isCompleted).length,
      problemsSolved: user.stats.problemsSolved || modeBreakdown.codequest,
      tasksCompleted: user.stats.tasksCompleted || sessions.filter(s => s.mode === 'taskpilot' && s.isCompleted).length,
      favourites: favCount,
      modeBreakdown,
      weeklyActivity,
      xp: user.xp,
      level: user.level,
      badges: user.badges,
      hintTokens: user.hintTokens,
      currentStreak: user.stats.currentStreak || 0,
      longestStreak: user.stats.longestStreak || 0,
    });
  } catch (err) { next(err); }
};

export const deleteAccount = async (req, res, next) => {
  try {
    await Session.deleteMany({ userId: req.user._id });
    await User.findByIdAndDelete(req.user._id);
    res.cookie('token', '', { httpOnly: true, expires: new Date(0) });
    res.json({ success: true, message: 'Account deleted.' });
  } catch (err) { next(err); }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) return next(createError('Current password is incorrect.', 401));
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (err) { next(err); }
};

export const replenishHints = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return next(createError('User not found.', 404));
    await user.replenishHints();
    res.json({ success: true, hintTokens: user.hintTokens });
  } catch (err) { next(err); }
};

export const getLeaderboard = async (req, res, next) => {
  try {
    const users = await User.find({})
      .sort({ xp: -1 })
      .limit(20)
      .select('name username avatar avatarColor xp level badges stats.longestStreak');
    res.json({ success: true, users });
  } catch (err) { next(err); }
};

