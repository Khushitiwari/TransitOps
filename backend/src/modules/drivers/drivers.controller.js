import { sendSuccess } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';
import * as driversService from './drivers.service.js';

const createDriver = async (req, res) => {
  const driver = await driversService.createDriver(req.body, req.user.id);
  sendSuccess(res, driver, 'Driver created', 201);
};

const getDrivers = async (req, res) => {
  const pagination = parsePagination(req.query);
  const result = await driversService.getDrivers(req.query, pagination);
  sendSuccess(res, result);
};

const getAvailableDrivers = async (_req, res) => {
  const drivers = await driversService.getAvailableDrivers();
  sendSuccess(res, drivers);
};

const getDriverById = async (req, res) => {
  const driver = await driversService.getDriverById(req.params.id);
  sendSuccess(res, driver);
};

const updateDriver = async (req, res) => {
  const driver = await driversService.updateDriver(req.params.id, req.body, req.user.id);
  sendSuccess(res, driver, 'Driver updated');
};

const updateDriverStatus = async (req, res) => {
  const driver = await driversService.updateDriverStatus(req.params.id, req.body);
  sendSuccess(res, driver, 'Driver status updated');
};

const deleteDriver = async (req, res) => {
  await driversService.deleteDriver(req.params.id, req.user.id);
  sendSuccess(res, null, 'Driver deleted');
};

export { createDriver, getDrivers, getAvailableDrivers, getDriverById, updateDriver, updateDriverStatus, deleteDriver };
