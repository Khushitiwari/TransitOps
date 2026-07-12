import api from './client.js';

export const login = (data) => api.post('/auth/login', data).then((r) => r.data.data);
export const register = (data) => api.post('/auth/register', data).then((r) => r.data.data);
export const getMe = () => api.get('/auth/me').then((r) => r.data.data);
export const updateProfile = (data) => api.patch('/auth/me', data).then((r) => r.data.data);
export const uploadAvatar = (formData) =>
  api.post('/auth/me/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data.data);
export const changePassword = (data) => api.patch('/auth/me/password', data).then((r) => r.data);
