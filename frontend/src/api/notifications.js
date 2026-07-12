import api from './client.js';

export const getComplianceAlerts = () => api.get('/notifications/compliance-alerts').then((r) => r.data.data);
export const getNotificationLogs = () => api.get('/notifications').then((r) => r.data.data);
export const checkLicenseExpiry = () => api.post('/notifications/check-license-expiry').then((r) => r.data);
