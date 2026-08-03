import { Router } from 'express';
import { UserController } from './user.controller';
import { authenticateUser } from '../../common/middlewares/auth.middleware';

const router = Router();

router.get('/me', authenticateUser, UserController.getProfile);
router.put('/me', authenticateUser, UserController.updateProfile);

export default router;
