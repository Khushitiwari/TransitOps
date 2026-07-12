import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Truck, UserPlus, Send, CheckCircle, BarChart3 } from 'lucide-react';
import { text } from '../../../utils/theme.js';

const steps = [
  { icon: Truck, title: 'Register Vehicle & Driver', desc: 'Add fleet assets and driver profiles with compliance details.' },
  { icon: UserPlus, title: 'Create Trip', desc: 'Define route, cargo weight, and assign vehicle + driver.' },
  { icon: Send, title: 'Dispatch', desc: 'Validation runs automatically; statuses update across the fleet.' },
  { icon: CheckCircle, title: 'Complete Trip', desc: 'Close out the run and log fuel or expenses against it.' },
  { icon: BarChart3, title: 'Review Reports', desc: 'Analyze utilization, costs, and efficiency from live dashboards.' },
];

export default function HowItWorks() {
  const lineRef = useRef(null);
  const isInView = useInView(lineRef, { once: true, margin: '-80px' });

  return (
    <section id="how-it-works" className="border-y border-slate-200/80 bg-slate-50 py-24 dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 md:text-4xl">How it works</h2>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
            Five steps from registration to insight — with automatic status sync at every stage.
          </p>
        </motion.div>

        <div ref={lineRef} className="relative mt-16">
          <div className="absolute left-[23px] top-3 h-[calc(100%-24px)] w-0.5 overflow-hidden bg-slate-200 md:hidden">
            <motion.div
              className="w-full bg-emerald-500"
              initial={{ height: '0%' }}
              animate={isInView ? { height: '100%' } : { height: '0%' }}
              transition={{ duration: 1.2, ease: 'easeInOut' }}
            />
          </div>

          <div className="absolute left-6 right-6 top-8 hidden h-0.5 overflow-hidden bg-slate-200 md:block">
            <motion.div
              className="h-full bg-emerald-500"
              initial={{ width: '0%' }}
              animate={isInView ? { width: '100%' } : { width: '0%' }}
              transition={{ duration: 1.2, ease: 'easeInOut' }}
            />
          </div>

          <div className="grid gap-8 md:grid-cols-5 md:gap-4">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.5, delay: i * 0.12 }}
                  className="relative flex gap-4 md:flex-col md:items-center md:text-center"
                >
                  <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-emerald-500 bg-white text-emerald-600 shadow-sm dark:bg-slate-800 dark:text-emerald-400">
                    <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                      {i + 1}
                    </span>
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 className={`text-sm font-bold md:text-base ${text.primary}`}>{step.title}</h3>
                    <p className={`mt-1 text-xs leading-relaxed md:text-sm ${text.secondary}`}>{step.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
