import { sendSuccess } from '../../utils/response.js';
import * as notificationsService from './notifications.service.js';

const checkLicenseExpiry = async (_req, res) => {
  const logs = await notificationsService.checkLicenseExpiry();
  sendSuccess(res, logs, `License check complete — ${logs.length} notification(s) logged`);
};

const getLogs = async (_req, res) => {
  const logs = await notificationsService.getNotificationLogs();
  sendSuccess(res, logs);
};

const getComplianceAlerts = async (_req, res) => {
  const alerts = await notificationsService.getComplianceAlerts();
  sendSuccess(res, alerts);
};

export { checkLicenseExpiry, getLogs, getComplianceAlerts };
