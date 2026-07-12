import { Router } from 'express';
import { USER_ROLES } from '../../utils/constants.js';
import { createMaintenanceSchema,
  updateMaintenanceSchema,
  maintenanceQuerySchema, } from './maintenance.validation.js';
import asyncHandler from '../../utils/asyncHandler.js';
import validate from '../../middlewares/validate.js';
import authMiddleware from '../../middlewares/auth.js';
import rbac from '../../middlewares/rbac.js';
import * as maintenanceController from './maintenance.controller.js';

const router = Router();

router.use(authMiddleware);

const fmOnly = rbac(USER_ROLES.FLEET_MANAGER);

router.get(
  '/',
  validate(maintenanceQuerySchema, 'query'),
  asyncHandler(maintenanceController.getMaintenanceLogs)
);

router.get('/:id', asyncHandler(maintenanceController.getMaintenanceLogById));

router.post(
  '/',
  fmOnly,
  validate(createMaintenanceSchema),
  asyncHandler(maintenanceController.createMaintenanceLog)
);

router.patch(
  '/:id',
  fmOnly,
  validate(updateMaintenanceSchema),
  asyncHandler(maintenanceController.updateMaintenanceLog)
);

router.patch(
  '/:id/close',
  fmOnly,
  asyncHandler(maintenanceController.closeMaintenanceLog)
);

router.delete(
  '/:id',
  fmOnly,
  asyncHandler(maintenanceController.deleteMaintenanceLog)
);

export default router;
