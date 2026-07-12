import { bg, border } from '../../utils/theme.js';

export default function Card({ children, className = '', padding = true, style }) {
  return (
    <div style={style} className={`rounded-xl border shadow-sm shadow-slate-200/50 dark:shadow-slate-900/50 ${border.default} ${bg.surface} ${padding ? 'p-5' : ''} ${className}`}>
      {children}
    </div>
  );
}
