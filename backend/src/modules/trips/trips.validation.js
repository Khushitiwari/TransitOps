import { z } from 'zod';
import { TRIP_STATUS } from '../../utils/constants.js';

const tripStatusEnum = z.enum([
  TRIP_STATUS.DRAFT,
  TRIP_STATUS.DISPATCHED,
  TRIP_STATUS.COMPLETED,
  TRIP_STATUS.CANCELLED,
]);

const createTripSchema = z.object({
  source: z.string().min(1),
  destination: z.string().min(1),
  vehicleId: z.string().uuid(),
  driverId: z.string().uuid(),
  cargoWeight: z.number().positive(),
  plannedDistance: z.number().positive(),
  revenue: z.number().min(0).optional(),
});

const updateTripSchema = createTripSchema.partial();

const completeTripSchema = z.object({
  finalOdometer: z.number().min(0),
  fuelConsumed: z.number().min(0),
});

const estimateCostQuerySchema = z.object({
  vehicleId: z.string().uuid(),
  plannedDistance: z.coerce.number().positive(),
});

const tripQuerySchema = z.object({
  status: tripStatusEnum.optional(),
  vehicleId: z.string().uuid().optional(),
  driverId: z.string().uuid().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  search: z.string().optional(),
  sortBy: z.enum(['createdAt', 'status', 'source', 'destination', 'plannedDistance', 'revenue', 'dispatchedAt', 'completedAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export { createTripSchema, updateTripSchema, completeTripSchema, estimateCostQuerySchema, tripQuerySchema };
