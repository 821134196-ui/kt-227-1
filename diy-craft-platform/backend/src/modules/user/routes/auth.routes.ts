import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { AuthController } from '../controllers/auth.controller';
import { authMiddleware } from '../../../common/middleware/auth.middleware';

const router = Router();
const authController = new AuthController(AppDataSource);

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/logout', authMiddleware, authController.logout);
router.post('/refresh-token', authController.refreshToken);
router.get('/profile', authMiddleware, authController.getProfile);

export default router;
