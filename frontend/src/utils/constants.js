export const USER_ROLES = {
  FLEET_MANAGER: 'FLEET_MANAGER',
  DRIVER: 'DRIVER',
  SAFETY_OFFICER: 'SAFETY_OFFICER',
  FINANCIAL_ANALYST: 'FINANCIAL_ANALYST',
};

export const ROLE_LABELS = {
  FLEET_MANAGER: 'Fleet Manager',
  DRIVER: 'Driver',
  SAFETY_OFFICER: 'Safety Officer',
  FINANCIAL_ANALYST: 'Financial Analyst',
};

export const VEHICLE_STATUS = {
  AVAILABLE: 'AVAILABLE',
  ON_TRIP: 'ON_TRIP',
  IN_SHOP: 'IN_SHOP',
  RETIRED: 'RETIRED',
};

export const DRIVER_STATUS = {
  AVAILABLE: 'AVAILABLE',
  ON_TRIP: 'ON_TRIP',
  OFF_DUTY: 'OFF_DUTY',
  SUSPENDED: 'SUSPENDED',
};

export const TRIP_STATUS = {
  DRAFT: 'DRAFT',
  DISPATCHED: 'DISPATCHED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

export const MAINTENANCE_STATUS = {
  ACTIVE: 'ACTIVE',
  CLOSED: 'CLOSED',
};

export const EXPENSE_TYPE = {
  TOLL: 'TOLL',
  MAINTENANCE: 'MAINTENANCE',
  OTHER: 'OTHER',
};

export const STATUS_COLORS = {
  AVAILABLE: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-800',
  COMPLETED: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-800',
  ON_TRIP: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-800',
  DISPATCHED: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-800',
  IN_SHOP: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-800',
  DRAFT: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-800',
  ACTIVE: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-800',
  OFF_DUTY: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600',
  CLOSED: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600',
  RETIRED: 'bg-slate-200 text-slate-500 border-slate-300 dark:bg-slate-700 dark:text-slate-400 dark:border-slate-600',
  SUSPENDED: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/40 dark:text-red-300 dark:border-red-800',
  CANCELLED: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/40 dark:text-red-300 dark:border-red-800',
};

export const DOCUMENT_TYPES = {
  INSURANCE: 'Insurance',
  REGISTRATION: 'Registration',
  PERMIT: 'Permit',
  OTHER: 'Other',
};

export const STATUS_LABELS = {
  AVAILABLE: 'Available',
  ON_TRIP: 'On Trip',
  IN_SHOP: 'In Shop',
  RETIRED: 'Retired',
  OFF_DUTY: 'Off Duty',
  SUSPENDED: 'Suspended',
  DRAFT: 'Draft',
  DISPATCHED: 'Dispatched',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  ACTIVE: 'Active',
  CLOSED: 'Closed',
};

export const ROUTES = {
  LANDING: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/app',
  PROFILE: '/app/profile',
  VEHICLES: '/app/vehicles',
  DRIVERS: '/app/drivers',
  TRIPS: '/app/trips',
  MAINTENANCE: '/app/maintenance',
  FUEL_EXPENSES: '/app/fuel-expenses',
  REPORTS: '/app/reports',
  SETTINGS: '/app/settings',
  ACTIVITY: '/app/activity',
};

export const ROLE_DESCRIPTIONS = {
  FLEET_MANAGER: 'Oversee vehicles, dispatch trips, and manage maintenance schedules.',
  DRIVER: 'View assigned trips and update trip status.',
  SAFETY_OFFICER: 'Monitor driver compliance and license expiries.',
  FINANCIAL_ANALYST: 'Track fuel, expenses, and export financial reports.',
};

export const NAV_ITEMS = [
  { path: ROUTES.DASHBOARD, label: 'Dashboard', icon: 'LayoutDashboard', section: 'dashboard' },
  { path: ROUTES.VEHICLES, label: 'Vehicles', icon: 'Truck', section: 'vehicles' },
  { path: ROUTES.DRIVERS, label: 'Drivers', icon: 'Users', section: 'drivers' },
  { path: ROUTES.TRIPS, label: 'Trips', icon: 'Route', section: 'trips' },
  { path: ROUTES.ACTIVITY, label: 'Activity', icon: 'Activity', section: 'activity' },
  { path: ROUTES.MAINTENANCE, label: 'Maintenance', icon: 'Wrench', section: 'maintenance' },
  { path: ROUTES.FUEL_EXPENSES, label: 'Fuel & Expenses', icon: 'Fuel', section: 'fuel-expenses' },
  { path: ROUTES.REPORTS, label: 'Reports', icon: 'BarChart3', section: 'reports' },
  { path: ROUTES.SETTINGS, label: 'Settings', icon: 'Settings', section: 'settings' },
];

/** @deprecated Use utils/permissions.js (useCan / useCanAccess) instead */
export const PERMISSIONS = {
  manageVehicles: [USER_ROLES.FLEET_MANAGER],
  manageDrivers: [USER_ROLES.FLEET_MANAGER],
  manageDriverStatus: [USER_ROLES.SAFETY_OFFICER],
  manageTrips: [USER_ROLES.DRIVER, USER_ROLES.FLEET_MANAGER],
  manageMaintenance: [USER_ROLES.FLEET_MANAGER],
  manageFuelExpenses: [USER_ROLES.FINANCIAL_ANALYST, USER_ROLES.FLEET_MANAGER],
  viewReports: [USER_ROLES.FINANCIAL_ANALYST, USER_ROLES.FLEET_MANAGER],
};

/** @deprecated Use utils/permissions.js can() instead */
export const hasRole = (userRole, allowedRoles) => allowedRoles.includes(userRole);
