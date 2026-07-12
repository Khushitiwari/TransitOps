import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Truck, Users, Route, Wrench, Droplets, BarChart3, ChevronLeft, ChevronRight, Settings, ScrollText,
} from 'lucide-react';
import { NAV_ITEMS, ROUTES } from '../../utils/constants.js';
import { useAuthStore } from '../../store/authStore.js';
import { canAccess } from '../../utils/permissions.js';

const iconMap = { LayoutDashboard, Truck, Users, Route, Wrench, Fuel: Droplets, BarChart3, Settings, Activity: ScrollText };

export default function Sidebar({ collapsed, onToggle }) {
  const role = useAuthStore((s) => s.user?.role);
  const visibleItems = NAV_ITEMS.filter((item) => canAccess(role, item.section));

  return (
    <aside className={`fixed left-0 top-0 z-40 flex h-screen flex-col bg-slate-900 text-white transition-all duration-300 ${collapsed ? 'w-[72px]' : 'w-64'}`}>
      <div className="flex h-16 items-center gap-3 border-b border-slate-800 px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500 font-bold text-white">T</div>
        {!collapsed && <span className="text-lg font-semibold tracking-tight">TransitOps</span>}
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {visibleItems.map((item) => {
          const Icon = iconMap[item.icon];
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === ROUTES.DASHBOARD}
              className="relative block"
            >
              {({ isActive }) => (
                <div className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
                  {isActive && (
                    <motion.div
                      layoutId="sidebarActive"
                      className="absolute inset-0 rounded-lg bg-emerald-600/20 ring-1 ring-emerald-500/30"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <Icon size={20} className="relative shrink-0" />
                  {!collapsed && <span className="relative">{item.label}</span>}
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>

      <button
        onClick={onToggle}
        className="flex items-center justify-center border-t border-slate-800 p-4 text-slate-400 hover:text-white"
      >
        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
      </button>
    </aside>
  );
}
