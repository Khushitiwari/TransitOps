import api from './client.js';

export const getFuelEfficiencyReport = () => api.get('/reports/fuel-efficiency').then((r) => r.data.data);
export const getUtilizationReport = () => api.get('/reports/utilization').then((r) => r.data.data);
export const getOperationalCostReport = () => api.get('/reports/operational-cost').then((r) => r.data.data);
export const getRoiReport = (params) => api.get('/reports/roi', { params }).then((r) => r.data.data);

export const exportCsv = async (type) => {
  const response = await api.get('/reports/export/csv', {
    params: { type },
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${type}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const exportPdf = async (type) => {
  const response = await api.get('/reports/export/pdf', {
    params: { type },
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${type}.pdf`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
