import { Router } from 'express';
import { USER_ROLES } from '../../utils/constants.js';
import { createFuelLogSchema,
  updateFuelLogSchema,
  fuelQuerySchema, } from './fuel.validation.js';
import asyncHandler from '../../utils/asyncHandler.js';
import validate from '../../middlewares/validate.js';
import authMiddleware from '../../middlewares/auth.js';
import rbac from '../../middlewares/rbac.js';
import * as fuelController from './fuel.controller.js';

const router = Router();

router.use(authMiddleware);

const fuelRoles = [USER_ROLES.FINANCIAL_ANALYST, USER_ROLES.FLEET_MANAGER];

router.get(
  '/',
  validate(fuelQuerySchema, 'query'),
  asyncHandler(fuelController.getFuelLogs)
);

router.get('/:id', asyncHandler(fuelController.getFuelLogById));

router.post(
  '/',
  rbac(...fuelRoles),
  validate(createFuelLogSchema),
  asyncHandler(fuelController.createFuelLog)
);

router.patch(
  '/:id',
  rbac(...fuelRoles),
  validate(updateFuelLogSchema),
  asyncHandler(fuelController.updateFuelLog)
);

router.delete(
  '/:id',
  rbac(...fuelRoles),
  asyncHandler(fuelController.deleteFuelLog)
);

export default router;
