import { input as inputTheme, text } from '../../utils/theme.js';

export default function Input({ label, error, className = '', ...props }) {
  return (
    <div className={className}>
      {label && <label className={inputTheme.label}>{label}</label>}
      <input
        className={`${inputTheme.base} ${error ? inputTheme.error : ''} disabled:cursor-not-allowed disabled:opacity-60 disabled:text-slate-400 dark:disabled:text-slate-500`}
        {...props}
      />
      {error && <p className={`mt-1 text-xs ${text.error}`}>{error}</p>}
    </div>
  );
}
