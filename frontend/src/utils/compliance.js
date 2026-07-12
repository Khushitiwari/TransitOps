import { isExpired, isExpiringSoon } from './format.js';

export const LICENSE_ALERT_DAYS = 30;
export const LOW_SAFETY_SCORE_THRESHOLD = 60;

/** @returns {'valid' | 'expiring' | 'expired'} */
export function getLicenseComplianceStatus(expiryDate) {
  if (isExpired(expiryDate)) return 'expired';
  if (isExpiringSoon(expiryDate, LICENSE_ALERT_DAYS)) return 'expiring';
  return 'valid';
}

export const LICENSE_STATUS_STYLES = {
  valid: {
    text: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-100 dark:bg-emerald-900/40',
    border: 'border-emerald-200 dark:border-emerald-800',
    label: 'Valid',
  },
  expiring: {
    text: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-100 dark:bg-amber-900/40',
    border: 'border-amber-200 dark:border-amber-800',
    label: 'Expiring Soon',
  },
  expired: {
    text: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-100 dark:bg-red-900/40',
    border: 'border-red-200 dark:border-red-800',
    label: 'Expired',
  },
};

export function getLicenseStatusLabel(expiryDate) {
  const status = getLicenseComplianceStatus(expiryDate);
  const style = LICENSE_STATUS_STYLES[status];
  if (status === 'expired') return `${style.label}`;
  if (status === 'expiring') return `${style.label}`;
  return style.label;
}
