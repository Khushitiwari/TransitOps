import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import ProtectedRoute from './components/layout/ProtectedRoute';
import { ROUTES } from './utils/constants';
import LoginPage from './features/auth/index';
import DashboardPage from './features/dashboard/index';
import VehiclesPage from './features/vehicles/index';
import DriversPage from './features/drivers/index';
import TripsPage from './features/trips/index';
import MaintenancePage from './features/maintenance/index';
import FuelExpensesPage from './features/fuel-expenses/index';
import ReportsPage from './features/reports/index';

function AppLayout() {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar />
        <div className="flex flex-1 flex-col">
          <Topbar />
          <main className="flex-1 overflow-auto p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.login} element={<LoginPage />} />
        <Route element={<AppLayout />}>
          <Route path={ROUTES.dashboard} element={<DashboardPage />} />
          <Route path={ROUTES.vehicles} element={<VehiclesPage />} />
          <Route path={ROUTES.drivers} element={<DriversPage />} />
          <Route path={ROUTES.trips} element={<TripsPage />} />
          <Route path={ROUTES.maintenance} element={<MaintenancePage />} />
          <Route path={ROUTES.fuelExpenses} element={<FuelExpensesPage />} />
          <Route path={ROUTES.reports} element={<ReportsPage />} />
        </Route>
        <Route path="*" element={<Navigate to={ROUTES.dashboard} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
