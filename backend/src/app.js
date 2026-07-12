import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import env from './config/env.js';
import errorHandler from './middlewares/errorHandler.js';
import authRoutes from './modules/auth/auth.routes.js';
import vehiclesRoutes from './modules/vehicles/vehicles.routes.js';
import driversRoutes from './modules/drivers/drivers.routes.js';
import tripsRoutes from './modules/trips/trips.routes.js';
import maintenanceRoutes from './modules/maintenance/maintenance.routes.js';
import fuelRoutes from './modules/fuel/fuel.routes.js';
import expensesRoutes from './modules/expenses/expenses.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import reportsRoutes from './modules/reports/reports.routes.js';
import notificationsRoutes from './modules/notifications/notifications.routes.js';
import settingsRoutes from './modules/settings/settings.routes.js';
import auditLogsRoutes from './modules/audit-logs/audit-logs.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors({
  origin(origin, callback) {
    // Allow non-browser clients (curl, Postman)
    if (!origin) return callback(null, true);
    // In dev, accept any localhost port (Vite may use 5174+ if 5173 is taken)
    if (env.nodeEnv === 'development' && /^https?:\/\/localhost(:\d+)?$/.test(origin)) {
      return callback(null, true);
    }
    if (env.corsOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/health', (_req, res) => {
  res.json({ success: true, message: 'TransitOps API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehiclesRoutes);
app.use('/api/drivers', driversRoutes);
app.use('/api/trips', tripsRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/fuel', fuelRoutes);
app.use('/api/expenses', expensesRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/audit-logs', auditLogsRoutes);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use(errorHandler);

export default app;
