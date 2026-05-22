import jwt from 'jsonwebtoken';
import { createError } from './errorHandler.js';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) return next(createError('Not authorized. Please log in.', 401));

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return next(createError('User not found.', 401));

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};
