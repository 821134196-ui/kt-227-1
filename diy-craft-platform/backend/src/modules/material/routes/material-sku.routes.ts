import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { MaterialSkuController } from '../controllers/material-sku.controller';
import { authMiddleware } from '../../../common/middleware/auth.middleware';
import { rolesMiddleware } from '../../../common/middleware/roles.middleware';
import { validationMiddleware } from '../../../common/middleware/validation.middleware';
import { UserRole } from '../../user/entities/User';
import { CreateSkuDto } from '../dto/create-sku.dto';
import { UpdateSkuDto } from '../dto/update-sku.dto';

const router = Router();
const materialSkuController = new MaterialSkuController(AppDataSource);

router.get('/', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), materialSkuController.findAll);
router.get('/package/:packageId', materialSkuController.findByPackageId);
router.get('/package/:packageId/default', materialSkuController.findDefaultByPackageId);
router.get('/:id', materialSkuController.findOne);
router.post('/package/:packageId', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), validationMiddleware(CreateSkuDto), materialSkuController.create);
router.put('/:id', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), validationMiddleware(UpdateSkuDto), materialSkuController.update);
router.delete('/:id', authMiddleware, rolesMiddleware(UserRole.ADMIN), materialSkuController.remove);
router.post('/:id/set-default', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), materialSkuController.setDefault);
router.post('/:id/check-stock', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), materialSkuController.checkStock);

export default router;
