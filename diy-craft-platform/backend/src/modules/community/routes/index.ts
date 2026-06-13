import { Router } from 'express';
import artworkRoutes from './artwork.routes';
import commentRoutes from './comment.routes';
import tagRoutes from './tag.routes';

const router = Router();

router.use('/artworks', artworkRoutes);
router.use('/comments', commentRoutes);
router.use('/tags', tagRoutes);

export default router;
