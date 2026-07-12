import api from './client.js';

export const getAuditLogs = (params) => api.get('/audit-logs', { params }).then((r) => r.data.data);
