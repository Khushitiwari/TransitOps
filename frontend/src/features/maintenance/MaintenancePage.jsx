import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Wrench, LayoutGrid, CalendarDays } from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Table from '../../components/ui/Table.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import Button from '../../components/ui/Button.jsx';
import ConfirmModal from '../../components/ui/ConfirmModal.jsx';
import Card from '../../components/ui/Card.jsx';
import { SkeletonTable } from '../../components/ui/Skeleton.jsx';
import MaintenanceFormModal from './components/MaintenanceFormModal.jsx';
import MaintenanceDetailModal from './components/MaintenanceDetailModal.jsx';
import MaintenanceCalendar from './components/MaintenanceCalendar.jsx';
import { useMaintenance } from './hooks/useMaintenance.js';
import { useCan, useIsViewOnly } from '../../utils/permissions.js';
import { formatCurrency, formatDate } from '../../utils/format.js';
import { getErrorMessage } from '../../api/client.js';
import toast from 'react-hot-toast';

const columns = [
  { key: 'vehicle', label: 'Vehicle' },
  { key: 'type', label: 'Type' },
  { key: 'cost', label: 'Cost' },
  { key: 'status', label: 'Status' },
  { key: 'start', label: 'Start' },
  { key: 'end', label: 'End' },
  { key: 'actions', label: 'Actions' },
];

export default function MaintenancePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const prefillVehicleId = searchParams.get('vehicleId');
  const [view, setView] = useState('list');

  const canCreate = useCan('maintenance', 'create');
  const canEdit = useCan('maintenance', 'edit');
  const viewOnly = useIsViewOnly('maintenance');
  const { logs, vehicles, loading, createLog, closeLog } = useMaintenance();
  const [formOpen, setFormOpen] = useState(false);
  const [closeTarget, setCloseTarget] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [initialVehicleId, setInitialVehicleId] = useState('');

  useEffect(() => {
    if (prefillVehicleId && canCreate) {
      setInitialVehicleId(prefillVehicleId);
      setFormOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [prefillVehicleId, canCreate, setSearchParams]);

  const handleCreate = async (data) => {
    setSaving(true);
    try {
      await createLog({ ...data, cost: Number(data.cost) });
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const closeForm = () => {
    setFormOpen(false);
    setInitialVehicleId('');
  };

  const openDueVehicle = (vehicle) => {
    setInitialVehicleId(vehicle.id);
    setFormOpen(true);
  };

  return (
    <div>
      <PageHeader title="Maintenance" subtitle="Track vehicle service records" viewOnly={viewOnly} actionLabel={canCreate ? 'New Record' : undefined} onAction={canCreate ? () => setFormOpen(true) : undefined} />

      <div className="mb-4 flex justify-end">
        <div className="flex gap-1 rounded-lg border border-slate-200 p-1 dark:border-slate-700">
          <Button variant={view === 'list' ? 'primary' : 'ghost'} size="sm" onClick={() => setView('list')} className="gap-1"><LayoutGrid size={14} /> List</Button>
          <Button variant={view === 'calendar' ? 'primary' : 'ghost'} size="sm" onClick={() => setView('calendar')} className="gap-1"><CalendarDays size={14} /> Calendar</Button>
        </div>
      </div>

      {loading ? <SkeletonTable /> : logs.length === 0 && view === 'list' ? (
        <EmptyState icon={Wrench} title="No maintenance records" message="Create a record when a vehicle needs service." actionLabel={canCreate ? 'New Record' : undefined} onAction={canCreate ? () => setFormOpen(true) : undefined} />
      ) : view === 'calendar' ? (
        <Card padding={false} className="!p-4">
          <MaintenanceCalendar
            logs={logs}
            vehicles={vehicles}
            onSelectLog={setDetailTarget}
            onSelectDueVehicle={openDueVehicle}
          />
        </Card>
      ) : (
        <Table columns={columns}>
          {logs.map((log) => (
            <tr key={log.id} className="cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/50" onClick={() => setDetailTarget(log)}>
              <td className="px-4 py-3 font-medium">{log.vehicle?.name || log.vehicle?.registrationNumber}</td>
              <td className="px-4 py-3">{log.type}</td>
              <td className="px-4 py-3">{formatCurrency(log.cost)}</td>
              <td className="px-4 py-3"><StatusBadge status={log.status} /></td>
              <td className="px-4 py-3">{formatDate(log.startDate)}</td>
              <td className="px-4 py-3">{formatDate(log.endDate)}</td>
              <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                {canEdit && log.status === 'ACTIVE' && (
                  <Button size="sm" onClick={() => setCloseTarget(log)}>Close Record</Button>
                )}
              </td>
            </tr>
          ))}
        </Table>
      )}

      <MaintenanceFormModal open={formOpen} onClose={closeForm} onSubmit={handleCreate} vehicles={vehicles} loading={saving} initialVehicleId={initialVehicleId} />
      <MaintenanceDetailModal
        open={!!detailTarget}
        onClose={() => setDetailTarget(null)}
        log={detailTarget}
        canClose={canEdit}
        loading={saving}
        onCloseRecord={(log) => { setDetailTarget(null); setCloseTarget(log); }}
      />
      <ConfirmModal
        open={!!closeTarget}
        onClose={() => setCloseTarget(null)}
        title="Close Maintenance"
        message="This will restore the vehicle to Available (unless retired)."
        confirmLabel="Close Record"
        loading={saving}
        onConfirm={async () => {
          setSaving(true);
          try {
            await closeLog(closeTarget.id);
            setCloseTarget(null);
          } catch (err) {
            toast.error(getErrorMessage(err));
          } finally {
            setSaving(false);
          }
        }}
      />
    </div>
  );
}
