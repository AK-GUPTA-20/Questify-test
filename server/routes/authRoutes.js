import { Router } from 'express';
import { body } from 'express-validator';
import { register, login, logout, getMe, forgotPassword, resetPassword } from '../controllers/authController.js';
import { protect } from '../middleware/protect.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

router.post('/register', authLimiter, [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 50 }),
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
], validateRequest, register);

router.post('/login', authLimiter, [
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
], validateRequest, login);

router.post('/logout', logout);
router.get('/me', protect, getMe);
router.post('/forgot-password', authLimiter, [
  body('email').isEmail().normalizeEmail(),
], validateRequest, forgotPassword);
router.post('/reset-password/:token', [
  body('password').isLength({ min: 6 }),
], validateRequest, resetPassword);

export default router;
