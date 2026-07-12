import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Truck, Users, Route, Wrench, Droplets, BarChart3, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { NAV_ITEMS, ROUTES } from '../../utils/constants.js';
import { useVisibleNavItems } from '../../utils/permissions.js';

const iconMap = { LayoutDashboard, Truck, Users, Route, Wrench, Fuel: Droplets, BarChart3 };

export default function Sidebar({ collapsed, onToggle }) {
  const visibleItems = useVisibleNavItems();

  return (
    <aside className={`fixed left-0 top-0 z-40 flex h-screen flex-col bg-slate-900 text-white transition-all duration-300 ${collapsed ? 'w-[72px]' : 'w-64'}`}>
      <div className="flex h-16 items-center gap-3 border-b border-slate-800 px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500 font-bold text-white">T</div>
        {!collapsed && <span className="text-lg font-semibold tracking-tight">TransitOps</span>}
      </div>

      <nav className="flex flex-1 flex-col justify-start gap-1 p-3 pt-4">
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
