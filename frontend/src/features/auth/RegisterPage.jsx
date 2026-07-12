import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { register as registerUser } from '../../api/auth.js';
import { getErrorMessage } from '../../api/client.js';
import { useAuthStore } from '../../store/authStore.js';
import { ROUTES, USER_ROLES } from '../../utils/constants.js';
import { text } from '../../utils/theme.js';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import AuthLayout from './components/AuthLayout.jsx';
import RoleSelector from './components/RoleSelector.jsx';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .regex(/\d/, 'Must contain at least one number'),
  confirmPassword: z.string().min(1, 'Confirm your password'),
  role: z.enum([
    USER_ROLES.FLEET_MANAGER,
    USER_ROLES.DRIVER,
    USER_ROLES.SAFETY_OFFICER,
    USER_ROLES.FINANCIAL_ANALYST,
  ], { message: 'Select your role' }),
  contactNumber: z.string().optional(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export default function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, control, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: USER_ROLES.FLEET_MANAGER },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const { confirmPassword, ...payload } = data;
      const result = await registerUser(payload);
      setAuth(result.token, result.user);
      toast.success(`Welcome, ${result.user.name}!`);
      navigate(ROUTES.DASHBOARD);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Get started with TransitOps in minutes">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Full Name" placeholder="Jane Smith" error={errors.name?.message} {...register('name')} />

        <Controller
          name="role"
          control={control}
          render={({ field }) => (
            <RoleSelector label="Your role" value={field.value} onChange={field.onChange} error={errors.role?.message} />
          )}
        />

        <Input label="Email" type="email" placeholder="you@company.com" error={errors.email?.message} {...register('email')} />
        <Input label="Contact Number (optional)" placeholder="+91 98765 43210" error={errors.contactNumber?.message} {...register('contactNumber')} />
        <Input label="Password" type="password" placeholder="Min 8 chars, incl. a number" error={errors.password?.message} {...register('password')} />
        <Input label="Confirm Password" type="password" placeholder="••••••••" error={errors.confirmPassword?.message} {...register('confirmPassword')} />

        <Button type="submit" className="w-full" loading={loading}>Create Account</Button>
      </form>

      <p className={`mt-6 text-center text-sm ${text.muted}`}>
        Already have an account?{' '}
        <Link to={ROUTES.LOGIN} className={`font-medium ${text.link} hover:underline`}>Sign in</Link>
      </p>
    </AuthLayout>
  );
}
