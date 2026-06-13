import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { CommentController } from '../controllers/comment.controller';
import { authMiddleware } from '../../../common/middleware/auth.middleware';

const router = Router();
const commentController = new CommentController(AppDataSource);

router.get('/artwork/:artworkId', commentController.findByArtwork);
router.get('/my', authMiddleware, commentController.findMyComments);
router.post('/', authMiddleware, commentController.create);
router.delete('/:id', authMiddleware, commentController.remove);

export default router;
