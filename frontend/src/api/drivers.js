import api from './client.js';

export const getDrivers = (params) => api.get('/drivers', { params }).then((r) => r.data.data);
export const getAvailableDrivers = () => api.get('/drivers/available').then((r) => r.data.data);
export const getDriver = (id) => api.get(`/drivers/${id}`).then((r) => r.data.data);
export const createDriver = (data) => api.post('/drivers', data).then((r) => r.data.data);
export const updateDriver = (id, data) => api.patch(`/drivers/${id}`, data).then((r) => r.data.data);
export const updateDriverStatus = (id, data) => api.patch(`/drivers/${id}/status`, data).then((r) => r.data.data);
export const deleteDriver = (id) => api.delete(`/drivers/${id}`).then((r) => r.data);
