import { Router } from 'express';
import { register, login, refreshTokenHandler, getMe, logout } from '../controllers/authController.ts';
import { authenticate } from '../middleware/auth.ts';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh-token', refreshTokenHandler);
router.get('/me', authenticate, getMe);
router.post('/logout', logout);

export default router;
