import api from './client.js';

export const getVehicles = (params) => api.get('/vehicles', { params }).then((r) => r.data.data);
export const getAvailableVehicles = () => api.get('/vehicles/available').then((r) => r.data.data);
export const getVehicle = (id) => api.get(`/vehicles/${id}`).then((r) => r.data.data);
export const createVehicle = (data) => api.post('/vehicles', data).then((r) => r.data.data);
export const updateVehicle = (id, data) => api.patch(`/vehicles/${id}`, data).then((r) => r.data.data);
export const deleteVehicle = (id) => api.delete(`/vehicles/${id}`).then((r) => r.data);
export const getVehicleCostSummary = (id) => api.get(`/vehicles/${id}/cost-summary`).then((r) => r.data.data);

export const getVehicleDocuments = (vehicleId) => api.get(`/vehicles/${vehicleId}/documents`).then((r) => r.data.data);

export const uploadVehicleDocument = (vehicleId, formData) =>
  api.post(`/vehicles/${vehicleId}/documents`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => r.data.data);

export const deleteVehicleDocument = (vehicleId, docId) =>
  api.delete(`/vehicles/${vehicleId}/documents/${docId}`).then((r) => r.data);

