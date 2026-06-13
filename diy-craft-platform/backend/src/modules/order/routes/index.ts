import { Router } from 'express';
import orderRoutes from './order.routes';
import enrollmentRoutes from './enrollment.routes';
import paymentRoutes from './payment.routes';
import refundRoutes from './refund.routes';

const router = Router();

router.use('/orders', orderRoutes);
router.use('/enrollments', enrollmentRoutes);
router.use('/payments', paymentRoutes);
router.use('/refunds', refundRoutes);

export default router;
