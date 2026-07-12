import { Router } from 'express';
import { USER_ROLES } from '../../utils/constants.js';
import { exportQuerySchema } from './reports.validation.js';
import asyncHandler from '../../utils/asyncHandler.js';
import validate from '../../middlewares/validate.js';
import authMiddleware from '../../middlewares/auth.js';
import rbac from '../../middlewares/rbac.js';
import * as reportsController from './reports.controller.js';

const router = Router();

router.use(authMiddleware);
router.use(rbac(USER_ROLES.FINANCIAL_ANALYST, USER_ROLES.FLEET_MANAGER));

router.get('/fuel-efficiency', asyncHandler(reportsController.getFuelEfficiency));
router.get('/utilization', asyncHandler(reportsController.getUtilization));
router.get('/operational-cost', asyncHandler(reportsController.getOperationalCost));
router.get('/roi', asyncHandler(reportsController.getRoi));
router.get(
  '/export/csv',
  validate(exportQuerySchema, 'query'),
  asyncHandler(reportsController.exportCsv)
);
router.get(
  '/export/pdf',
  validate(exportQuerySchema, 'query'),
  asyncHandler(reportsController.exportPdf)
);

export default router;
