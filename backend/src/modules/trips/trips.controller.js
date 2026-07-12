import { sendSuccess } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';
import * as tripsService from './trips.service.js';

const createTrip = async (req, res) => {
  const trip = await tripsService.createTrip(req.body, req.user.id);
  sendSuccess(res, trip, 'Trip created', 201);
};

const updateTrip = async (req, res) => {
  const trip = await tripsService.updateTrip(req.params.id, req.body, req.user.id);
  sendSuccess(res, trip, 'Trip updated');
};

const dispatchTrip = async (req, res) => {
  const trip = await tripsService.dispatchTrip(req.params.id, req.user.id);
  sendSuccess(res, trip, 'Trip dispatched');
};

const completeTrip = async (req, res) => {
  const trip = await tripsService.completeTrip(req.params.id, req.body, req.user.id);
  sendSuccess(res, trip, 'Trip completed');
};

const cancelTrip = async (req, res) => {
  const trip = await tripsService.cancelTrip(req.params.id, req.user.id);
  sendSuccess(res, trip, 'Trip cancelled');
};

const getTrips = async (req, res) => {
  const pagination = parsePagination(req.query);
  const result = await tripsService.getTrips(req.query, pagination);
  sendSuccess(res, result);
};

const getTripById = async (req, res) => {
  const trip = await tripsService.getTripById(req.params.id);
  sendSuccess(res, trip);
};

const estimateTripCost = async (req, res) => {
  const { vehicleId, plannedDistance } = req.query;
  const result = await tripsService.estimateTripCost(vehicleId, plannedDistance);
  sendSuccess(res, result);
};

export { createTrip, updateTrip, dispatchTrip, completeTrip, cancelTrip, getTrips, getTripById, estimateTripCost };
