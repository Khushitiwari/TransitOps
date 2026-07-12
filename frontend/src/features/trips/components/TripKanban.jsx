import { AnimatePresence } from 'framer-motion';
import TripCard from './TripCard.jsx';
import { TRIP_STATUS, STATUS_LABELS } from '../../../utils/constants.js';
import { text, bg } from '../../../utils/theme.js';

const columns = [
  TRIP_STATUS.DRAFT,
  TRIP_STATUS.DISPATCHED,
  TRIP_STATUS.COMPLETED,
  TRIP_STATUS.CANCELLED,
];

export default function TripKanban({ trips, onDispatch, onComplete, onCancel, canDispatch, canComplete, canCancel, highlightId }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {columns.map((status) => {
        const columnTrips = trips.filter((t) => t.status === status);
        return (
          <div key={status} className={`rounded-xl p-3 ${bg.muted}`}>
            <div className="mb-3 flex items-center justify-between px-1">
              <h3 className={`text-sm font-semibold ${text.secondary}`}>{STATUS_LABELS[status]}</h3>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${bg.surface} ${text.muted}`}>{columnTrips.length}</span>
            </div>
            <div className="space-y-3 min-h-[120px]">
              <AnimatePresence mode="popLayout">
                {columnTrips.map((trip) => (
                  <TripCard
                    key={trip.id}
                    trip={trip}
                    canDispatch={canDispatch}
                    canComplete={canComplete}
                    canCancel={canCancel}
                    highlight={trip.id === highlightId}
                    onDispatch={onDispatch}
                    onComplete={onComplete}
                    onCancel={onCancel}
                  />
                ))}
              </AnimatePresence>
              {columnTrips.length === 0 && (
                <p className={`py-8 text-center text-xs ${text.subtle}`}>No trips</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
