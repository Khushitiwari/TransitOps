import api from './client.js';

const reportParams = (params = {}) => {
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v != null && v !== ''));
  return clean;
};

export const getFuelEfficiencyReport = (params) =>
  api.get('/reports/fuel-efficiency', { params: reportParams(params) }).then((r) => r.data.data);

export const getUtilizationReport = (params) =>
  api.get('/reports/utilization', { params: reportParams(params) }).then((r) => r.data.data);

export const getOperationalCostReport = (params) =>
  api.get('/reports/operational-cost', { params: reportParams(params) }).then((r) => r.data.data);

export const getRoiReport = (params) =>
  api.get('/reports/roi', { params: reportParams(params) }).then((r) => r.data.data);

const downloadBlob = (response, filename) => {
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const exportCsv = async (type, params = {}) => {
  const response = await api.get('/reports/export/csv', {
    params: reportParams({ type, ...params }),
    responseType: 'blob',
  });
  downloadBlob(response, `${type}.csv`);
};

export const exportPdf = async (type, params = {}) => {
  const response = await api.get('/reports/export/pdf', {
    params: reportParams({ type, ...params }),
    responseType: 'blob',
  });
  downloadBlob(response, `${type}.pdf`);
};
