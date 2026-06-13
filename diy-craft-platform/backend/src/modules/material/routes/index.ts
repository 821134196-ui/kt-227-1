import { Router } from 'express';
import materialPackageRoutes from './material-package.routes';
import materialSkuRoutes from './material-sku.routes';
import stockRoutes from './stock.routes';

const router = Router();

router.use('/packages', materialPackageRoutes);
router.use('/skus', materialSkuRoutes);
router.use('/stock', stockRoutes);

export default router;
