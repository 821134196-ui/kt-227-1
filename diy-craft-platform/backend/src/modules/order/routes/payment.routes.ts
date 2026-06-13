import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { PaymentController } from '../controllers/payment.controller';
import { authMiddleware } from '../../../common/middleware/auth.middleware';

const router = Router();
const paymentController = new PaymentController(AppDataSource);

router.post('/:orderId', authMiddleware, paymentController.createPayment);
router.post('/sandbox/:paymentNo', paymentController.sandboxPay);
router.post('/callback', paymentController.paymentCallback);
router.get('/:paymentNo', authMiddleware, paymentController.getPaymentByNo);
router.get('/order/:orderId', authMiddleware, paymentController.getOrderPayments);

export default router;
