import { Router } from 'express';
import { dashboardQuerySchema } from './dashboard.validation.js';
import asyncHandler from '../../utils/asyncHandler.js';
import validate from '../../middlewares/validate.js';
import authMiddleware from '../../middlewares/auth.js';
import * as dashboardController from './dashboard.controller.js';

const router = Router();

router.use(authMiddleware);

router.get(
  '/kpis',
  validate(dashboardQuerySchema, 'query'),
  asyncHandler(dashboardController.getKpis)
);

router.get('/leaderboard', asyncHandler(dashboardController.getLeaderboard));

router.get('/compliance', asyncHandler(dashboardController.getComplianceStats));

router.get(
  '/analytics',
  validate(dashboardQuerySchema, 'query'),
  asyncHandler(dashboardController.getAnalytics)
);

export default router;
