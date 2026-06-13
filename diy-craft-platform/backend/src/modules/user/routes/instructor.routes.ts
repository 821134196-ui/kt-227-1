import { Router } from 'express';
import { AppDataSource } from '../../../config/database';
import { InstructorController } from '../controllers/instructor.controller';
import { authMiddleware, optionalAuthMiddleware } from '../../../common/middleware/auth.middleware';

const router = Router();
const instructorController = new InstructorController(AppDataSource);

router.get('/', optionalAuthMiddleware, instructorController.getInstructors);
router.get('/:id', optionalAuthMiddleware, instructorController.getInstructorById);
router.get('/user/:userId', authMiddleware, instructorController.getInstructorByUserId);
router.post('/', authMiddleware, instructorController.createInstructor);
router.put('/:id', authMiddleware, instructorController.updateInstructor);
router.delete('/:id', authMiddleware, instructorController.deleteInstructor);

export default router;
