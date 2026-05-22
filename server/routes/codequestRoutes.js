import { Router } from 'express';
import { startSession, nextPhase, executeUserCode, getSession } from '../controllers/codequestController.js';
import { protect } from '../middleware/protect.js';
import { aiLimiter } from '../middleware/rateLimiter.js';

const router = Router();
router.use(protect);

router.post('/start', startSession);
router.post('/next-phase', nextPhase);
router.post('/execute', aiLimiter, executeUserCode);
router.get('/session/:id', getSession);

export default router;
