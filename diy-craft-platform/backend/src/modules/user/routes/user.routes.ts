import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { UserController } from '../controllers/user.controller';
import { authMiddleware } from '../../../common/middleware/auth.middleware';

const router = Router();
const userController = new UserController(AppDataSource);

router.get('/', authMiddleware, userController.getUsers);
router.get('/:id', authMiddleware, userController.getUserById);
router.put('/profile', authMiddleware, userController.updateProfile);
router.put('/:id/status', authMiddleware, userController.updateUserStatus);
router.delete('/:id', authMiddleware, userController.deleteUser);

export default router;
