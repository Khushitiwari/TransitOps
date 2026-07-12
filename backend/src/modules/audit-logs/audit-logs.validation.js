import { z } from 'zod';

const auditLogQuerySchema = z.object({
  entityType: z.string().optional(),
  userId: z.string().uuid().optional(),
  search: z.string().optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export { auditLogQuerySchema };
