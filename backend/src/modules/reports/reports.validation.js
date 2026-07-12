import { z } from 'zod';

const exportQuerySchema = z.object({
  type: z.enum(['fuel-efficiency', 'utilization', 'cost', 'roi']),
});

const roiQuerySchema = z.object({
  defaultRevenue: z.coerce.number().min(0).optional(),
});

export { exportQuerySchema, roiQuerySchema };
