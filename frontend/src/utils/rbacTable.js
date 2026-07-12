import { ROLE_PERMISSIONS, WRITE_ACTIONS } from './permissions.js';
import { ROLE_LABELS } from './constants.js';

export const RBAC_SECTIONS = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'activity', label: 'Activity/Audit' },
  { key: 'vehicles', label: 'Fleet/Vehicles' },
  { key: 'drivers', label: 'Drivers' },
  { key: 'trips', label: 'Trips' },
  { key: 'maintenance', label: 'Maintenance' },
  { key: 'fuel-expenses', label: 'Fuel & Exp.' },
  { key: 'reports', label: 'Analytics/Reports' },
  { key: 'settings', label: 'Settings' },
];

export const ROLES = Object.keys(ROLE_PERMISSIONS);

export function getRbacCellValue(role, sectionKey) {
  const actions = ROLE_PERMISSIONS[role]?.[sectionKey];
  if (!actions) return 'none';
  if (actions.some((a) => WRITE_ACTIONS.includes(a))) return 'write';
  if (actions.includes('view')) return 'view';
  return 'none';
}

export function buildRbacTable() {
  return ROLES.map((role) => ({
    role,
    label: ROLE_LABELS[role] || role,
    cells: RBAC_SECTIONS.map((section) => ({
      section: section.key,
      value: getRbacCellValue(role, section.key),
    })),
  }));
}

export const CURRENCY_OPTIONS = [
  { value: 'INR', label: 'INR ₹' },
  { value: 'USD', label: 'USD $' },
  { value: 'EUR', label: 'EUR €' },
  { value: 'GBP', label: 'GBP £' },
];

export const DISTANCE_UNIT_OPTIONS = [
  { value: 'KILOMETERS', label: 'Kilometers' },
  { value: 'MILES', label: 'Miles' },
];

export const CURRENCY_SYMBOLS = { INR: '₹', USD: '$', EUR: '€', GBP: '£' };
