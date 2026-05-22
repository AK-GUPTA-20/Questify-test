import { Router } from 'express';
import { createRoadmap, saveRoadmapData, submitQuiz, completePhase, getSession, getPublicRoadmaps, togglePublicRoadmap, upvoteRoadmap, clonePublicRoadmap } from '../controllers/learnsprintController.js';
import { protect } from '../middleware/protect.js';

const router = Router();
router.use(protect);

router.get('/explore', getPublicRoadmaps);
router.post('/roadmap', createRoadmap);
router.post('/roadmap/save', saveRoadmapData);
router.post('/quiz/submit', submitQuiz);
router.patch('/session/:id/phase/complete', completePhase);
router.get('/session/:id', getSession);
router.patch('/session/:id/toggle-public', togglePublicRoadmap);
router.post('/session/:id/upvote', upvoteRoadmap);
router.post('/session/:id/clone', clonePublicRoadmap);

export default router;
