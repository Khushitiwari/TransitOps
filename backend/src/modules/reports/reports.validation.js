import { z } from 'zod';

const exportQuerySchema = z.object({
  type: z.enum(['fuel-efficiency', 'utilization', 'cost', 'roi']),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

const reportQuerySchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  defaultRevenue: z.coerce.number().min(0).optional(),
});

export { exportQuerySchema, reportQuerySchema };
