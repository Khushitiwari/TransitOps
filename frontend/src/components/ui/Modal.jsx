import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { bg, border, text, bg as bgTokens } from '../../utils/theme.js';

export default function Modal({ open, onClose, title, children, size = 'md' }) {
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`absolute inset-0 ${bgTokens.overlay} backdrop-blur-sm`}
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`relative w-full ${sizes[size]} max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl dark:shadow-black/40 ${bg.surface}`}
          >
            <div className={`sticky top-0 z-10 flex items-center justify-between border-b px-6 py-4 ${border.muted} ${bg.surface}`}>
              <h2 className={`text-lg font-semibold ${text.primary}`}>{title}</h2>
              <button
                type="button"
                onClick={onClose}
                className={`rounded-lg p-1.5 ${text.subtle} hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200`}
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
