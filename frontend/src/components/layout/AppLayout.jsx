import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
import { NAV_ITEMS, ROUTES } from '../../utils/constants.js';

function pageTitle(pathname) {
  if (pathname === ROUTES.PROFILE) return 'Profile';
  const current = NAV_ITEMS.find((item) =>
    item.path === ROUTES.DASHBOARD
      ? pathname === ROUTES.DASHBOARD
      : pathname.startsWith(item.path)
  );
  return current?.label || 'TransitOps';
}

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const title = pageTitle(location.pathname);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <div className={`transition-all duration-300 ${collapsed ? 'ml-[72px]' : 'ml-64'}`}>
        <Topbar title={title} />
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
