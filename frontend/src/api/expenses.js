import api from './client.js';

export const getExpenses = (params) => api.get('/expenses', { params }).then((r) => r.data.data);
export const createExpense = (data) => api.post('/expenses', data).then((r) => r.data.data);
export const updateExpense = (id, data) => api.patch(`/expenses/${id}`, data).then((r) => r.data.data);
export const deleteExpense = (id) => api.delete(`/expenses/${id}`).then((r) => r.data);
