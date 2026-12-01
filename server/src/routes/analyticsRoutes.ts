import { Router } from 'express';
import { getOverviewStats } from '../controllers/analyticsController.ts';
import { authenticate } from '../middleware/auth.ts';

const router = Router();

router.get('/overview', authenticate, getOverviewStats);

export default router;
