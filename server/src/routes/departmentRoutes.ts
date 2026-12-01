import { Router } from 'express';
import {
  getDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
} from '../controllers/departmentController.ts';
import { authenticate, authorize } from '../middleware/auth.ts';

const router = Router();

router.get('/', getDepartments);
router.get('/:id', getDepartmentById);
router.post('/', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), createDepartment);
router.patch('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), updateDepartment);

export default router;
