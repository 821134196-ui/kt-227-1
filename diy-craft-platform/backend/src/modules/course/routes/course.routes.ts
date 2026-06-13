import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { CourseController } from '../controllers/course.controller';
import { authMiddleware } from '../../../common/middleware/auth.middleware';
import { rolesMiddleware } from '../../../common/middleware/roles.middleware';
import { UserRole } from '../../user/entities/User';

const router = Router();
const courseController = new CourseController(AppDataSource);

router.get('/published', courseController.findPublished);
router.get('/', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), courseController.findAll);
router.get('/my', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), courseController.findMyCourses);
router.get('/:id', courseController.findOne);
router.post('/', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), courseController.create);
router.put('/:id', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), courseController.update);
router.delete('/:id', authMiddleware, rolesMiddleware(UserRole.ADMIN), courseController.remove);
router.post('/:id/publish', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), courseController.publish);
router.post('/:id/archive', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), courseController.archive);

export default router;
