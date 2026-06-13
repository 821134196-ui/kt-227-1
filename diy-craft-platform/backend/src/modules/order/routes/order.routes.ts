import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { OrderController } from '../controllers/order.controller';
import { authMiddleware } from '../../../common/middleware/auth.middleware';
import { rolesMiddleware } from '../../../common/middleware/roles.middleware';
import { UserRole } from '../../user/entities/User';

const router = Router();
const orderController = new OrderController(AppDataSource);

router.post('/', authMiddleware, orderController.createOrder);
router.get('/my', authMiddleware, orderController.getMyOrders);
router.get('/all', authMiddleware, rolesMiddleware(UserRole.ADMIN), orderController.getAllOrders);
router.get('/:id', authMiddleware, orderController.getOrderById);
router.put('/:id/cancel', authMiddleware, orderController.cancelOrder);
router.put('/:id/admin-cancel', authMiddleware, rolesMiddleware(UserRole.ADMIN), orderController.adminCancelOrder);

export default router;
