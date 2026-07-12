import { Router } from 'express';
import { USER_ROLES } from '../../utils/constants.js';
import { createDriverSchema,
  updateDriverSchema,
  updateDriverStatusSchema,
  driverQuerySchema, } from './drivers.validation.js';
import asyncHandler from '../../utils/asyncHandler.js';
import validate from '../../middlewares/validate.js';
import authMiddleware from '../../middlewares/auth.js';
import rbac from '../../middlewares/rbac.js';
import * as driversController from './drivers.controller.js';

const router = Router();

router.use(authMiddleware);

router.get('/available', asyncHandler(driversController.getAvailableDrivers));

router.get(
  '/',
  validate(driverQuerySchema, 'query'),
  asyncHandler(driversController.getDrivers)
);

router.get('/:id', asyncHandler(driversController.getDriverById));

router.post(
  '/',
  rbac(USER_ROLES.FLEET_MANAGER),
  validate(createDriverSchema),
  asyncHandler(driversController.createDriver)
);

router.patch(
  '/:id',
  rbac(USER_ROLES.FLEET_MANAGER),
  validate(updateDriverSchema),
  asyncHandler(driversController.updateDriver)
);

router.patch(
  '/:id/status',
  rbac(USER_ROLES.SAFETY_OFFICER),
  validate(updateDriverStatusSchema),
  asyncHandler(driversController.updateDriverStatus)
);

router.delete(
  '/:id',
  rbac(USER_ROLES.FLEET_MANAGER),
  asyncHandler(driversController.deleteDriver)
);

export default router;
