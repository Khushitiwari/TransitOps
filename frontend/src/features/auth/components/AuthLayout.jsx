import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Truck } from 'lucide-react';
import ThemeToggle from '../../../components/layout/ThemeToggle.jsx';
import { text } from '../../../utils/theme.js';

const highlights = [
  'Unified fleet registry & live status tracking',
  'Smart trip dispatch with automatic validation',
  'Role-based dashboards for every team member',
  'Fuel, maintenance, and cost analytics in one place',
];

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className={`flex min-h-screen relative ${text.primary}`}>
      <div className="relative hidden w-1/2 overflow-hidden bg-slate-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/20 via-slate-900 to-slate-900" />
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Truck size={22} />
          </div>
          <span className="text-xl font-bold text-white">TransitOps</span>
        </div>

        <div className="relative">
          <h1 className="text-3xl font-bold leading-tight text-white xl:text-4xl">
            Modern fleet operations,<br />built for scale.
          </h1>
          <p className="mt-4 max-w-md text-slate-400">
            Replace spreadsheets and manual logbooks with a single platform for vehicles, drivers, trips, and costs.
          </p>
          <ul className="mt-8 space-y-3">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-slate-300">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-500">© 2026 TransitOps</p>
      </div>

      <div className="flex w-full flex-col items-center justify-center bg-slate-50 p-6 dark:bg-slate-950 lg:w-1/2">
        <div className="absolute right-4 top-4 lg:right-6 lg:top-6">
          <ThemeToggle />
        </div>
        <div className="mb-8 flex items-center gap-2 lg:hidden">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Truck size={18} />
          </div>
          <span className={`text-lg font-bold ${text.primary}`}>TransitOps</span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="mb-8">
            <h2 className={`text-2xl font-bold ${text.primary}`}>{title}</h2>
            {subtitle && <p className={`mt-1 text-sm ${text.muted}`}>{subtitle}</p>}
          </div>
          {children}
        </motion.div>
      </div>
    </div>
  );
}
