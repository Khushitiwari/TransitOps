import { Inbox } from 'lucide-react';
import Button from './Button.jsx';
import { text, border, bg } from '../../utils/theme.js';

export default function EmptyState({ icon: Icon = Inbox, title, message, actionLabel, onAction }) {
  return (
    <div className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-16 text-center ${border.default} ${bg.surfaceMuted}`}>
      <div className={`mb-4 rounded-full p-4 ${bg.muted} ${text.subtle}`}>
        <Icon size={32} />
      </div>
      <h3 className={`text-lg font-semibold ${text.primary}`}>{title}</h3>
      <p className={`mt-1 max-w-sm text-sm ${text.muted}`}>{message}</p>
      {actionLabel && onAction && (
        <Button className="mt-6" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
