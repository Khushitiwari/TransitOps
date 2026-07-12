import { Router } from 'express';
import { USER_ROLES } from '../../utils/constants.js';
import asyncHandler from '../../utils/asyncHandler.js';
import authMiddleware from '../../middlewares/auth.js';
import rbac from '../../middlewares/rbac.js';
import * as notificationsController from './notifications.controller.js';

const router = Router();

router.use(authMiddleware);

router.get('/compliance-alerts', asyncHandler(notificationsController.getComplianceAlerts));
router.get('/unread-count', asyncHandler(notificationsController.getUnreadCount));
router.patch('/read-all', asyncHandler(notificationsController.markAllAsRead));
router.get('/', asyncHandler(notificationsController.getNotifications));
router.patch('/:id/read', asyncHandler(notificationsController.markAsRead));

router.post(
  '/check-license-expiry',
  rbac(USER_ROLES.SAFETY_OFFICER, USER_ROLES.FLEET_MANAGER),
  asyncHandler(notificationsController.checkLicenseExpiry)
);

export default router;
