import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { CourseScheduleController } from '../controllers/course-schedule.controller';
import { authMiddleware } from '../../../common/middleware/auth.middleware';
import { rolesMiddleware } from '../../../common/middleware/roles.middleware';
import { UserRole } from '../../user/entities/User';

const router = Router();
const scheduleController = new CourseScheduleController(AppDataSource);

router.get('/calendar', scheduleController.getCalendar);
router.get('/calendar/month', scheduleController.getMonthCalendar);
router.get('/calendar/week', scheduleController.getWeekCalendar);
router.get('/', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), scheduleController.findAll);
router.get('/my', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), scheduleController.findMySchedules);
router.get('/course/:courseId', scheduleController.findByCourseId);
router.get('/:id/availability', scheduleController.checkAvailability);
router.get('/:id', scheduleController.findOne);
router.post('/', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), scheduleController.create);
router.post('/:id/increment-enrollment', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), scheduleController.incrementEnrollment);
router.post('/:id/decrement-enrollment', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), scheduleController.decrementEnrollment);
router.post('/:id/cancel', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), scheduleController.cancel);
router.put('/:id', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), scheduleController.update);
router.delete('/:id', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), scheduleController.remove);

export default router;
