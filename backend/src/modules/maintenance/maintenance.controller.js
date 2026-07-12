import { sendSuccess } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';
import * as maintenanceService from './maintenance.service.js';

const createMaintenanceLog = async (req, res) => {
  const log = await maintenanceService.createMaintenanceLog(req.body, req.user.id);
  sendSuccess(res, log, 'Maintenance log created', 201);
};

const updateMaintenanceLog = async (req, res) => {
  const log = await maintenanceService.updateMaintenanceLog(req.params.id, req.body, req.user.id);
  sendSuccess(res, log, 'Maintenance log updated');
};

const closeMaintenanceLog = async (req, res) => {
  const log = await maintenanceService.closeMaintenanceLog(req.params.id, req.user.id);
  sendSuccess(res, log, 'Maintenance log closed');
};

const deleteMaintenanceLog = async (req, res) => {
  await maintenanceService.deleteMaintenanceLog(req.params.id, req.user.id);
  sendSuccess(res, null, 'Maintenance log deleted');
};

const getMaintenanceLogs = async (req, res) => {
  const pagination = parsePagination(req.query);
  const result = await maintenanceService.getMaintenanceLogs(req.query, pagination);
  sendSuccess(res, result);
};

const getMaintenanceLogById = async (req, res) => {
  const log = await maintenanceService.getMaintenanceLogById(req.params.id);
  sendSuccess(res, log);
};

export {
  createMaintenanceLog,
  updateMaintenanceLog,
  closeMaintenanceLog,
  deleteMaintenanceLog,
  getMaintenanceLogs,
  getMaintenanceLogById,
};
