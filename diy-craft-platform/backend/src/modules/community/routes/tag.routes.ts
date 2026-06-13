import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { TagController } from '../controllers/tag.controller';
import { authMiddleware } from '../../../common/middleware/auth.middleware';
import { rolesMiddleware } from '../../../common/middleware/roles.middleware';
import { UserRole } from '../../user/entities/User';

const router = Router();
const tagController = new TagController(AppDataSource);

router.get('/', tagController.findAll);
router.get('/hot', tagController.findHot);
router.get('/:id', tagController.findOne);
router.post('/', authMiddleware, rolesMiddleware(UserRole.ADMIN), tagController.create);
router.put('/:id', authMiddleware, rolesMiddleware(UserRole.ADMIN), tagController.update);
router.delete('/:id', authMiddleware, rolesMiddleware(UserRole.ADMIN), tagController.remove);

export default router;
