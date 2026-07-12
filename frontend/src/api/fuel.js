import api from './client.js';

export const getFuelLogs = (params) => api.get('/fuel', { params }).then((r) => r.data.data);
export const createFuelLog = (data) => api.post('/fuel', data).then((r) => r.data.data);
export const updateFuelLog = (id, data) => api.patch(`/fuel/${id}`, data).then((r) => r.data.data);
export const deleteFuelLog = (id) => api.delete(`/fuel/${id}`).then((r) => r.data);
