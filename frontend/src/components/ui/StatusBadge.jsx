import { STATUS_COLORS, STATUS_LABELS } from '../../utils/constants.js';

export default function StatusBadge({ status, className = '' }) {
  const colors = STATUS_COLORS[status] || 'bg-slate-100 text-slate-600 border-slate-200';
  const label = STATUS_LABELS[status] || status;

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${colors} ${className}`}>
      {label}
    </span>
  );
}
