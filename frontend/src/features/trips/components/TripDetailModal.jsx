import { useEffect, useState } from 'react';
import Modal from '../../../components/ui/Modal.jsx';
import StatusBadge from '../../../components/ui/StatusBadge.jsx';
import Button from '../../../components/ui/Button.jsx';
import TripMap from './TripMap.jsx';
import { getTrip } from '../../../api/trips.js';
import { getErrorMessage } from '../../../api/client.js';
import { formatDate, formatNumber } from '../../../utils/format.js';
import { text } from '../../../utils/theme.js';
import toast from 'react-hot-toast';

export default function TripDetailModal({
  open,
  onClose,
  tripId,
  tripPreview,
  onDispatch,
  onComplete,
  onCancel,
  canDispatch,
  canComplete,
  canCancel,
  canEdit,
  onEdit,
}) {
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !tripId) {
      setTrip(null);
      return;
    }
    setLoading(true);
    getTrip(tripId)
      .then(setTrip)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [open, tripId]);

  const data = trip || tripPreview;

  return (
    <Modal open={open} onClose={onClose} title="Trip Details" size="lg">
      {loading && !data ? (
        <p className={`py-8 text-center text-sm ${text.muted}`}>Loading trip…</p>
      ) : !data ? (
        <p className={`py-8 text-center text-sm ${text.muted}`}>Trip not found</p>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className={`text-lg font-semibold ${text.primary}`}>{data.source} → {data.destination}</p>
              <p className={`mt-1 text-sm ${text.muted}`}>{formatNumber(data.plannedDistance)} km planned</p>
            </div>
            <StatusBadge status={data.status} />
          </div>

          <TripMap
            source={data.source}
            destination={data.destination}
            sourceLat={data.sourceLat}
            sourceLng={data.sourceLng}
            destinationLat={data.destinationLat}
            destinationLng={data.destinationLng}
            height={300}
          />

          <div className={`grid gap-2 text-sm sm:grid-cols-2 ${text.secondary}`}>
            <p><span className={text.muted}>Vehicle:</span> {data.vehicle?.registrationNumber || data.vehicle?.name || '—'}</p>
            <p><span className={text.muted}>Driver:</span> {data.driver?.name || '—'}</p>
            <p><span className={text.muted}>Cargo:</span> {formatNumber(data.cargoWeight)} kg</p>
            <p><span className={text.muted}>Created:</span> {formatDate(data.createdAt)}</p>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4 dark:border-slate-700">
            {canEdit && data.status === 'DRAFT' && (
              <Button size="sm" variant="secondary" onClick={() => { onClose(); onEdit?.(data); }}>Edit</Button>
            )}
            {canDispatch && data.status === 'DRAFT' && (
              <Button size="sm" onClick={() => { onClose(); onDispatch?.(data); }}>Dispatch</Button>
            )}
            {canComplete && data.status === 'DISPATCHED' && (
              <Button size="sm" onClick={() => { onClose(); onComplete?.(data); }}>Complete</Button>
            )}
            {canCancel && (data.status === 'DRAFT' || data.status === 'DISPATCHED') && (
              <Button size="sm" variant="ghost" onClick={() => { onClose(); onCancel?.(data); }}>Cancel</Button>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
