import { Router } from 'express';
import { USER_ROLES } from '../../utils/constants.js';
import asyncHandler from '../../utils/asyncHandler.js';
import validate from '../../middlewares/validate.js';
import authMiddleware from '../../middlewares/auth.js';
import rbac from '../../middlewares/rbac.js';
import { updateSettingsSchema } from './settings.validation.js';
import * as settingsController from './settings.controller.js';

const router = Router();

router.use(authMiddleware);
router.use(rbac(USER_ROLES.FLEET_MANAGER));

router.get('/', asyncHandler(settingsController.getSettings));
router.patch(
  '/',
  validate(updateSettingsSchema),
  asyncHandler(settingsController.updateSettings)
);

export default router;
