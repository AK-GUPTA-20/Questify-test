import { Router } from 'express';
import { createPlan, savePlanData, toggleStep, breakdownStep, getSession, logPomodoroSession } from '../controllers/taskpilotController.js';
import { protect } from '../middleware/protect.js';

const router = Router();
router.use(protect);

router.post('/plan', createPlan);
router.post('/plan/save', savePlanData);
router.patch('/session/:sessionId/step', toggleStep);
router.post('/step/:stepId/breakdown', breakdownStep);
router.post('/session/:sessionId/step/:stepId/pomodoro', logPomodoroSession);
router.get('/session/:id', getSession);

export default router;
