import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { ClassroomController } from '../controllers/classroom.controller';
import { authMiddleware } from '../../../common/middleware/auth.middleware';
import { rolesMiddleware } from '../../../common/middleware/roles.middleware';
import { UserRole } from '../../user/entities/User';

const router = Router();
const classroomController = new ClassroomController(AppDataSource);

router.get('/', authMiddleware, classroomController.findAll);
router.get('/:id', authMiddleware, classroomController.findOne);
router.post('/', authMiddleware, rolesMiddleware(UserRole.ADMIN), classroomController.create);
router.put('/:id', authMiddleware, rolesMiddleware(UserRole.ADMIN), classroomController.update);
router.patch('/:id/status', authMiddleware, rolesMiddleware(UserRole.ADMIN), classroomController.setStatus);
router.delete('/:id', authMiddleware, rolesMiddleware(UserRole.ADMIN), classroomController.remove);

export default router;
