import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { RefundController } from '../controllers/refund.controller';
import { authMiddleware } from '../../../common/middleware/auth.middleware';
import { rolesMiddleware } from '../../../common/middleware/roles.middleware';
import { UserRole } from '../../user/entities/User';

const router = Router();
const refundController = new RefundController(AppDataSource);

router.post('/', authMiddleware, refundController.createRefund);
router.get('/my', authMiddleware, refundController.getMyRefunds);
router.get('/:id', authMiddleware, refundController.getRefundById);
router.get('/order/:orderId', authMiddleware, refundController.getOrderRefunds);
router.put('/:id/approve', authMiddleware, rolesMiddleware(UserRole.ADMIN), refundController.approveRefund);
router.put('/:id/reject', authMiddleware, rolesMiddleware(UserRole.ADMIN), refundController.rejectRefund);

export default router;
