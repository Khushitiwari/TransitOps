import { Router } from 'express';
import { USER_ROLES } from '../../utils/constants.js';
import { createVehicleSchema,
  updateVehicleSchema,
  vehicleQuerySchema, } from './vehicles.validation.js';
import asyncHandler from '../../utils/asyncHandler.js';
import validate from '../../middlewares/validate.js';
import authMiddleware from '../../middlewares/auth.js';
import rbac from '../../middlewares/rbac.js';
import { upload } from '../../config/upload.js';
import * as vehiclesController from './vehicles.controller.js';

const router = Router();

router.use(authMiddleware);

router.get(
  '/available',
  asyncHandler(vehiclesController.getAvailableVehicles)
);

router.get(
  '/',
  validate(vehicleQuerySchema, 'query'),
  asyncHandler(vehiclesController.getVehicles)
);

router.get('/:id/cost-summary', rbac(USER_ROLES.FINANCIAL_ANALYST, USER_ROLES.FLEET_MANAGER), asyncHandler(vehiclesController.getVehicleCostSummary));

router.get('/:id/documents', asyncHandler(vehiclesController.getVehicleDocuments));
router.post(
  '/:id/documents',
  rbac(USER_ROLES.FLEET_MANAGER),
  upload.single('file'),
  asyncHandler(vehiclesController.uploadVehicleDocument)
);
router.delete(
  '/:id/documents/:docId',
  rbac(USER_ROLES.FLEET_MANAGER),
  asyncHandler(vehiclesController.deleteVehicleDocument)
);

router.get('/:id', asyncHandler(vehiclesController.getVehicleById));

router.post(
  '/',
  rbac(USER_ROLES.FLEET_MANAGER),
  validate(createVehicleSchema),
  asyncHandler(vehiclesController.createVehicle)
);

router.patch(
  '/:id',
  rbac(USER_ROLES.FLEET_MANAGER),
  validate(updateVehicleSchema),
  asyncHandler(vehiclesController.updateVehicle)
);

router.delete(
  '/:id',
  rbac(USER_ROLES.FLEET_MANAGER),
  asyncHandler(vehiclesController.deleteVehicle)
);

export default router;
