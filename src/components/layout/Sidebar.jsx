import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';

const navItems = [
  { label: 'Dashboard', to: ROUTES.dashboard },
  { label: 'Vehicles', to: ROUTES.vehicles },
  { label: 'Drivers', to: ROUTES.drivers },
  { label: 'Trips', to: ROUTES.trips },
  { label: 'Maintenance', to: ROUTES.maintenance },
  { label: 'Fuel & Expenses', to: ROUTES.fuelExpenses },
  { label: 'Reports', to: ROUTES.reports },
];

export default function Sidebar() {
  return (
    <aside className="flex w-64 flex-col bg-sidebar text-slate-300">
      <div className="border-b border-sidebar-border px-6 py-5">
        <h1 className="text-lg font-bold text-white">TransitOps</h1>
        <p className="text-caption text-slate-400">Fleet Management</p>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === ROUTES.dashboard}
            className={({ isActive }) =>
              `block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-sidebar-active text-white'
                  : 'text-slate-300 hover:bg-sidebar-hover hover:text-white'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
