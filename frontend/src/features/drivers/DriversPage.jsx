import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Users, List, CalendarDays } from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Card from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import { SkeletonTable } from '../../components/ui/Skeleton.jsx';
import ConfirmModal from '../../components/ui/ConfirmModal.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import DriverTable from './components/DriverTable.jsx';
import ComplianceAlertsWidget from './components/ComplianceAlertsWidget.jsx';
import ComplianceCalendar from './components/ComplianceCalendar.jsx';
import DriverFormModal, { DriverStatusModal } from './components/DriverFormModal.jsx';
import { useDrivers } from './hooks/useDrivers.js';
import { DRIVER_STATUS } from '../../utils/constants.js';
import { useCan, useIsViewOnly } from '../../utils/permissions.js';
import { getErrorMessage } from '../../api/client.js';
import toast from 'react-hot-toast';

export default function DriversPage() {
  const [searchParams] = useSearchParams();
  const highlightId = searchParams.get('highlight');
  const [view, setView] = useState('list');

  const canCreate = useCan('drivers', 'create');
  const canEdit = useCan('drivers', 'edit');
  const canDelete = useCan('drivers', 'delete');
  const canEditStatus = useCan('drivers', 'edit-status');
  const viewOnly = useIsViewOnly('drivers');

  const {
    drivers, loading, refetching, filters, setFilters, sortBy, sortOrder, toggleSort,
    addDriver, editDriver, changeStatus, removeDriver,
  } = useDrivers();

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (data) => {
    setSaving(true);
    try {
      if (editTarget) await editDriver(editTarget.id, data);
      else await addDriver(data);
    } catch (err) {
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (data) => {
    setSaving(true);
    try {
      await changeStatus(statusTarget.id, { ...data, safetyScore: Number(data.safetyScore) });
      setStatusTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="Driver Management" subtitle="Track licenses, safety scores, and availability" viewOnly={viewOnly} actionLabel={canCreate ? 'Add Driver' : undefined} onAction={canCreate ? () => { setEditTarget(null); setFormOpen(true); } : undefined} />

      <ComplianceAlertsWidget driversFallback={drivers} />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-3">
          <Input placeholder="Search name or license..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} className="w-56" />
          <Select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="w-40">
            <option value="">All Statuses</option>
            {Object.values(DRIVER_STATUS).map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </Select>
        </div>
        <div className="flex gap-1 rounded-lg border border-slate-200 p-1 dark:border-slate-700">
          <Button variant={view === 'list' ? 'primary' : 'ghost'} size="sm" onClick={() => setView('list')} className="gap-1"><List size={14} /> List</Button>
          <Button variant={view === 'calendar' ? 'primary' : 'ghost'} size="sm" onClick={() => setView('calendar')} className="gap-1"><CalendarDays size={14} /> Compliance Calendar</Button>
        </div>
      </div>

      {loading ? <SkeletonTable /> : drivers.length === 0 ? (
        <EmptyState icon={Users} title="No drivers found" message="Add drivers to manage your fleet." actionLabel={canCreate ? 'Add Driver' : undefined} onAction={canCreate ? () => setFormOpen(true) : undefined} />
      ) : view === 'calendar' ? (
        <Card padding={false} className="!p-4">
          <ComplianceCalendar drivers={drivers} />
        </Card>
      ) : (
        <DriverTable
          drivers={drivers}
          highlightId={highlightId}
          canEdit={canEdit}
          canDelete={canDelete}
          canEditStatus={canEditStatus}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={toggleSort}
          refetching={refetching}
          onEdit={(d) => { setEditTarget(d); setFormOpen(true); }}
          onStatusChange={setStatusTarget}
          onDelete={setDeleteTarget}
        />
      )}

      <DriverFormModal open={formOpen} onClose={() => { setFormOpen(false); setEditTarget(null); }} onSubmit={handleSubmit} driver={editTarget} loading={saving} />
      <DriverStatusModal open={!!statusTarget} onClose={() => setStatusTarget(null)} onSubmit={handleStatus} driver={statusTarget} loading={saving} />
      <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Driver" message={`Delete ${deleteTarget?.name}?`} confirmLabel="Delete" variant="danger" onConfirm={async () => { await removeDriver(deleteTarget.id); setDeleteTarget(null); }} />
    </div>
  );
}
