import { useState } from 'react';
import { Route, LayoutGrid, List } from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ConfirmModal from '../../components/ui/ConfirmModal.jsx';
import Button from '../../components/ui/Button.jsx';
import { SkeletonCards } from '../../components/ui/Skeleton.jsx';
import TripKanban, { ALLOWED_MOVES } from './components/TripKanban.jsx';
import TripTable from './components/TripTable.jsx';
import TripFilters from './components/TripFilters.jsx';
import NewTripModal from './components/NewTripModal.jsx';
import CompleteTripModal from './components/CompleteTripModal.jsx';
import TripDetailModal from './components/TripDetailModal.jsx';
import { useTrips } from './hooks/useTrips.js';
import { useCan, useIsViewOnly } from '../../utils/permissions.js';
import { getErrorMessage } from '../../api/client.js';
import toast from 'react-hot-toast';

export default function TripsPage() {
  const canCreate = useCan('trips', 'create');
  const canEdit = useCan('trips', 'edit');
  const canDispatch = useCan('trips', 'dispatch');
  const canComplete = useCan('trips', 'complete');
  const canCancel = useCan('trips', 'cancel');
  const viewOnly = useIsViewOnly('trips');

  const {
    trips, loading, refetching, filters, setFilters, sortBy, sortOrder, toggleSort,
    availableVehicles, availableDrivers, fetchAvailable, addTrip, editTrip, dispatch, complete, cancel, setTrips,
  } = useTrips();

  const [view, setView] = useState('board');
  const [newOpen, setNewOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [completeTarget, setCompleteTarget] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [highlightId, setHighlightId] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleCreate = async (data) => {
    setSaving(true);
    try {
      const trip = await addTrip({ ...data, cargoWeight: Number(data.cargoWeight), plannedDistance: Number(data.plannedDistance) });
      setHighlightId(trip.id);
      setTimeout(() => setHighlightId(null), 2000);
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (data) => {
    setSaving(true);
    try {
      await editTrip(editTarget.id, { ...data, cargoWeight: Number(data.cargoWeight), plannedDistance: Number(data.plannedDistance) });
      setEditTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (trip) => {
    setEditTarget(trip);
    fetchAvailable();
  };

  const editVehicles = [...availableVehicles];
  const editDrivers = [...availableDrivers];
  if (editTarget?.vehicle && !editVehicles.some((v) => v.id === editTarget.vehicle.id)) {
    editVehicles.unshift(editTarget.vehicle);
  }
  if (editTarget?.driver && !editDrivers.some((d) => d.id === editTarget.driver.id)) {
    editDrivers.unshift(editTarget.driver);
  }

  const handleDispatch = (trip) => setConfirmAction({ type: 'dispatch', trip, title: 'Dispatch Trip', message: `Dispatch trip from ${trip.source} to ${trip.destination}? Vehicle and driver will be marked On Trip.` });
  const handleCancel = (trip) => setConfirmAction({ type: 'cancel', trip, title: 'Cancel Trip', message: 'Cancel this trip? Resources will be restored if dispatched.', variant: 'danger', confirmLabel: 'Cancel Trip' });

  const executeConfirm = async () => {
    setSaving(true);
    try {
      if (confirmAction.type === 'dispatch') {
        await dispatch(confirmAction.trip.id);
        setHighlightId(confirmAction.trip.id);
        setTimeout(() => setHighlightId(null), 2000);
      } else {
        await cancel(confirmAction.trip.id);
      }
      setConfirmAction(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = async (data) => {
    setSaving(true);
    try {
      await complete(completeTarget.id, { finalOdometer: Number(data.finalOdometer), fuelConsumed: Number(data.fuelConsumed) });
      setCompleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const handleDragEnd = async (result) => {
    const { draggableId, destination, source } = result;
    if (!destination || destination.droppableId === source.droppableId) return;

    const trip = trips.find((t) => t.id === draggableId);
    if (!trip) return;

    const from = source.droppableId;
    const to = destination.droppableId;

    if (!ALLOWED_MOVES[from]?.includes(to)) {
      toast.error(`Cannot move trip from ${from.replace('_', ' ').toLowerCase()} to ${to.replace('_', ' ').toLowerCase()}`);
      return;
    }

    if (to === 'COMPLETED') {
      if (!canComplete) {
        toast.error('You do not have permission to complete trips');
        return;
      }
      setCompleteTarget(trip);
      return;
    }

    if (to === 'DISPATCHED' && !canDispatch) {
      toast.error('You do not have permission to dispatch trips');
      return;
    }
    if (to === 'CANCELLED' && !canCancel) {
      toast.error('You do not have permission to cancel trips');
      return;
    }

    const snapshot = [...trips];
    setTrips(trips.map((t) => (t.id === trip.id ? { ...t, status: to } : t)));

    try {
      if (to === 'DISPATCHED') await dispatch(trip.id);
      else if (to === 'CANCELLED') await cancel(trip.id);
    } catch (err) {
      setTrips(snapshot);
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader title="Trip Management" subtitle="Create, dispatch, and track trips" viewOnly={viewOnly} actionLabel={canCreate ? 'New Trip' : undefined} onAction={canCreate ? () => setNewOpen(true) : undefined} />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <TripFilters filters={filters} onChange={setFilters} />
        <div className="flex gap-1 rounded-lg border border-slate-200 p-1 dark:border-slate-700">
          <Button variant={view === 'board' ? 'primary' : 'ghost'} size="sm" onClick={() => setView('board')} className="gap-1"><LayoutGrid size={14} /> Board</Button>
          <Button variant={view === 'list' ? 'primary' : 'ghost'} size="sm" onClick={() => setView('list')} className="gap-1"><List size={14} /> List</Button>
        </div>
      </div>

      {loading ? (
        <SkeletonCards count={4} />
      ) : trips.length === 0 ? (
        <EmptyState icon={Route} title="No trips yet" message="Create your first trip to get started." actionLabel={canCreate ? 'New Trip' : undefined} onAction={canCreate ? () => setNewOpen(true) : undefined} />
      ) : view === 'board' ? (
        <div className={`relative ${refetching ? 'opacity-60' : ''}`}>
          {refetching && (
            <div className="mb-2 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
              <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
              Updating…
            </div>
          )}
          <TripKanban
          trips={trips}
          onDragEnd={handleDragEnd}
          canDispatch={canDispatch}
          canComplete={canComplete}
          canCancel={canCancel}
          canEdit={canEdit}
          highlightId={highlightId}
          onDispatch={handleDispatch}
          onComplete={setCompleteTarget}
          onCancel={handleCancel}
          onViewDetail={setDetailTarget}
          onEdit={openEdit}
        />
        </div>
      ) : (
        <TripTable trips={trips} sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} refetching={refetching} onViewDetail={setDetailTarget} />
      )}

      <TripDetailModal
        open={!!detailTarget}
        onClose={() => setDetailTarget(null)}
        tripId={detailTarget?.id}
        tripPreview={detailTarget}
        onDispatch={handleDispatch}
        onComplete={setCompleteTarget}
        onCancel={handleCancel}
        canDispatch={canDispatch}
        canComplete={canComplete}
        canCancel={canCancel}
        canEdit={canEdit}
        onEdit={(trip) => { setDetailTarget(null); openEdit(trip); }}
      />

      <NewTripModal open={newOpen} onClose={() => setNewOpen(false)} onOpen={fetchAvailable} onSubmit={handleCreate} vehicles={availableVehicles} drivers={availableDrivers} loading={saving} />
      <NewTripModal open={!!editTarget} onClose={() => setEditTarget(null)} onOpen={fetchAvailable} onSubmit={handleEdit} trip={editTarget} vehicles={editVehicles} drivers={editDrivers} loading={saving} />
      <CompleteTripModal open={!!completeTarget} onClose={() => setCompleteTarget(null)} onSubmit={handleComplete} trip={completeTarget} loading={saving} />
      <ConfirmModal open={!!confirmAction} onClose={() => setConfirmAction(null)} title={confirmAction?.title} message={confirmAction?.message} confirmLabel={confirmAction?.confirmLabel || 'Confirm'} variant={confirmAction?.variant || 'primary'} loading={saving} onConfirm={executeConfirm} />
    </div>
  );
}
