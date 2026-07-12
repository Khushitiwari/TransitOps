import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Button from '../../../components/ui/Button.jsx';
import { ROUTES } from '../../../utils/constants.js';
import DashboardPreview from './DashboardPreview.jsx';

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-28 pb-20 md:pt-36 md:pb-28">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 right-0 h-[500px] w-[500px] rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-[400px] w-[400px] rounded-full bg-blue-400/10 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.35] dark:opacity-[0.15]"
          style={{
            backgroundImage: 'radial-gradient(circle, #94a3b8 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2 lg:gap-16">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
              Smart Transport Operations Platform
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-slate-900 dark:text-slate-100 md:text-5xl lg:text-[3.25rem]">
              Run your entire fleet — vehicles, drivers, trips, and costs — in one platform.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-400">
              Spreadsheets and paper logbooks create scheduling conflicts, missed maintenance windows,
              and zero real-time visibility. TransitOps replaces the chaos with a single source of truth
              for every vehicle, driver, and dollar in your operation.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to={ROUTES.LOGIN}>
                <Button size="lg" className="gap-2">
                  Get Started
                  <ArrowRight size={16} />
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button variant="secondary" size="lg">See how it works</Button>
              </a>
            </div>
          </motion.div>
        </div>

        <DashboardPreview />
      </div>
    </section>
  );
}
