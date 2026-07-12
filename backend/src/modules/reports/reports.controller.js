import { sendSuccess } from '../../utils/response.js';
import { buildCsv } from '../../utils/csvBuilder.js';
import * as reportsService from './reports.service.js';

const getFuelEfficiency = async (_req, res) => {
  const report = await reportsService.getFuelEfficiencyReport();
  sendSuccess(res, report);
};

const getUtilization = async (_req, res) => {
  const report = await reportsService.getUtilizationReport();
  sendSuccess(res, report);
};

const getOperationalCost = async (_req, res) => {
  const report = await reportsService.getOperationalCostReport();
  sendSuccess(res, report);
};

const getRoi = async (req, res) => {
  const defaultRevenue = req.query.defaultRevenue
    ? parseFloat(req.query.defaultRevenue)
    : 0;
  const report = await reportsService.getRoiReport(defaultRevenue);
  sendSuccess(res, report);
};

const exportCsv = async (req, res) => {
  const { type } = req.query;
  let csv;
  let filename;

  switch (type) {
    case 'fuel-efficiency': {
      const data = await reportsService.getFuelEfficiencyReport();
      csv = buildCsv(data, [
        { key: 'vehicleName', header: 'Vehicle' },
        { key: 'registrationNumber', header: 'Registration' },
        { key: 'totalDistance', header: 'Total Distance (km)' },
        { key: 'totalFuelLiters', header: 'Total Fuel (L)' },
        { key: 'fuelEfficiencyKmPerLiter', header: 'Efficiency (km/L)' },
      ]);
      filename = 'fuel-efficiency.csv';
      break;
    }
    case 'utilization': {
      const data = await reportsService.getUtilizationReport();
      csv = buildCsv(data.vehicles, [
        { key: 'vehicleName', header: 'Vehicle' },
        { key: 'registrationNumber', header: 'Registration' },
        { key: 'status', header: 'Status' },
        { key: 'isOnTrip', header: 'On Trip' },
      ]);
      filename = 'utilization.csv';
      break;
    }
    case 'cost': {
      const data = await reportsService.getOperationalCostReport();
      csv = buildCsv(data, [
        { key: 'vehicleName', header: 'Vehicle' },
        { key: 'registrationNumber', header: 'Registration' },
        { key: 'totalFuelCost', header: 'Fuel Cost' },
        { key: 'totalMaintenanceCost', header: 'Maintenance Cost' },
        { key: 'totalExpenses', header: 'Other Expenses' },
        { key: 'totalOperationalCost', header: 'Total Cost' },
      ]);
      filename = 'operational-cost.csv';
      break;
    }
    case 'roi': {
      const defaultRevenue = req.query.defaultRevenue
        ? parseFloat(req.query.defaultRevenue)
        : 0;
      const data = await reportsService.getRoiReport(defaultRevenue);
      csv = buildCsv(data, [
        { key: 'vehicleName', header: 'Vehicle' },
        { key: 'registrationNumber', header: 'Registration' },
        { key: 'acquisitionCost', header: 'Acquisition Cost' },
        { key: 'totalRevenue', header: 'Revenue' },
        { key: 'totalFuelCost', header: 'Fuel Cost' },
        { key: 'totalMaintenanceCost', header: 'Maintenance Cost' },
        { key: 'roiPercent', header: 'ROI (%)' },
      ]);
      filename = 'roi.csv';
      break;
    }
    default:
      break;
  }

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  return res.send(csv);
};

export { getFuelEfficiency, getUtilization, getOperationalCost, getRoi, exportCsv };
