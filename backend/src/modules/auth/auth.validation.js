import { z } from 'zod';
import { USER_ROLES } from '../../utils/constants.js';

const roleEnum = z.enum([
  USER_ROLES.FLEET_MANAGER,
  USER_ROLES.DRIVER,
  USER_ROLES.SAFETY_OFFICER,
  USER_ROLES.FINANCIAL_ANALYST,
]);

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/\d/, 'Password must contain at least one number'),
  role: roleEnum,
  contactNumber: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
  role: roleEnum,
});

const updateProfileSchema = z.object({
  name: z.string().min(1).optional(),
  contactNumber: z.string().optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/\d/, 'Password must contain at least one number'),
});

export { registerSchema, loginSchema, updateProfileSchema, changePasswordSchema };
