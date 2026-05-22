import { Router } from 'express';
import { getProfile, updateProfile, getStats, deleteAccount, changePassword, replenishHints, getLeaderboard } from '../controllers/userController.js';
import { protect } from '../middleware/protect.js';

const router = Router();
router.use(protect);

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);
router.patch('/password', changePassword);
router.patch('/hints/replenish', replenishHints);
router.get('/stats', getStats);
router.get('/leaderboard', getLeaderboard);
router.delete('/account', deleteAccount);

export default router;
