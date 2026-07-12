import { Router } from 'express';
import { USER_ROLES } from '../../utils/constants.js';
import { createMaintenanceSchema,
  maintenanceQuerySchema, } from './maintenance.validation.js';
import asyncHandler from '../../utils/asyncHandler.js';
import validate from '../../middlewares/validate.js';
import authMiddleware from '../../middlewares/auth.js';
import rbac from '../../middlewares/rbac.js';
import * as maintenanceController from './maintenance.controller.js';

const router = Router();

router.use(authMiddleware);

router.get(
  '/',
  validate(maintenanceQuerySchema, 'query'),
  asyncHandler(maintenanceController.getMaintenanceLogs)
);

router.get('/:id', asyncHandler(maintenanceController.getMaintenanceLogById));

router.post(
  '/',
  rbac(USER_ROLES.FLEET_MANAGER),
  validate(createMaintenanceSchema),
  asyncHandler(maintenanceController.createMaintenanceLog)
);

router.patch(
  '/:id/close',
  rbac(USER_ROLES.FLEET_MANAGER),
  asyncHandler(maintenanceController.closeMaintenanceLog)
);

export default router;
