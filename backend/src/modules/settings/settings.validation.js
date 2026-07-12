import { z } from 'zod';
import { USER_ROLES } from '../../utils/constants.js';

const updateSettingsSchema = z.object({
  depotName: z.string().min(1).max(100).optional(),
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP']).optional(),
  distanceUnit: z.enum(['KILOMETERS', 'MILES']).optional(),
});

export { updateSettingsSchema };
