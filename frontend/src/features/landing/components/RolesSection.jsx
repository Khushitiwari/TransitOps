import { motion } from 'framer-motion';
import { ClipboardList, Truck, Shield, PieChart } from 'lucide-react';
import Card from '../../../components/ui/Card.jsx';

const roles = [
  {
    icon: ClipboardList,
    title: 'Fleet Manager',
    description: 'Oversee vehicles, dispatch trips, and manage maintenance schedules across the entire fleet.',
  },
  {
    icon: Truck,
    title: 'Driver',
    description: 'View assigned trips, update trip status, and stay informed on vehicle assignments.',
  },
  {
    icon: Shield,
    title: 'Safety Officer',
    description: 'Monitor driver compliance, track license expiries, and manage driver safety status.',
  },
  {
    icon: PieChart,
    title: 'Financial Analyst',
    description: 'Track fuel and expenses, analyze operational costs, and export financial reports.',
  },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function RolesSection() {
  return (
    <section id="roles" className="py-24">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 md:text-4xl">Built for every role</h2>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
            Role-based access ensures each team member sees exactly what they need — nothing more, nothing less.
          </p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <motion.div key={role.title} variants={item}>
                <Card className="h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Icon size={22} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{role.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{role.description}</p>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
