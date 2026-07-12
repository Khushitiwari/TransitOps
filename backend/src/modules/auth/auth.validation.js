import { z } from 'zod';
import { USER_ROLES } from '../../utils/constants.js';

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum([
    USER_ROLES.FLEET_MANAGER,
    USER_ROLES.DRIVER,
    USER_ROLES.SAFETY_OFFICER,
    USER_ROLES.FINANCIAL_ANALYST,
  ]),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

export { registerSchema, loginSchema };
