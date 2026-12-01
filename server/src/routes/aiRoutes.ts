import { Router } from 'express';
import { getPredictions, overridePrediction, getHotspots } from '../controllers/aiController.ts';
import { authenticate, authorize } from '../middleware/auth.ts';

const router = Router();

router.get('/predictions', authenticate, authorize('ADMIN', 'SUPER_ADMIN', 'STAFF'), getPredictions);
router.patch('/predictions/:id/override', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), overridePrediction);
router.get('/hotspots', getHotspots);

export default router;
