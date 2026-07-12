import { Router } from 'express';
import { registerSchema, loginSchema } from './auth.validation.js';
import asyncHandler from '../../utils/asyncHandler.js';
import validate from '../../middlewares/validate.js';
import authMiddleware from '../../middlewares/auth.js';
import * as authController from './auth.controller.js';

const router = Router();

router.post('/register', validate(registerSchema), asyncHandler(authController.register));
router.post('/login', validate(loginSchema), asyncHandler(authController.login));
router.get('/me', authMiddleware, asyncHandler(authController.getMe));

export default router;
