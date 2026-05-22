import { Router } from 'express';
import { createPlan, savePlanData, getSession } from '../controllers/tripflowController.js';
import { protect } from '../middleware/protect.js';

const router = Router();
router.use(protect);

router.post('/plan', createPlan);
router.post('/plan/save', savePlanData);
router.get('/session/:id', getSession);

export default router;
