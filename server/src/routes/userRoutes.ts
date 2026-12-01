import { Router } from 'express';
import { getUsers, updateUserRole } from '../controllers/userController.ts';
import { authenticate, authorize } from '../middleware/auth.ts';

const router = Router();

router.get('/', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), getUsers);
router.patch('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), updateUserRole);

export default router;
