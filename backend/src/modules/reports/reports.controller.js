import { sendSuccess } from '../../utils/response.js';
import { buildCsv } from '../../utils/csvBuilder.js';
import { buildPdf } from '../../utils/pdfBuilder.js';
import * as reportsService from './reports.service.js';

const reportConfigs = {
  'fuel-efficiency': {
    title: 'Fuel Efficiency Report',
    filename: 'fuel-efficiency',
    fetch: (req) => reportsService.getFuelEfficiencyReport(req.query),
    columns: [
      { key: 'vehicleName', header: 'Vehicle' },
      { key: 'registrationNumber', header: 'Registration' },
      { key: 'totalDistance', header: 'Distance (km)' },
      { key: 'totalFuelLiters', header: 'Fuel (L)' },
      { key: 'fuelEfficiencyKmPerLiter', header: 'Efficiency (km/L)' },
    ],
  },
  utilization: {
    title: 'Fleet Utilization Report',
    filename: 'utilization',
    fetch: async (req) => {
      const data = await reportsService.getUtilizationReport(req.query);
      return data.vehicles;
    },
    columns: [
      { key: 'vehicleName', header: 'Vehicle' },
      { key: 'registrationNumber', header: 'Registration' },
      { key: 'status', header: 'Status' },
      { key: 'isOnTrip', header: 'On Trip' },
    ],
  },
  cost: {
    title: 'Operational Cost Report',
    filename: 'operational-cost',
    fetch: (req) => reportsService.getOperationalCostReport(req.query),
    columns: [
      { key: 'vehicleName', header: 'Vehicle' },
      { key: 'registrationNumber', header: 'Registration' },
      { key: 'totalFuelCost', header: 'Fuel Cost' },
      { key: 'totalMaintenanceCost', header: 'Maintenance' },
      { key: 'totalExpenses', header: 'Other' },
      { key: 'totalOperationalCost', header: 'Total' },
    ],
  },
  roi: {
    title: 'Vehicle ROI Report',
    filename: 'roi',
    fetch: (req) => reportsService.getRoiReport(req.query),
    columns: [
      { key: 'vehicleName', header: 'Vehicle' },
      { key: 'registrationNumber', header: 'Registration' },
      { key: 'acquisitionCost', header: 'Acquisition' },
      { key: 'totalRevenue', header: 'Revenue' },
      { key: 'totalFuelCost', header: 'Fuel Cost' },
      { key: 'totalMaintenanceCost', header: 'Maintenance' },
      { key: 'roiPercent', header: 'ROI (%)' },
    ],
  },
};

const getFuelEfficiency = async (req, res) => {
  const report = await reportsService.getFuelEfficiencyReport(req.query);
  sendSuccess(res, report);
};

const getUtilization = async (req, res) => {
  const report = await reportsService.getUtilizationReport(req.query);
  sendSuccess(res, report);
};

const getOperationalCost = async (req, res) => {
  const report = await reportsService.getOperationalCostReport(req.query);
  sendSuccess(res, report);
};

const getRoi = async (req, res) => {
  const report = await reportsService.getRoiReport(req.query);
  sendSuccess(res, report);
};

const exportCsv = async (req, res) => {
  const { type } = req.query;
  const config = reportConfigs[type];
  if (!config) {
    return res.status(400).json({ success: false, message: 'Invalid report type' });
  }

  const data = await config.fetch(req);
  const csv = buildCsv(data, config.columns);

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${config.filename}.csv"`);
  return res.send(csv);
};

const exportPdf = async (req, res) => {
  const { type } = req.query;
  const config = reportConfigs[type];
  if (!config) {
    return res.status(400).json({ success: false, message: 'Invalid report type' });
  }

  const data = await config.fetch(req);
  const pdfBuffer = await buildPdf(config.title, config.columns, data);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${config.filename}.pdf"`);
  return res.send(pdfBuffer);
};

export { getFuelEfficiency, getUtilization, getOperationalCost, getRoi, exportCsv, exportPdf };
