import { USER_ROLES, ROLE_LABELS, ROLE_DESCRIPTIONS } from '../../../utils/constants.js';
import { text, border, bg } from '../../../utils/theme.js';

export default function RoleSelector({ value, onChange, error, label = 'Sign in as' }) {
  const roles = Object.values(USER_ROLES);

  return (
    <div>
      <label className={`mb-2 block text-sm font-medium ${text.secondary}`}>{label}</label>
      <div className="grid grid-cols-2 gap-2">
        {roles.map((role) => {
          const selected = value === role;
          return (
            <button
              key={role}
              type="button"
              onClick={() => onChange(role)}
              className={`rounded-lg border px-3 py-2.5 text-left transition-all ${
                selected
                  ? 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500/30 dark:bg-emerald-950/40 dark:ring-emerald-500/40'
                  : `${border.default} ${bg.surface} hover:border-slate-300 dark:hover:border-slate-600`
              }`}
            >
              <p className={`text-sm font-semibold ${selected ? 'text-emerald-700 dark:text-emerald-300' : text.primary}`}>
                {ROLE_LABELS[role]}
              </p>
              <p className={`mt-0.5 text-[11px] leading-snug ${text.muted}`}>
                {ROLE_DESCRIPTIONS[role]}
              </p>
            </button>
          );
        })}
      </div>
      {error && <p className={`mt-1 text-xs ${text.error}`}>{error}</p>}
    </div>
  );
}
