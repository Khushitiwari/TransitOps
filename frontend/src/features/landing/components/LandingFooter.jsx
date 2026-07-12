import { Link } from 'react-router-dom';
import { Truck } from 'lucide-react';
import { ROUTES } from '../../../utils/constants.js';

const footerLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How it Works', href: '#how-it-works' },
  { label: 'Roles', href: '#roles' },
  { label: 'Login', href: ROUTES.LOGIN, isRoute: true },
];

export default function LandingFooter() {
  return (
    <footer id="contact" className="border-t border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Truck size={16} />
              </div>
              <span className="text-base font-bold text-slate-900 dark:text-slate-100">TransitOps</span>
            </div>
            <p className="mt-2 max-w-xs text-sm text-slate-500 dark:text-slate-400">
              Smart transport operations for modern fleet teams.
            </p>
          </div>

          <nav className="flex flex-wrap gap-6">
            {footerLinks.map((link) =>
              link.isRoute ? (
                <Link
                  key={link.label}
                  to={link.href}
                  className="text-sm text-slate-600 transition-colors hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-sm text-slate-600 transition-colors hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
                >
                  {link.label}
                </a>
              )
            )}
          </nav>
        </div>

        <div className="mt-10 border-t border-slate-100 pt-6 dark:border-slate-800">
          <p className="text-xs text-slate-400 dark:text-slate-500">© 2026 TransitOps. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
