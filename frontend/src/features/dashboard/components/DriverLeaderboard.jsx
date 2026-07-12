import { motion } from 'framer-motion';
import { Trophy, Medal } from 'lucide-react';
import Card from '../../../components/ui/Card.jsx';
import { getInitials } from '../../../utils/format.js';
import { text } from '../../../utils/theme.js';

const RANK_STYLES = [
  { icon: Trophy, color: 'text-amber-500' },
  { icon: Medal, color: 'text-slate-400' },
  { icon: Medal, color: 'text-amber-700' },
];

export default function DriverLeaderboard({ drivers, loading }) {
  if (loading) {
    return (
      <Card className="p-5">
        <h3 className={`mb-4 text-sm font-semibold ${text.primary}`}>Driver Leaderboard</h3>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-200/80 dark:bg-slate-700/80" />
          ))}
        </div>
      </Card>
    );
  }

  if (!drivers?.length) return null;

  return (
    <Card className="p-5">
      <h3 className={`mb-4 text-sm font-semibold ${text.primary}`}>Driver Leaderboard</h3>
      <ul className="space-y-2">
        {drivers.map((driver, i) => {
          const rankStyle = RANK_STYLES[i];
          const RankIcon = rankStyle?.icon;
          return (
            <motion.li
              key={driver.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-3 rounded-lg border border-slate-100 px-3 py-2.5 dark:border-slate-700"
            >
              <span className={`w-6 text-center text-sm font-bold ${text.muted}`}>{i + 1}</span>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                {getInitials(driver.name)}
              </div>
              <div className="min-w-0 flex-1">
                <p className={`truncate text-sm font-medium ${text.primary}`}>{driver.name}</p>
                <p className={`text-xs ${text.muted}`}>{driver.completedTrips} trips completed</p>
              </div>
              <div className="flex items-center gap-2">
                {RankIcon && i < 3 && <RankIcon size={18} className={rankStyle.color} />}
                <span className={`text-sm font-semibold tabular-nums ${text.primary}`}>{driver.score}</span>
              </div>
            </motion.li>
          );
        })}
      </ul>
    </Card>
  );
}
