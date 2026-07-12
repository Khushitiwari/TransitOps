import { motion } from 'framer-motion';
import { Truck, CheckCircle, Route, Wrench } from 'lucide-react';
import Card from '../../../components/ui/Card.jsx';
import StatusBadge from '../../../components/ui/StatusBadge.jsx';
import { text, bg, border } from '../../../utils/theme.js';

const miniStats = [
  { label: 'Active Vehicles', value: '24', icon: Truck, color: 'text-blue-600' },
  { label: 'Available', value: '18', icon: CheckCircle, color: 'text-emerald-600' },
  { label: 'Active Trips', value: '6', icon: Route, color: 'text-blue-600' },
  { label: 'In Maintenance', value: '2', icon: Wrench, color: 'text-amber-600' },
];

const recentTrips = [
  { id: 'TRP-1042', route: 'Chicago → Detroit', status: 'DISPATCHED' },
  { id: 'TRP-1041', route: 'Dallas → Houston', status: 'COMPLETED' },
  { id: 'TRP-1040', route: 'Phoenix → LA', status: 'DRAFT' },
];

export default function DashboardPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-lg"
    >
      <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-emerald-400/20 via-blue-400/10 to-transparent blur-2xl" />
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl shadow-slate-900/10 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/30">
        <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <span className={`ml-2 text-xs font-medium ${text.subtle}`}>TransitOps Dashboard</span>
        </div>

        <div className="space-y-4 p-4">
          <div className="grid grid-cols-2 gap-2">
            {miniStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label} className="!p-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className={`text-[10px] font-medium ${text.muted}`}>{stat.label}</p>
                      <p className={`mt-0.5 text-lg font-bold ${text.primary}`}>{stat.value}</p>
                    </div>
                    <div className={`rounded-lg p-1.5 ${bg.surfaceMuted} ${stat.color}`}>
                      <Icon size={14} />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <Card padding={false} className="overflow-hidden">
            <div className={`border-b px-3 py-2 ${border.muted}`}>
              <p className={`text-xs font-semibold ${text.secondary}`}>Recent Trips</p>
            </div>
            <div className={`divide-y ${border.muted}`}>
              {recentTrips.map((trip) => (
                <div key={trip.id} className="flex items-center justify-between px-3 py-2">
                  <div>
                    <p className={`text-xs font-medium ${text.primary}`}>{trip.id}</p>
                    <p className={`text-[10px] ${text.muted}`}>{trip.route}</p>
                  </div>
                  <StatusBadge status={trip.status} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}
