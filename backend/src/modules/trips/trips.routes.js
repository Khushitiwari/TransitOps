import { Router } from 'express';
import { USER_ROLES } from '../../utils/constants.js';
import { createTripSchema,
  updateTripSchema,
  completeTripSchema,
  estimateCostQuerySchema,
  tripQuerySchema, } from './trips.validation.js';
import asyncHandler from '../../utils/asyncHandler.js';
import validate from '../../middlewares/validate.js';
import authMiddleware from '../../middlewares/auth.js';
import rbac from '../../middlewares/rbac.js';
import * as tripsController from './trips.controller.js';

const router = Router();

router.use(authMiddleware);

const tripWriteRoles = [USER_ROLES.DRIVER, USER_ROLES.FLEET_MANAGER];

router.get(
  '/',
  validate(tripQuerySchema, 'query'),
  asyncHandler(tripsController.getTrips)
);

router.get(
  '/estimate-cost',
  validate(estimateCostQuerySchema, 'query'),
  asyncHandler(tripsController.estimateTripCost)
);

router.get('/:id', asyncHandler(tripsController.getTripById));

router.post(
  '/',
  rbac(...tripWriteRoles),
  validate(createTripSchema),
  asyncHandler(tripsController.createTrip)
);

router.patch(
  '/:id',
  rbac(USER_ROLES.DRIVER),
  validate(updateTripSchema),
  asyncHandler(tripsController.updateTrip)
);

router.post(
  '/:id/dispatch',
  rbac(...tripWriteRoles),
  asyncHandler(tripsController.dispatchTrip)
);

router.post(
  '/:id/complete',
  rbac(...tripWriteRoles),
  validate(completeTripSchema),
  asyncHandler(tripsController.completeTrip)
);

router.post(
  '/:id/cancel',
  rbac(...tripWriteRoles),
  asyncHandler(tripsController.cancelTrip)
);

export default router;
