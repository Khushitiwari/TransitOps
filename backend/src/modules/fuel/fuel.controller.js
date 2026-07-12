import { sendSuccess } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';
import * as fuelService from './fuel.service.js';

const createFuelLog = async (req, res) => {
  const log = await fuelService.createFuelLog(req.body);
  sendSuccess(res, log, 'Fuel log created', 201);
};

const getFuelLogs = async (req, res) => {
  const pagination = parsePagination(req.query);
  const result = await fuelService.getFuelLogs(req.query, pagination);
  sendSuccess(res, result);
};

const getFuelLogById = async (req, res) => {
  const log = await fuelService.getFuelLogById(req.params.id);
  sendSuccess(res, log);
};

const updateFuelLog = async (req, res) => {
  const log = await fuelService.updateFuelLog(req.params.id, req.body);
  sendSuccess(res, log, 'Fuel log updated');
};

const deleteFuelLog = async (req, res) => {
  await fuelService.deleteFuelLog(req.params.id);
  sendSuccess(res, null, 'Fuel log deleted');
};

export { createFuelLog, getFuelLogs, getFuelLogById, updateFuelLog, deleteFuelLog };
