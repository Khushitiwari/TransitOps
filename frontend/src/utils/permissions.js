import { useAuthStore } from '../store/authStore.js';

function decodeRoleFromToken(token) {
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.role ?? null;
  } catch {
    return null;
  }
}

function resolveRole(user, token) {
  return user?.role ?? decodeRoleFromToken(token) ?? null;
}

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
    maintenance: ['view', 'create', 'edit', 'delete'],
    'fuel-expenses': ['view', 'create', 'edit', 'delete'],
    reports: ['view', 'export'],
    settings: ['view', 'edit'],
  },
  DRIVER: {
    dashboard: ['view'],
    vehicles: ['view'],
    drivers: ['view'],
    trips: ['view', 'create', 'edit', 'dispatch', 'complete', 'cancel'],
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
  kpis: ['activeVehicles', 'availableVehicles', 'vehiclesInMaintenance', 'activeTrips', 'pendingTrips', 'driversOnDuty', 'fleetUtilization'],
  charts: ['fleetStatus', 'fleetUtilization', 'tripsTrend', 'compliance'],
  complianceWidget: ['FLEET_MANAGER', 'SAFETY_OFFICER'],
};

export function canViewComplianceWidget(role) {
  return DASHBOARD_CONFIG.complianceWidget.includes(role);
}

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
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  return canAccess(resolveRole(user, token), section);
}

export function useCan(section, action) {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  return can(resolveRole(user, token), section, action);
}

export function useIsViewOnly(section) {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  return isViewOnly(resolveRole(user, token), section);
}

export function useDashboardConfig() {
  return DASHBOARD_CONFIG;
}

export function useCanViewComplianceWidget() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  return canViewComplianceWidget(resolveRole(user, token));
}

/** Whether the role can load report data (backend rbac on /api/reports) */
export function useCanFetchReports() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const role = resolveRole(user, token);
  return role === 'FLEET_MANAGER' || role === 'FINANCIAL_ANALYST';
}
