import { z } from 'zod';
import { EXPENSE_TYPE } from '../../utils/constants.js';

const expenseTypeEnum = z.enum([
  EXPENSE_TYPE.TOLL,
  EXPENSE_TYPE.MAINTENANCE,
  EXPENSE_TYPE.OTHER,
]);

const createExpenseSchema = z.object({
  vehicleId: z.string().uuid(),
  type: expenseTypeEnum,
  amount: z.number().positive(),
  date: z.coerce.date().optional(),
  description: z.string().optional(),
});

const updateExpenseSchema = createExpenseSchema.partial();

const expenseQuerySchema = z.object({
  vehicleId: z.string().uuid().optional(),
  type: expenseTypeEnum.optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export { createExpenseSchema, updateExpenseSchema, expenseQuerySchema };
