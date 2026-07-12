import api from './client.js';

export const getTrips = (params) => api.get('/trips', { params }).then((r) => r.data.data);
export const getTrip = (id) => api.get(`/trips/${id}`).then((r) => r.data.data);
export const createTrip = (data) => api.post('/trips', data).then((r) => r.data.data);
export const updateTrip = (id, data) => api.patch(`/trips/${id}`, data).then((r) => r.data.data);
export const dispatchTrip = (id) => api.post(`/trips/${id}/dispatch`).then((r) => r.data.data);
export const completeTrip = (id, data) => api.post(`/trips/${id}/complete`, data).then((r) => r.data.data);
export const cancelTrip = (id) => api.post(`/trips/${id}/cancel`).then((r) => r.data.data);
export const estimateTripCost = (params) => api.get('/trips/estimate-cost', { params }).then((r) => r.data.data);
