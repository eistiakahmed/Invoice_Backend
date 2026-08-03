import { Router } from 'express';
import { AuthController } from './auth.controller';
import { validateRequest } from '../../common/middlewares/validate.middleware';
import { authRateLimiter } from '../../common/middlewares/rate-limiter.middleware';
import { registerSchema, loginSchema, refreshTokenSchema } from './auth.schema';
import { asyncHandler } from '../../common/utils/async-handler.util';

const router = Router();

router.post('/register', authRateLimiter, validateRequest({ body: registerSchema }), asyncHandler(AuthController.register));
router.post('/login', authRateLimiter, validateRequest({ body: loginSchema }), asyncHandler(AuthController.login));
router.post('/refresh', validateRequest({ body: refreshTokenSchema }), asyncHandler(AuthController.refresh));
router.post('/logout', asyncHandler(AuthController.logout));

export default router;
