/**
 * Design tokens and typography utilities.
 * Tailwind theme extensions live in tailwind.config.js; use these class combos for consistent type scale.
 */
export const typography = {
  pageTitle: 'text-page-title text-slate-900',
  sectionHeader: 'text-section-header text-slate-800',
  body: 'text-body text-slate-700',
  caption: 'text-caption text-slate-500',
};

export const colors = {
  sidebar: {
    bg: 'bg-sidebar',
    hover: 'hover:bg-sidebar-hover',
    active: 'bg-sidebar-active',
    border: 'border-sidebar-border',
  },
  primary: {
    DEFAULT: 'text-primary',
    bg: 'bg-primary',
    hover: 'hover:bg-primary-600',
  },
  status: {
    success: 'text-status-success bg-status-success/10',
    info: 'text-status-info bg-status-info/10',
    warning: 'text-status-warning bg-status-warning/10',
    danger: 'text-status-danger bg-status-danger/10',
  },
};
