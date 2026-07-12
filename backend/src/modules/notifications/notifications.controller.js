import { parsePagination } from '../../utils/pagination.js';
import { sendSuccess } from '../../utils/response.js';
import * as notificationsService from './notifications.service.js';

const checkLicenseExpiry = async (_req, res) => {
  const created = await notificationsService.checkLicenseExpiry();
  sendSuccess(res, created, `License check complete — ${created.length} notification(s) created`);
};

const getNotifications = async (req, res) => {
  const pagination = parsePagination(req.query);
  const result = await notificationsService.getNotifications(
    req.user.id,
    req.user.role,
    pagination
  );
  sendSuccess(res, result);
};

const getUnreadCount = async (req, res) => {
  const count = await notificationsService.getUnreadCount(req.user.id, req.user.role);
  sendSuccess(res, { count });
};

const markAsRead = async (req, res) => {
  const notification = await notificationsService.markAsRead(
    req.params.id,
    req.user.id,
    req.user.role
  );
  sendSuccess(res, notification, 'Notification marked as read');
};

const markAllAsRead = async (req, res) => {
  const count = await notificationsService.markAllAsRead(req.user.id, req.user.role);
  sendSuccess(res, { count }, `${count} notification(s) marked as read`);
};

const getComplianceAlerts = async (_req, res) => {
  const alerts = await notificationsService.getComplianceAlerts();
  sendSuccess(res, alerts);
};

export {
  checkLicenseExpiry,
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  getComplianceAlerts,
};
