import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Card from './Card.jsx';
import Sparkline from '../charts/ChartHelpers.jsx';
import { text, bg } from '../../utils/theme.js';

export default function StatCard({
  title, value, icon: Icon, suffix = '', accent = 'text-emerald-600 dark:text-emerald-400',
  delay = 0, sparklineData, sparklineColor,
}) {
  const [display, setDisplay] = useState(0);
  const numValue = typeof value === 'number' ? value : parseFloat(value) || 0;

  useEffect(() => {
    const duration = 800;
    const startTime = performance.now();

    const animate = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * numValue * 100) / 100);
      if (progress < 1) requestAnimationFrame(animate);
    };

    const timer = setTimeout(() => requestAnimationFrame(animate), delay);
    return () => clearTimeout(timer);
  }, [numValue, delay]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay / 1000, duration: 0.4 }}
    >
      <Card className="relative overflow-hidden">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className={`text-sm font-medium ${text.muted}`}>{title}</p>
            <p className={`mt-2 text-3xl font-bold ${text.primary}`}>
              {typeof value === 'number' && suffix === '%' ? display.toFixed(1) : display}
              {suffix && <span className={`text-lg font-semibold ${text.subtle}`}>{suffix}</span>}
            </p>
            {sparklineData?.length > 0 && (
              <Sparkline data={sparklineData} color={sparklineColor} />
            )}
          </div>
          {Icon && (
            <div className={`shrink-0 rounded-xl p-3 ${bg.muted} ${accent}`}>
              <Icon size={22} />
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
