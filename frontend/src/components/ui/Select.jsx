import { input as inputTheme, text } from '../../utils/theme.js';

export default function Select({ label, error, children, className = '', ...props }) {
  return (
    <div className={className}>
      {label && <label className={inputTheme.label}>{label}</label>}
      <select
        className={`${inputTheme.base} ${error ? inputTheme.error : ''} disabled:cursor-not-allowed disabled:opacity-60`}
        {...props}
      >
        {children}
      </select>
      {error && <p className={`mt-1 text-xs ${text.error}`}>{error}</p>}
    </div>
  );
}
