import { motion } from 'framer-motion';
import { border, bg, text } from '../../utils/theme.js';

export default function Tabs({ tabs, active, onChange }) {
  return (
    <div className={`relative flex gap-1 rounded-xl border p-1 ${border.default} ${bg.surfaceMuted}`}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`relative z-10 flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            active === tab.id ? text.primary : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          {active === tab.id && (
            <motion.div
              layoutId="activeTab"
              className={`absolute inset-0 rounded-lg shadow-sm ${bg.surface}`}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          <span className="relative">{tab.label}</span>
        </button>
      ))}
    </div>
  );
}
