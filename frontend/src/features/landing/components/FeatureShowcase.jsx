import { motion } from 'framer-motion';
import {
  Truck, Users, Route, Wrench, Fuel, BarChart3,
} from 'lucide-react';
import Card from '../../../components/ui/Card.jsx';
import StatusBadge from '../../../components/ui/StatusBadge.jsx';
import ProgressBar from '../../../components/ui/ProgressBar.jsx';
import { text, bg, border } from '../../../utils/theme.js';

const features = [
  {
    id: 'fleet',
    icon: Truck,
    title: 'Fleet & Vehicle Registry',
    description:
      'Register every vehicle with plate number, type, load capacity, and region. Track status in real time — Available, On Trip, In Shop, or Retired — so dispatchers always know what\'s ready to roll.',
    visual: (
      <Card padding={false} className="overflow-hidden">
        <div className={`border-b px-4 py-2.5 ${border.muted} ${bg.surfaceMuted}`}>
          <p className={`text-xs font-semibold ${text.secondary}`}>Vehicle Registry</p>
        </div>
        <div className={`divide-y ${border.muted}`}>
          {[
            { plate: 'TX-4821', type: 'Heavy Truck', capacity: '18,000 kg', status: 'AVAILABLE' },
            { plate: 'CA-7730', type: 'Medium Truck', capacity: '12,000 kg', status: 'ON_TRIP' },
            { plate: 'NY-1156', type: 'Light Van', capacity: '3,500 kg', status: 'IN_SHOP' },
          ].map((v) => (
            <div key={v.plate} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className={`text-sm font-medium ${text.primary}`}>{v.plate}</p>
                <p className={`text-xs ${text.muted}`}>{v.type} · {v.capacity}</p>
              </div>
              <StatusBadge status={v.status} />
            </div>
          ))}
        </div>
      </Card>
    ),
  },
  {
    id: 'drivers',
    icon: Users,
    title: 'Driver Management & Compliance',
    description:
      'Maintain driver profiles with license numbers, expiry dates, and safety scores. Get proactive alerts before licenses lapse, and let safety officers update driver status when compliance issues arise.',
    visual: (
      <Card className="space-y-4">
        {[
          { name: 'Maria Chen', license: 'DL-8849201', expiry: '2027-03-15', score: 94, status: 'AVAILABLE' },
          { name: 'James Okonkwo', license: 'DL-7721034', expiry: '2026-08-22', score: 87, status: 'ON_TRIP' },
        ].map((d) => (
          <div key={d.name} className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
            <div>
              <p className={`text-sm font-medium ${text.primary}`}>{d.name}</p>
              <p className={`text-xs ${text.muted}`}>{d.license} · Exp {d.expiry}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-emerald-600">{d.score}</p>
              <p className={`text-[10px] ${text.subtle}`}>Safety Score</p>
            </div>
          </div>
        ))}
      </Card>
    ),
  },
  {
    id: 'trips',
    icon: Route,
    title: 'Smart Trip Dispatch',
    description:
      'Create trips with automatic validation — cargo weight checked against vehicle capacity, driver and vehicle availability enforced. Move trips through Draft → Dispatched → Completed with status updates that cascade to fleet records.',
    visual: (
      <div className="grid grid-cols-3 gap-2">
        {[
          { col: 'Draft', trips: [{ id: 'TRP-1040', route: 'Phoenix → LA' }] },
          { col: 'Dispatched', trips: [{ id: 'TRP-1042', route: 'Chicago → Detroit' }] },
          { col: 'Completed', trips: [{ id: 'TRP-1041', route: 'Dallas → Houston' }] },
        ].map(({ col, trips }) => (
          <Card key={col} className="!p-3">
            <p className={`mb-2 text-[10px] font-semibold uppercase tracking-wide ${text.subtle}`}>{col}</p>
            {trips.map((t) => (
              <div key={t.id} className={`rounded-md border p-2 ${border.muted} ${bg.surfaceMuted}`}>
                <p className={`text-xs font-medium ${text.primary}`}>{t.id}</p>
                <p className={`text-[10px] ${text.muted}`}>{t.route}</p>
              </div>
            ))}
          </Card>
        ))}
      </div>
    ),
  },
  {
    id: 'maintenance',
    icon: Wrench,
    title: 'Maintenance Workflow',
    description:
      'Log shop visits with cost, vendor, and service details. When a vehicle enters maintenance, its status flips to In Shop automatically — and returns to Available the moment the work order is closed.',
    visual: (
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-sm font-medium ${text.primary}`}>NY-1156 · Brake Service</p>
            <p className={`text-xs ${text.muted}`}>Metro Fleet Services · $1,240</p>
          </div>
          <StatusBadge status="ACTIVE" />
        </div>
        <ProgressBar value={65} />
        <p className={`text-xs ${text.muted}`}>Service in progress — 65% complete</p>
        <p className="text-xs text-amber-600">Vehicle status auto-set to In Shop</p>
      </Card>
    ),
  },
  {
    id: 'fuel',
    icon: Fuel,
    title: 'Fuel & Expense Tracking',
    description:
      'Log fuel purchases and operational expenses — tolls, repairs, misc costs — tied to specific vehicles and trips. Costs roll up automatically so financial analysts see the full picture without manual reconciliation.',
    visual: (
      <Card padding={false} className="overflow-hidden">
        <div className={`divide-y ${border.muted}`}>
          {[
            { type: 'Fuel', vehicle: 'TX-4821', amount: '$342.50', date: 'Jul 10' },
            { type: 'Toll', vehicle: 'CA-7730', amount: '$28.00', date: 'Jul 9' },
            { type: 'Maintenance', vehicle: 'NY-1156', amount: '$1,240.00', date: 'Jul 8' },
          ].map((e) => (
            <div key={`${e.type}-${e.date}`} className="flex items-center justify-between px-4 py-2.5">
              <div>
                <p className={`text-xs font-medium ${text.primary}`}>{e.type}</p>
                <p className={`text-[10px] ${text.muted}`}>{e.vehicle} · {e.date}</p>
              </div>
              <p className={`text-sm font-semibold ${text.primary}`}>{e.amount}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-100 bg-emerald-50 px-4 py-2">
          <p className="text-xs font-semibold text-emerald-700">Total operational cost: $1,610.50</p>
        </div>
      </Card>
    ),
  },
  {
    id: 'analytics',
    icon: BarChart3,
    title: 'Analytics & Reports',
    description:
      'Monitor fuel efficiency, fleet utilization, maintenance spend, and ROI from role-based dashboards. Export reports to CSV for stakeholders who need the numbers outside the platform.',
    visual: (
      <Card className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Fleet Utilization', value: '78%', color: 'bg-emerald-500' },
            { label: 'Fuel Efficiency', value: '6.2 mpg', color: 'bg-blue-500' },
            { label: 'Avg Trip Cost', value: '$412', color: 'bg-amber-500' },
            { label: 'ROI Index', value: '1.34x', color: 'bg-emerald-500' },
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-lg border border-slate-100 p-3">
              <p className={`text-[10px] ${text.muted}`}>{kpi.label}</p>
              <p className={`mt-1 text-lg font-bold ${text.primary}`}>{kpi.value}</p>
              <div className={`mt-2 h-1 w-full rounded-full ${kpi.color} opacity-60`} />
            </div>
          ))}
        </div>
      </Card>
    ),
  },
];

function FeatureRow({ feature, index }) {
  const reversed = index % 2 === 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6 }}
      className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${reversed ? '' : ''}`}
    >
      <div className={reversed ? 'lg:order-2' : ''}>
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
          <feature.icon size={22} />
        </div>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{feature.title}</h3>
        <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-400">{feature.description}</p>
      </div>
      <div className={reversed ? 'lg:order-1' : ''}>
        <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm dark:border-slate-700 dark:from-slate-800 dark:to-slate-900">
          {feature.visual}
        </div>
      </div>
    </motion.div>
  );
}

export default function FeatureShowcase() {
  return (
    <section id="features" className="py-24">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 md:text-4xl">
            Everything your fleet operation needs
          </h2>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
            From vehicle registration to financial reporting — six integrated modules
            that replace disconnected tools with one cohesive workflow.
          </p>
        </motion.div>

        <div className="mt-20 space-y-24">
          {features.map((feature, i) => (
            <FeatureRow key={feature.id} feature={feature} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
