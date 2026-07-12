import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

export default function CountUpStat({ value, suffix = '', label, delay = 0, textValue }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const [display, setDisplay] = useState(0);
  const numValue = typeof value === 'number' ? value : parseFloat(value) || 0;

  useEffect(() => {
    if (!isInView || textValue) return;

    const startTime = performance.now();
    const duration = 900;

    const animate = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * numValue));
      if (progress < 1) requestAnimationFrame(animate);
    };

    const timer = setTimeout(() => requestAnimationFrame(animate), delay);
    return () => clearTimeout(timer);
  }, [isInView, numValue, delay, textValue]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: delay / 1000, duration: 0.5 }}
      className="text-center"
    >
      <p className="text-4xl font-bold text-white md:text-5xl">
        {textValue || (
          <>
            {display}
            {suffix && <span className="text-2xl font-semibold text-emerald-300 md:text-3xl">{suffix}</span>}
          </>
        )}
      </p>
      <p className="mt-2 text-sm font-medium text-slate-300 md:text-base">{label}</p>
    </motion.div>
  );
}
