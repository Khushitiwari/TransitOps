import api from './client.js';

export const getDashboardKpis = (params) => api.get('/dashboard/kpis', { params }).then((r) => r.data.data);
export const getDashboardAnalytics = (params) => api.get('/dashboard/analytics', { params }).then((r) => r.data.data);
export const getDriverLeaderboard = () => api.get('/dashboard/leaderboard').then((r) => r.data.data);
export const getComplianceStats = () => api.get('/dashboard/compliance').then((r) => r.data.data);
