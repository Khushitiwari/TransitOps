import { z } from 'zod';
import { MAINTENANCE_STATUS } from '../../utils/constants.js';

const maintenanceStatusEnum = z.enum([
  MAINTENANCE_STATUS.ACTIVE,
  MAINTENANCE_STATUS.CLOSED,
]);

const createMaintenanceSchema = z.object({
  vehicleId: z.string().uuid(),
  type: z.string().min(1),
  description: z.string().min(1),
  cost: z.number().min(0),
  startDate: z.coerce.date().optional(),
});

const maintenanceQuerySchema = z.object({
  vehicleId: z.string().uuid().optional(),
  status: maintenanceStatusEnum.optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export { createMaintenanceSchema, maintenanceQuerySchema };
