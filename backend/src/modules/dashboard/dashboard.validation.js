import { z } from 'zod';
import { VEHICLE_STATUS } from '../../utils/constants.js';

const dashboardQuerySchema = z.object({
  type: z.string().optional(),
  status: z.enum([
    VEHICLE_STATUS.AVAILABLE,
    VEHICLE_STATUS.ON_TRIP,
    VEHICLE_STATUS.IN_SHOP,
    VEHICLE_STATUS.RETIRED,
  ]).optional(),
  region: z.string().optional(),
});

export { dashboardQuerySchema };
