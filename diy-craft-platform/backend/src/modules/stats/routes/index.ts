import { Router } from 'express';
import statsRoutes from './stats.routes';

const router = Router();

router.use('/', statsRoutes);

export default router;
