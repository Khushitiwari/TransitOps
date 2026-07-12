import { z } from 'zod';

const createFuelLogSchema = z.object({
  vehicleId: z.string().uuid(),
  tripId: z.string().uuid().optional().nullable(),
  liters: z.number().positive(),
  cost: z.number().min(0),
  date: z.coerce.date().optional(),
});

const updateFuelLogSchema = createFuelLogSchema.partial();

const fuelQuerySchema = z.object({
  vehicleId: z.string().uuid().optional(),
  tripId: z.string().uuid().optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export { createFuelLogSchema, updateFuelLogSchema, fuelQuerySchema };
