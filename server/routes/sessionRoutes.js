import { Router } from 'express';
import { getAllSessions, getSession, deleteSession, toggleFavourite, shareSession, getSharedSession } from '../controllers/sessionController.js';
import { protect } from '../middleware/protect.js';

const router = Router();

// Public route to view shared sessions
router.get('/share/:token', getSharedSession);

router.use(protect);

router.get('/', getAllSessions);
router.get('/:id', getSession);
router.delete('/:id', deleteSession);
router.patch('/:id/favourite', toggleFavourite);
router.post('/:id/share', shareSession);

export default router;
