import { z } from 'zod';
import { DRIVER_STATUS } from '../../utils/constants.js';

const driverStatusEnum = z.enum([
  DRIVER_STATUS.AVAILABLE,
  DRIVER_STATUS.ON_TRIP,
  DRIVER_STATUS.OFF_DUTY,
  DRIVER_STATUS.SUSPENDED,
]);

const createDriverSchema = z.object({
  name: z.string().min(1),
  licenseNumber: z.string().min(1),
  licenseCategory: z.string().min(1),
  licenseExpiryDate: z.coerce.date(),
  contactNumber: z.string().min(1),
  safetyScore: z.number().int().min(0).max(100).optional(),
  status: driverStatusEnum.optional(),
});

const updateDriverSchema = createDriverSchema.partial();

const updateDriverStatusSchema = z.object({
  status: driverStatusEnum,
  safetyScore: z.number().int().min(0).max(100).optional(),
});

const driverQuerySchema = z.object({
  status: driverStatusEnum.optional(),
  search: z.string().optional(),
  compliance: z.enum(['valid', 'expiring_soon', 'expired', 'suspended', 'low_safety_score']).optional(),
  sortBy: z.enum(['createdAt', 'name', 'licenseNumber', 'licenseExpiryDate', 'safetyScore', 'status']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export { createDriverSchema, updateDriverSchema, updateDriverStatusSchema, driverQuerySchema };
