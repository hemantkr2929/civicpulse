import { Router } from 'express';
import {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  reopenComplaint,
  upvoteComplaint,
  getNearbyComplaints,
  assignComplaint,
  mergeComplaints,
  recordWorkDone,
  trackComplaint,
  publicCitizenAction,
} from '../controllers/complaintController.ts';
import { authenticate, optionalAuthenticate, authorize } from '../middleware/auth.ts';

const router = Router();

router.get('/track/:ticketNumber', trackComplaint);
router.post('/:id/citizen-action', publicCitizenAction);
router.get('/nearby', getNearbyComplaints);
router.get('/', optionalAuthenticate, getComplaints);
router.get('/:id', getComplaintById);
router.post('/', optionalAuthenticate, createComplaint);
router.patch('/:id/status', authenticate, updateComplaintStatus);
router.post('/:id/work-done', authenticate, authorize('STAFF', 'ADMIN', 'SUPER_ADMIN'), recordWorkDone);
router.post('/:id/reopen', authenticate, reopenComplaint);
router.post('/:id/upvote', authenticate, upvoteComplaint);
router.post('/:id/assign', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), assignComplaint);
router.post('/:id/merge', authenticate, mergeComplaints);

export default router;
