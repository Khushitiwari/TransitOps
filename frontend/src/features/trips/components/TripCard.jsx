import { motion } from 'framer-motion';
import { MapPin, Package, Truck, User } from 'lucide-react';
import Card from '../../../components/ui/Card.jsx';
import StatusBadge from '../../../components/ui/StatusBadge.jsx';
import Button from '../../../components/ui/Button.jsx';
import { formatNumber } from '../../../utils/format.js';
import { text, border } from '../../../utils/theme.js';

export default function TripCard({ trip, onDispatch, onComplete, onCancel, canDispatch, canComplete, canCancel, highlight }) {
  const actions = [];

  if (canDispatch && trip.status === 'DRAFT') {
    actions.push({ label: 'Dispatch', action: () => onDispatch(trip), variant: 'primary' });
    if (canCancel) actions.push({ label: 'Cancel', action: () => onCancel(trip), variant: 'ghost' });
  }
  if (canComplete && trip.status === 'DISPATCHED') {
    actions.push({ label: 'Complete', action: () => onComplete(trip), variant: 'primary' });
    if (canCancel) actions.push({ label: 'Cancel', action: () => onCancel(trip), variant: 'ghost' });
  }

  return (
    <motion.div layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
      <Card className={`!p-4 ${highlight ? 'ring-2 ring-emerald-400 ring-offset-2' : ''}`}>
        <div className="mb-3 flex items-start justify-between">
          <div>
            <div className={`flex items-center gap-1.5 text-sm font-semibold ${text.primary}`}>
              <MapPin size={14} className="text-emerald-500" />
              {trip.source} → {trip.destination}
            </div>
            <p className={`mt-1 text-xs ${text.muted}`}>{formatNumber(trip.plannedDistance)} km planned</p>
          </div>
          <StatusBadge status={trip.status} />
        </div>

        <div className={`space-y-1.5 text-xs ${text.secondary}`}>
          <div className="flex items-center gap-2"><Truck size={12} /> {trip.vehicle?.name || trip.vehicle?.registrationNumber}</div>
          <div className="flex items-center gap-2"><User size={12} /> {trip.driver?.name}</div>
          <div className="flex items-center gap-2"><Package size={12} /> {formatNumber(trip.cargoWeight)} kg</div>
        </div>

        {actions.length > 0 && (
          <div className={`mt-3 flex gap-2 border-t pt-3 ${border.muted}`}>
            {actions.map((a) => (
              <Button key={a.label} variant={a.variant} size="sm" onClick={a.action}>{a.label}</Button>
            ))}
          </div>
        )}
      </Card>
    </motion.div>
  );
}
