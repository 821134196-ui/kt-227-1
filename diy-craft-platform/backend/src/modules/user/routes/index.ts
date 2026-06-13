import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import instructorRoutes from './instructor.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/instructors', instructorRoutes);

export default router;
