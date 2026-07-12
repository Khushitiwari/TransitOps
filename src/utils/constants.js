export const STATUS_COLORS = {
  available: 'success',
  completed: 'success',
  onTrip: 'info',
  dispatched: 'info',
  inShop: 'warning',
  draft: 'warning',
  retired: 'danger',
  suspended: 'danger',
  cancelled: 'danger',
};

export const ROLES = {
  fleetManager: 'FLEET_MANAGER',
  driver: 'DRIVER',
  safetyOfficer: 'SAFETY_OFFICER',
  financialAnalyst: 'FINANCIAL_ANALYST',
};

export const ROUTES = {
  login: '/login',
  dashboard: '/',
  vehicles: '/vehicles',
  drivers: '/drivers',
  trips: '/trips',
  maintenance: '/maintenance',
  fuelExpenses: '/fuel-expenses',
  reports: '/reports',
};
