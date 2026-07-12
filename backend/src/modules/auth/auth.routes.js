import { Router } from 'express';
import {
  registerSchema, loginSchema, updateProfileSchema, changePasswordSchema,
} from './auth.validation.js';
import asyncHandler from '../../utils/asyncHandler.js';
import validate from '../../middlewares/validate.js';
import authMiddleware from '../../middlewares/auth.js';
import { avatarUpload } from '../../config/upload.js';
import * as authController from './auth.controller.js';

const router = Router();

router.post('/register', validate(registerSchema), asyncHandler(authController.register));
router.post('/login', validate(loginSchema), asyncHandler(authController.login));

router.get('/me', authMiddleware, asyncHandler(authController.getMe));
router.patch('/me', authMiddleware, validate(updateProfileSchema), asyncHandler(authController.updateMe));
router.post('/me/avatar', authMiddleware, avatarUpload.single('avatar'), asyncHandler(authController.uploadAvatar));
router.patch('/me/password', authMiddleware, validate(changePasswordSchema), asyncHandler(authController.updatePassword));

export default router;
