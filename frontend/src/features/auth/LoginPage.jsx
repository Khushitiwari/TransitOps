import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { login } from '../../api/auth.js';
import { getErrorMessage } from '../../api/client.js';
import { useAuthStore } from '../../store/authStore.js';
import { ROUTES, USER_ROLES } from '../../utils/constants.js';
import { text } from '../../utils/theme.js';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import AuthLayout from './components/AuthLayout.jsx';
import RoleSelector from './components/RoleSelector.jsx';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
  role: z.enum([
    USER_ROLES.FLEET_MANAGER,
    USER_ROLES.DRIVER,
    USER_ROLES.SAFETY_OFFICER,
    USER_ROLES.FINANCIAL_ANALYST,
  ], { message: 'Select your role' }),
});

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [loading, setLoading] = useState(false);
  const [roleError, setRoleError] = useState('');

  const { register, handleSubmit, control, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: USER_ROLES.FLEET_MANAGER },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    setRoleError('');
    try {
      const result = await login(data);
      setAuth(result.token, result.user);
      toast.success(`Welcome back, ${result.user.name}!`);
      navigate(ROUTES.DASHBOARD);
    } catch (err) {
      const msg = getErrorMessage(err);
      if (err.response?.status === 403) {
        setRoleError(msg);
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your TransitOps account">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Controller
          name="role"
          control={control}
          render={({ field }) => (
            <RoleSelector value={field.value} onChange={field.onChange} error={roleError || errors.role?.message} />
          )}
        />

        <Input label="Email" type="email" placeholder="you@company.com" error={errors.email?.message} {...register('email')} />
        <Input label="Password" type="password" placeholder="••••••••" error={errors.password?.message} {...register('password')} />

        {/* Placeholder — password reset not implemented for hackathon */}
        <div className="text-right">
          <button type="button" className={`text-xs ${text.muted} cursor-not-allowed`} title="Not implemented">
            Forgot password?
          </button>
        </div>

        <Button type="submit" className="w-full" loading={loading}>Sign In</Button>
      </form>

      <p className={`mt-6 text-center text-sm ${text.muted}`}>
        Don&apos;t have an account?{' '}
        <Link to={ROUTES.REGISTER} className={`font-medium ${text.link} hover:underline`}>Create one</Link>
      </p>

      <p className={`mt-4 text-center text-xs ${text.subtle}`}>
        Demo accounts (select matching role): fleet@ / driver@ / safety@ / analyst@transitops.com — Password123!
      </p>
    </AuthLayout>
  );
}
