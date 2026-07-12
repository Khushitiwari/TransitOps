import { useAuthStore } from '../store/authStore.js';
import { NAV_ITEMS } from './constants.js';

/**
 * Frontend permission map — mirrors backend rbac() on mutating routes.
 * GET list/detail routes are auth-only (no rbac); page nav is intentionally narrower
 * so roles only see sections relevant to their workflow (e.g. Driver has no Vehicles page).
 */
export const ROLE_PERMISSIONS = {
  FLEET_MANAGER: {
    nav: ['dashboard', 'vehicles', 'drivers', 'trips', 'maintenance', 'fuel-expenses', 'reports'],
    actions: {
      vehicles: ['create', 'edit', 'delete', 'view', 'view-cost-summary', 'upload-documents', 'delete-documents'],
      drivers: ['create', 'edit', 'delete', 'view', 'run-license-check'],
      trips: ['create', 'dispatch', 'complete', 'cancel', 'view'],
      maintenance: ['create', 'close', 'view'],
      'fuel-expenses': ['create', 'edit', 'delete', 'view'],
      reports: ['view', 'export'],
    },
    dashboard: {
      kpis: ['activeVehicles', 'availableVehicles', 'vehiclesInMaintenance', 'activeTrips', 'pendingTrips', 'driversOnDuty', 'fleetUtilization'],
      charts: ['fleetStatus', 'tripsOverview'],
    },
  },
  DRIVER: {
    nav: ['dashboard', 'trips'],
    actions: {
      trips: ['create', 'dispatch', 'complete', 'cancel', 'view'],
    },
    dashboard: {
      kpis: ['activeTrips', 'pendingTrips', 'fleetUtilization'],
      charts: ['tripsOverview'],
    },
  },
  SAFETY_OFFICER: {
    nav: ['dashboard', 'drivers'],
    actions: {
      drivers: ['edit-status', 'view', 'run-license-check'],
    },
    dashboard: {
      kpis: ['driversOnDuty', 'activeTrips', 'availableVehicles'],
      charts: ['tripsOverview', 'fleetStatus'],
    },
  },
  FINANCIAL_ANALYST: {
    nav: ['dashboard', 'fuel-expenses', 'reports'],
    actions: {
      'fuel-expenses': ['create', 'edit', 'delete', 'view'],
      reports: ['view', 'export'],
      vehicles: ['view-cost-summary'],
    },
    dashboard: {
      // Full fleet KPIs — operational context for cost analysis and reporting
      kpis: ['activeVehicles', 'availableVehicles', 'vehiclesInMaintenance', 'activeTrips', 'pendingTrips', 'driversOnDuty', 'fleetUtilization'],
      charts: ['fleetStatus', 'tripsOverview'],
    },
  },
};

export function canAccess(role, section) {
  if (!role) return false;
  if (section === 'profile') return true;
  const perms = ROLE_PERMISSIONS[role];
  return perms?.nav?.includes(section) ?? false;
}

export function can(role, section, action) {
  if (!role) return false;
  const actions = ROLE_PERMISSIONS[role]?.actions?.[section];
  return actions?.includes(action) ?? false;
}

export function getDashboardConfig(role) {
  return ROLE_PERMISSIONS[role]?.dashboard ?? { kpis: [], charts: [] };
}

export function useVisibleNavItems() {
  const role = useAuthStore((s) => s.user?.role);
  return NAV_ITEMS.filter((item) => canAccess(role, item.section));
}

export function useCanAccess(section) {
  const role = useAuthStore((s) => s.user?.role);
  return canAccess(role, section);
}

export function useCan(section, action) {
  const role = useAuthStore((s) => s.user?.role);
  return can(role, section, action);
}

export function useDashboardConfig() {
  const role = useAuthStore((s) => s.user?.role);
  return getDashboardConfig(role);
}
