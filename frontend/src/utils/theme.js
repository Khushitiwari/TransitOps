/** Semantic theme classes — use these instead of raw slate/gray shades. */
export const text = {
  primary: 'text-slate-900 dark:text-slate-100',
  secondary: 'text-slate-700 dark:text-slate-300',
  muted: 'text-slate-500 dark:text-slate-400',
  subtle: 'text-slate-400 dark:text-slate-500',
  inverse: 'text-white dark:text-slate-100',
  link: 'text-emerald-600 dark:text-emerald-400',
  error: 'text-red-600 dark:text-red-400',
  warning: 'text-amber-600 dark:text-amber-400',
};

export const bg = {
  page: 'bg-slate-50 dark:bg-slate-950',
  surface: 'bg-white dark:bg-slate-900',
  surfaceMuted: 'bg-slate-50 dark:bg-slate-800/80',
  muted: 'bg-slate-100 dark:bg-slate-800',
  overlay: 'bg-slate-900/50 dark:bg-black/60',
  input: 'bg-white dark:bg-slate-800',
};

export const border = {
  default: 'border-slate-200 dark:border-slate-700',
  muted: 'border-slate-100 dark:border-slate-800',
  strong: 'border-slate-300 dark:border-slate-600',
};

export const input = {
  base: `w-full rounded-lg border px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/20 ${bg.input} ${text.primary} placeholder:text-slate-400 dark:placeholder:text-slate-500 border-slate-200 hover:border-slate-300 dark:border-slate-600 dark:hover:border-slate-500`,
  error: 'border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950/30',
  label: `mb-1.5 block text-sm font-medium ${text.secondary}`,
};

export const table = {
  wrap: `overflow-x-auto rounded-xl border ${border.default}`,
  head: `border-b ${border.default} ${bg.surfaceMuted}`,
  headCell: `px-4 py-3 font-semibold ${text.muted}`,
  row: 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50',
  divider: `divide-y divide-slate-100 dark:divide-slate-700`,
};

export const CHART_COLORS = {
  light: { grid: '#e2e8f0', text: '#64748b', tooltipBg: '#ffffff', tooltipBorder: '#e2e8f0' },
  dark: { grid: '#334155', text: '#94a3b8', tooltipBg: '#1e293b', tooltipBorder: '#475569' },
};

export function getChartTheme(isDark) {
  return isDark ? CHART_COLORS.dark : CHART_COLORS.light;
}

/** Consistent semantic chart palette — success/info/warning/danger/muted */
export const CHART_SEMANTIC = {
  success: '#10b981',
  info: '#3b82f6',
  warning: '#f59e0b',
  danger: '#ef4444',
  muted: '#94a3b8',
};

export const FLEET_STATUS_COLORS = {
  Available: CHART_SEMANTIC.success,
  'On Trip': CHART_SEMANTIC.info,
  'In Shop': CHART_SEMANTIC.warning,
  Retired: CHART_SEMANTIC.muted,
};

export const COMPLIANCE_COLORS = {
  Valid: CHART_SEMANTIC.success,
  Expiring: CHART_SEMANTIC.warning,
  Expired: CHART_SEMANTIC.danger,
  Suspended: CHART_SEMANTIC.muted,
};
