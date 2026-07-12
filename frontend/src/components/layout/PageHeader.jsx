import Button from '../ui/Button.jsx';
import { text } from '../../utils/theme.js';

export default function PageHeader({ title, subtitle, actionLabel, onAction, actionDisabled }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className={`text-2xl font-bold ${text.primary}`}>{title}</h2>
        {subtitle && <p className={`mt-1 text-sm ${text.muted}`}>{subtitle}</p>}
      </div>
      {actionLabel && onAction && (
        <Button onClick={onAction} disabled={actionDisabled}>{actionLabel}</Button>
      )}
    </div>
  );
}
