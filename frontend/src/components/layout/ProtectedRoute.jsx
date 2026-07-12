import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore.js';
import { ROUTES } from '../../utils/constants.js';

export default function ProtectedRoute() {
  const token = useAuthStore((s) => s.token);
  if (!token) return <Navigate to={ROUTES.LOGIN} replace />;
  return <Outlet />;
}
