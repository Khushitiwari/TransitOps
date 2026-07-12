import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import LoginPage from './features/auth/LoginPage.jsx';
import RegisterPage from './features/auth/RegisterPage.jsx';
import LandingPage from './features/landing/LandingPage.jsx';
import DashboardPage from './features/dashboard/DashboardPage.jsx';
import ProfilePage from './features/profile/ProfilePage.jsx';
import VehiclesPage from './features/vehicles/VehiclesPage.jsx';
import DriversPage from './features/drivers/DriversPage.jsx';
import TripsPage from './features/trips/TripsPage.jsx';
import MaintenancePage from './features/maintenance/MaintenancePage.jsx';
import FuelExpensesPage from './features/fuel-expenses/FuelExpensesPage.jsx';
import ReportsPage from './features/reports/ReportsPage.jsx';
import SettingsPage from './features/settings/SettingsPage.jsx';
import ActivityPage from './features/activity/ActivityPage.jsx';
import SectionRoute from './components/layout/SectionRoute.jsx';
import { ROUTES } from './utils/constants.js';
import { useAuthStore } from './store/authStore.js';

function PublicRoute({ children }) {
  const token = useAuthStore((s) => s.token);
  if (token) return <Navigate to={ROUTES.DASHBOARD} replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 4000, style: { fontSize: '14px' } }} />
      <AnimatePresence mode="wait">
        <Routes>
          <Route path={ROUTES.LANDING} element={<LandingPage />} />
          <Route path={ROUTES.LOGIN} element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path={ROUTES.REGISTER} element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/app" element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="vehicles" element={<VehiclesPage />} />
              <Route path="drivers" element={<DriversPage />} />
              <Route path="trips" element={<TripsPage />} />
              <Route
                path="activity"
                element={(
                  <SectionRoute section="activity">
                    <ActivityPage />
                  </SectionRoute>
                )}
              />
              <Route path="maintenance" element={<MaintenancePage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="fuel-expenses" element={<FuelExpensesPage />} />
              <Route
                path="settings"
                element={(
                  <SectionRoute section="settings">
                    <SettingsPage />
                  </SectionRoute>
                )}
              />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to={ROUTES.LANDING} replace />} />
        </Routes>
      </AnimatePresence>
    </BrowserRouter>
  );
}
