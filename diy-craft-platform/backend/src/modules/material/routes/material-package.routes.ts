import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { MaterialPackageController } from '../controllers/material-package.controller';
import { authMiddleware } from '../../../common/middleware/auth.middleware';
import { rolesMiddleware } from '../../../common/middleware/roles.middleware';
import { validationMiddleware } from '../../../common/middleware/validation.middleware';
import { UserRole } from '../../user/entities/User';
import { CreateMaterialPackageDto } from '../dto/create-material-package.dto';
import { UpdateMaterialPackageDto } from '../dto/update-material-package.dto';

const router = Router();
const materialPackageController = new MaterialPackageController(AppDataSource);

router.get('/on-sale', materialPackageController.findOnSale);
router.get('/course/:courseId', materialPackageController.findByCourseId);
router.get('/low-stock', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), materialPackageController.getLowStock);
router.get('/', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), materialPackageController.findAll);
router.get('/:id', materialPackageController.findOne);
router.post('/', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), validationMiddleware(CreateMaterialPackageDto), materialPackageController.create);
router.put('/:id', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), validationMiddleware(UpdateMaterialPackageDto), materialPackageController.update);
router.delete('/:id', authMiddleware, rolesMiddleware(UserRole.ADMIN), materialPackageController.remove);
router.post('/:id/on-sale', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), materialPackageController.onSale);
router.post('/:id/off-sale', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), materialPackageController.offSale);
router.post('/:id/toggle-active', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), materialPackageController.toggleActive);
router.post('/:id/check-stock', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), materialPackageController.checkStock);

export default router;
