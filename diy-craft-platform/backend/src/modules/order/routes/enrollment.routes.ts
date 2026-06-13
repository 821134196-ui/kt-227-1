import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { EnrollmentController } from '../controllers/enrollment.controller';
import { authMiddleware } from '../../../common/middleware/auth.middleware';
import { rolesMiddleware } from '../../../common/middleware/roles.middleware';
import { UserRole } from '../../user/entities/User';

const router = Router();
const enrollmentController = new EnrollmentController(AppDataSource);

router.get('/my', authMiddleware, enrollmentController.getMyEnrollments);
router.get('/:id', authMiddleware, enrollmentController.getEnrollmentById);
router.get('/schedule/:scheduleId', authMiddleware, rolesMiddleware(UserRole.ADMIN, UserRole.LECTURER), enrollmentController.getScheduleEnrollments);
router.put('/:id/cancel', authMiddleware, enrollmentController.cancelEnrollment);
router.get('/check/:scheduleId', authMiddleware, enrollmentController.checkEnrollment);

export default router;
