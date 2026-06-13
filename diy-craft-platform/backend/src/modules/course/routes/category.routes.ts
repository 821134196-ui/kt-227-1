import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { CategoryController } from '../controllers/category.controller';
import { authMiddleware } from '../../../common/middleware/auth.middleware';
import { rolesMiddleware } from '../../../common/middleware/roles.middleware';
import { UserRole } from '../../user/entities/User';

const router = Router();
const categoryController = new CategoryController(AppDataSource);

router.get('/tree', categoryController.findTree);
router.get('/stats', authMiddleware, rolesMiddleware(UserRole.ADMIN), categoryController.getStats);
router.get('/', categoryController.findAll);
router.get('/:id', categoryController.findOne);
router.post('/', authMiddleware, rolesMiddleware(UserRole.ADMIN), categoryController.create);
router.put('/:id', authMiddleware, rolesMiddleware(UserRole.ADMIN), categoryController.update);
router.delete('/:id', authMiddleware, rolesMiddleware(UserRole.ADMIN), categoryController.remove);

export default router;
