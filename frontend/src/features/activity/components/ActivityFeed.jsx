import { motion } from 'framer-motion';
import { History } from 'lucide-react';
import { formatRelativeTime } from '../../../utils/format.js';
import { text } from '../../../utils/theme.js';

const ACTION_VERBS = {
  CREATE: 'created',
  UPDATE: 'updated',
  DELETE: 'deleted',
  DISPATCH: 'dispatched',
  COMPLETE: 'completed',
  CANCEL: 'cancelled',
  CLOSE: 'closed',
};

function describeEntity(log) {
  const { entityType, details } = log;
  if (!details || typeof details !== 'object') return entityType;

  if (entityType === 'Trip' && details.source && details.destination) {
    return `${entityType}: ${details.source} → ${details.destination}`;
  }
  if (entityType === 'Vehicle' && (details.name || details.registrationNumber)) {
    return `${entityType}: ${details.name || details.registrationNumber}`;
  }
  if (entityType === 'Driver' && details.name) {
    return `${entityType}: ${details.name}`;
  }
  if (entityType === 'MaintenanceLog' && details.type) {
    return `${entityType}: ${details.type}`;
  }
  return entityType;
}

export default function ActivityFeed({ logs }) {
  return (
    <ul className="divide-y divide-slate-200 dark:divide-slate-700">
      {logs.map((log, i) => (
        <motion.li
          key={log.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.04 }}
          className="flex items-start gap-4 py-4"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
            {(log.user?.name || '?').slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className={`text-sm ${text.primary}`}>
              <span className="font-medium">{log.user?.name || 'Unknown user'}</span>
              {' '}
              <span className={text.secondary}>{ACTION_VERBS[log.action] || log.action.toLowerCase()}</span>
              {' '}
              <span className={text.muted}>{describeEntity(log)}</span>
            </p>
            <p className={`mt-0.5 text-xs ${text.muted}`}>{formatRelativeTime(log.createdAt)}</p>
          </div>
          <History size={16} className={`mt-1 shrink-0 ${text.muted}`} />
        </motion.li>
      ))}
    </ul>
  );
}
