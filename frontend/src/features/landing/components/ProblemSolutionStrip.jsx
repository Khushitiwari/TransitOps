import { motion } from 'framer-motion';
import { FileSpreadsheet, EyeOff, AlertTriangle, LayoutDashboard, Bell, TrendingUp, ArrowRight } from 'lucide-react';

const problems = [
  { icon: FileSpreadsheet, text: 'Manual logbooks and scattered spreadsheets' },
  { icon: AlertTriangle, text: 'Missed maintenance and compliance gaps' },
  { icon: EyeOff, text: 'No real-time fleet visibility' },
];

const solutions = [
  { icon: LayoutDashboard, text: 'Unified registry for every vehicle and driver' },
  { icon: Bell, text: 'Automated alerts for licenses and shop status' },
  { icon: TrendingUp, text: 'Live KPIs and operational cost roll-ups' },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function ProblemSolutionStrip() {
  return (
    <section className="border-y border-slate-200/80 bg-white py-20 dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          variants={container}
          className="grid gap-12 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-8"
        >
          <motion.div variants={item}>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Before TransitOps</h2>
            <div className="mt-6 space-y-5">
              {problems.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-500">
                    <Icon size={18} />
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{text}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div variants={item} className="flex items-center justify-center gap-3 lg:flex-col">
            <ArrowRight className="hidden text-emerald-400 lg:block lg:rotate-0" size={24} />
            <div className="rounded-full border-2 border-emerald-500 bg-emerald-50 px-5 py-2 text-sm font-bold text-emerald-700">
              TransitOps
            </div>
            <ArrowRight className="text-emerald-400 lg:hidden" size={20} />
          </motion.div>

          <motion.div variants={item}>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-emerald-600">With TransitOps</h2>
            <div className="mt-6 space-y-5">
              {solutions.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <Icon size={18} />
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{text}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
