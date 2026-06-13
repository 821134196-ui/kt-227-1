import { Router } from 'express';
import courseRoutes from './course.routes';
import scheduleRoutes from './schedule.routes';
import categoryRoutes from './category.routes';
import classroomRoutes from './classroom.routes';

const router = Router();

router.use('/courses', courseRoutes);
router.use('/schedules', scheduleRoutes);
router.use('/categories', categoryRoutes);
router.use('/classrooms', classroomRoutes);

export default router;
