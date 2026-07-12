import { sendSuccess } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';
import * as vehiclesService from './vehicles.service.js';
import * as documentsService from './vehicles.documents.service.js';

const createVehicle = async (req, res) => {
  const vehicle = await vehiclesService.createVehicle(req.body, req.user.id);
  sendSuccess(res, vehicle, 'Vehicle created', 201);
};

const getVehicles = async (req, res) => {
  const pagination = parsePagination(req.query);
  const result = await vehiclesService.getVehicles(req.query, pagination);
  sendSuccess(res, result);
};

const getAvailableVehicles = async (_req, res) => {
  const vehicles = await vehiclesService.getAvailableVehicles();
  sendSuccess(res, vehicles);
};

const getVehicleById = async (req, res) => {
  const vehicle = await vehiclesService.getVehicleById(req.params.id);
  sendSuccess(res, vehicle);
};

const updateVehicle = async (req, res) => {
  const vehicle = await vehiclesService.updateVehicle(req.params.id, req.body, req.user.id);
  sendSuccess(res, vehicle, 'Vehicle updated');
};

const deleteVehicle = async (req, res) => {
  await vehiclesService.deleteVehicle(req.params.id, req.user.id);
  sendSuccess(res, null, 'Vehicle deleted');
};

const getVehicleCostSummary = async (req, res) => {
  const summary = await vehiclesService.getVehicleCostSummary(req.params.id);
  sendSuccess(res, summary);
};

const getVehicleDocuments = async (req, res) => {
  const docs = await documentsService.getVehicleDocuments(req.params.id);
  sendSuccess(res, docs);
};

const uploadVehicleDocument = async (req, res) => {
  const doc = await documentsService.createVehicleDocument(req.params.id, req.body, req.file);
  sendSuccess(res, doc, 'Document uploaded', 201);
};

const deleteVehicleDocument = async (req, res) => {
  await documentsService.deleteVehicleDocument(req.params.id, req.params.docId);
  sendSuccess(res, null, 'Document deleted');
};

export {
  createVehicle, getVehicles, getAvailableVehicles, getVehicleById, updateVehicle, deleteVehicle,
  getVehicleCostSummary, getVehicleDocuments, uploadVehicleDocument, deleteVehicleDocument,
};
