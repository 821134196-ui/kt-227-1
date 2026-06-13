import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { StockController } from '../controllers/stock.controller';
import { authMiddleware } from '../../../common/middleware/auth.middleware';
import { rolesMiddleware } from '../../../common/middleware/roles.middleware';
import { validationMiddleware } from '../../../common/middleware/validation.middleware';
import { UserRole } from '../../user/entities/User';
import { StockAdjustDto, StockCheckDto } from '../dto/stock-adjust.dto';

const router = Router();
const stockController = new StockController(AppDataSource);

router.get('/logs', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), stockController.findLogs);
router.get('/logs/package/:packageId', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), stockController.findLogsByPackageId);
router.get('/logs/sku/:skuId', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), stockController.findLogsBySkuId);
router.get('/warnings', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), stockController.getStockWarnings);
router.get('/warnings/:packageId', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), stockController.checkStockWarning);
router.post('/check', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), validationMiddleware(StockCheckDto), stockController.checkStock);
router.post('/adjust', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), validationMiddleware(StockAdjustDto), stockController.adjustStock);
router.post('/increase', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), stockController.increaseStock);
router.post('/decrease', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), stockController.decreaseStock);

export default router;
