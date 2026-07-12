import Button from '../ui/Button.jsx';
import { text } from '../../utils/theme.js';

export function ViewOnlyBadge() {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${text.muted} bg-slate-100 dark:bg-slate-800`}>
      View only
    </span>
  );
}

export default function PageHeader({ title, subtitle, actionLabel, onAction, actionDisabled, viewOnly }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className={`text-2xl font-bold ${text.primary}`}>{title}</h2>
          {viewOnly && <ViewOnlyBadge />}
        </div>
        {subtitle && <p className={`mt-1 text-sm ${text.muted}`}>{subtitle}</p>}
      </div>
      {actionLabel && onAction && (
        <Button onClick={onAction} disabled={actionDisabled}>{actionLabel}</Button>
      )}
    </div>
  );
}
