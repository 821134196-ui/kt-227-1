import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { ArtworkController } from '../controllers/artwork.controller';
import { authMiddleware, optionalAuthMiddleware } from '../../../common/middleware/auth.middleware';
import { rolesMiddleware } from '../../../common/middleware/roles.middleware';
import { UserRole } from '../../user/entities/User';

const router = Router();
const artworkController = new ArtworkController(AppDataSource);

router.get('/', optionalAuthMiddleware, artworkController.findAll);
router.get('/pending', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), artworkController.findPending);
router.get('/my', authMiddleware, artworkController.findMyArtworks);
router.get('/course/:courseId', artworkController.findByCourse);
router.get('/:id', optionalAuthMiddleware, artworkController.findOne);
router.post('/', authMiddleware, rolesMiddleware(UserRole.USER, UserRole.LECTURER, UserRole.ADMIN), artworkController.create);
router.put('/:id', authMiddleware, artworkController.update);
router.delete('/:id', authMiddleware, artworkController.remove);
router.post('/:id/approve', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), artworkController.approve);
router.post('/:id/reject', authMiddleware, rolesMiddleware(UserRole.LECTURER, UserRole.ADMIN), artworkController.reject);
router.post('/:id/like', authMiddleware, artworkController.like);
router.get('/:id/liked', authMiddleware, artworkController.checkLiked);

export default router;
