import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Button from '../../../components/ui/Button.jsx';
import { ROUTES } from '../../../utils/constants.js';

export default function FinalCtaBanner() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-700 px-8 py-16 text-center shadow-xl shadow-emerald-600/20 md:px-16"
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-emerald-400/20 blur-2xl" />

          <h2 className="relative text-3xl font-bold text-white md:text-4xl">
            Ready to modernize your fleet operations?
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-emerald-100">
            Sign in with a demo account and explore the full platform — vehicles, trips,
            maintenance, costs, and reports, all connected.
          </p>
          <div className="relative mt-8">
            <Link to={ROUTES.LOGIN}>
              <Button size="lg" variant="secondary" className="gap-2 bg-white text-emerald-700 hover:bg-emerald-50">
                Get Started
                <ArrowRight size={16} />
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
