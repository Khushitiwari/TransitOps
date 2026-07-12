import { useAuthStore } from '../store/authStore.js';

/**
 * Frontend permission map — mirrors backend rbac() on mutating routes.
 * Every role can view every core section; write actions are role-specific.
 * GET routes are auth-only (broad read); POST/PATCH/DELETE use rbac() per route.
 */
export const WRITE_ACTIONS = [
  'create', 'edit', 'delete', 'dispatch', 'complete', 'cancel', 'close',
  'export', 'edit-status', 'edit-safety-score', 'run-license-check',
  'upload-documents', 'delete-documents',
];

export const ROLE_PERMISSIONS = {
  FLEET_MANAGER: {
    dashboard: ['view'],
    activity: ['view'],
    vehicles: ['view', 'create', 'edit', 'delete', 'upload-documents', 'delete-documents', 'view-cost-summary'],
    drivers: ['view', 'create', 'edit', 'delete', 'run-license-check'],
    trips: ['view'],
    maintenance: ['view', 'create', 'edit'],
    'fuel-expenses': ['view'],
    reports: ['view', 'export'],
    settings: ['view', 'edit'],
  },
  DRIVER: {
    dashboard: ['view'],
    vehicles: ['view'],
    drivers: ['view'],
    trips: ['view', 'create', 'dispatch', 'complete', 'cancel'],
    maintenance: ['view'],
    'fuel-expenses': ['view'],
    reports: ['view'],
  },
  SAFETY_OFFICER: {
    dashboard: ['view'],
    activity: ['view'],
    vehicles: ['view'],
    drivers: ['view', 'edit-status', 'edit-safety-score', 'run-license-check'],
    trips: ['view'],
    maintenance: ['view'],
    'fuel-expenses': ['view'],
    reports: ['view'],
  },
  FINANCIAL_ANALYST: {
    dashboard: ['view'],
    vehicles: ['view', 'view-cost-summary'],
    drivers: ['view'],
    trips: ['view'],
    maintenance: ['view'],
    'fuel-expenses': ['view', 'create', 'edit', 'delete'],
    reports: ['view', 'export'],
  },
};

/** Shared dashboard widgets — all roles can view the dashboard page */
export const DASHBOARD_CONFIG = {
  kpis: ['activeVehicles', 'availableVehicles', 'vehiclesInMaintenance', 'activeTrips', 'pendingTrips', 'driversOnDuty'],
  charts: ['fleetStatus', 'fleetUtilization', 'tripsTrend', 'compliance'],
};

export function canAccess(role, section) {
  if (!role) return false;
  if (section === 'profile') return true;
  return Object.prototype.hasOwnProperty.call(ROLE_PERMISSIONS[role] ?? {}, section);
}

export function can(role, section, action) {
  const actions = ROLE_PERMISSIONS[role]?.[section];
  return actions?.includes(action) ?? false;
}

export function canWrite(role, section) {
  const actions = ROLE_PERMISSIONS[role]?.[section] ?? [];
  return actions.some((a) => WRITE_ACTIONS.includes(a));
}

export function isViewOnly(role, section) {
  return can(role, section, 'view') && !canWrite(role, section);
}

export function getDashboardConfig() {
  return DASHBOARD_CONFIG;
}

export function useCanAccess(section) {
  const role = useAuthStore((s) => s.user?.role);
  return canAccess(role, section);
}

export function useCan(section, action) {
  const role = useAuthStore((s) => s.user?.role);
  return can(role, section, action);
}

export function useIsViewOnly(section) {
  const role = useAuthStore((s) => s.user?.role);
  return isViewOnly(role, section);
}

export function useDashboardConfig() {
  return DASHBOARD_CONFIG;
}

/** Whether the role can load report data (backend rbac on /api/reports) */
export function useCanFetchReports() {
  const role = useAuthStore((s) => s.user?.role);
  return role === 'FLEET_MANAGER' || role === 'FINANCIAL_ANALYST';
}
