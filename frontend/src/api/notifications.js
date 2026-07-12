import api from './client.js';

export const getComplianceAlerts = () => api.get('/notifications/compliance-alerts').then((r) => r.data.data);
export const checkLicenseExpiry = () => api.post('/notifications/check-license-expiry').then((r) => r.data);
export const getNotifications = (params) => api.get('/notifications', { params }).then((r) => r.data.data);
export const getUnreadCount = () => api.get('/notifications/unread-count').then((r) => r.data.data.count);
export const markNotificationRead = (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data.data);
export const markAllNotificationsRead = () => api.patch('/notifications/read-all').then((r) => r.data);
