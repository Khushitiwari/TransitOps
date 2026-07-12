import { z } from 'zod';
import { VEHICLE_STATUS } from '../../utils/constants.js';

const vehicleStatusEnum = z.enum([
  VEHICLE_STATUS.AVAILABLE,
  VEHICLE_STATUS.ON_TRIP,
  VEHICLE_STATUS.IN_SHOP,
  VEHICLE_STATUS.RETIRED,
]);

const createVehicleSchema = z.object({
  registrationNumber: z.string().min(1),
  name: z.string().min(1),
  type: z.string().min(1),
  maxLoadCapacity: z.number().positive(),
  odometer: z.number().min(0).optional(),
  acquisitionCost: z.number().min(0),
  status: vehicleStatusEnum.optional(),
  region: z.string().min(1),
});

const updateVehicleSchema = createVehicleSchema.partial();

const vehicleQuerySchema = z.object({
  status: vehicleStatusEnum.optional(),
  type: z.string().optional(),
  region: z.string().optional(),
  search: z.string().optional(),
  sortBy: z.enum(['createdAt', 'registrationNumber', 'name', 'type', 'status', 'region', 'odometer', 'acquisitionCost']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export { createVehicleSchema, updateVehicleSchema, vehicleQuerySchema };
