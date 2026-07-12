import api from './client.js';

export const getDashboardKpis = (params) => api.get('/dashboard/kpis', { params }).then((r) => r.data.data);
