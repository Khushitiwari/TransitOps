import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore.js';
import { ROLE_LABELS, ROUTES } from '../../utils/constants.js';
import { getInitials, getAvatarUrl } from '../../utils/format.js';
import { text } from '../../utils/theme.js';
import Button from '../ui/Button.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import NotificationBell from './NotificationBell.jsx';
import { LogOut } from 'lucide-react';

export default function Topbar({ title }) {
  const { user, logout } = useAuthStore();
  const avatarSrc = getAvatarUrl(user?.avatarUrl);

  return (
    <header className={`sticky top-0 z-30 flex h-16 items-center justify-between border-b px-6 backdrop-blur-md ${text.primary} border-slate-200/80 bg-white/80 dark:border-slate-700 dark:bg-slate-900/80`}>
      <h1 className={`text-xl font-semibold ${text.primary}`}>{title}</h1>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <NotificationBell />
        <Link to={ROUTES.PROFILE} className="flex items-center gap-3 rounded-lg px-2 py-1 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800">
          <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
            {avatarSrc ? (
              <img src={avatarSrc} alt={user?.name} className="h-full w-full object-cover" />
            ) : (
              getInitials(user?.name)
            )}
          </div>
          <div className="hidden sm:block">
            <p className={`text-sm font-medium ${text.primary}`}>{user?.name}</p>
            <span className="mt-0.5 inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
              {ROLE_LABELS[user?.role] || user?.role}
            </span>
          </div>
        </Link>
        <Button variant="ghost" size="sm" onClick={logout} title="Logout">
          <LogOut size={18} />
        </Button>
      </div>
    </header>
  );
}
