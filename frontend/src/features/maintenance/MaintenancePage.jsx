import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Wrench, Pencil, Trash2, LayoutGrid, CalendarDays } from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Table from '../../components/ui/Table.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import Button from '../../components/ui/Button.jsx';
import ConfirmModal from '../../components/ui/ConfirmModal.jsx';
import { SkeletonTable } from '../../components/ui/Skeleton.jsx';
import MaintenanceFormModal from './components/MaintenanceFormModal.jsx';
import MaintenanceCalendar from './components/MaintenanceCalendar.jsx';
import MaintenanceDetailModal from './components/MaintenanceDetailModal.jsx';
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

  const canCreate = useCan('maintenance', 'create');
  const canEdit = useCan('maintenance', 'edit');
  const canDelete = useCan('maintenance', 'delete');
  const viewOnly = useIsViewOnly('maintenance');

  const { logs, vehicles, loading, createLog, updateLog, closeLog, removeLog } = useMaintenance();
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [closeTarget, setCloseTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);
  const [view, setView] = useState('list');
  const [saving, setSaving] = useState(false);
  const [initialVehicleId, setInitialVehicleId] = useState('');

  useEffect(() => {
    if (prefillVehicleId && canCreate) {
      setInitialVehicleId(prefillVehicleId);
      setEditTarget(null);
      setFormOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [prefillVehicleId, canCreate, setSearchParams]);

  const openCreate = () => {
    setEditTarget(null);
    setInitialVehicleId('');
    setFormOpen(true);
  };

  const openEdit = (log) => {
    setEditTarget(log);
    setInitialVehicleId('');
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditTarget(null);
    setInitialVehicleId('');
  };

  const handleSubmit = async (data) => {
    setSaving(true);
    try {
      if (editTarget) {
        await updateLog(editTarget.id, { ...data, cost: Number(data.cost) });
      } else {
        await createLog({ ...data, cost: Number(data.cost) });
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Maintenance"
        subtitle="Track vehicle service records"
        viewOnly={viewOnly}
        actionLabel={canCreate ? 'New Record' : undefined}
        onAction={canCreate ? openCreate : undefined}
      />

      <div className="mb-4 flex justify-end gap-1 rounded-lg border border-slate-200 p-1 dark:border-slate-700 w-fit ml-auto">
        <Button variant={view === 'list' ? 'primary' : 'ghost'} size="sm" onClick={() => setView('list')} className="gap-1">
          <LayoutGrid size={14} /> List
        </Button>
        <Button variant={view === 'calendar' ? 'primary' : 'ghost'} size="sm" onClick={() => setView('calendar')} className="gap-1">
          <CalendarDays size={14} /> Calendar
        </Button>
      </div>

      {loading ? <SkeletonTable /> : logs.length === 0 && view === 'list' ? (
        <EmptyState
          icon={Wrench}
          title="No maintenance records"
          message="Create a record when a vehicle needs service."
          actionLabel={canCreate ? 'New Record' : undefined}
          onAction={canCreate ? openCreate : undefined}
        />
      ) : view === 'calendar' ? (
        <MaintenanceCalendar
          logs={logs}
          vehicles={vehicles}
          onSelectLog={setDetailTarget}
          onSelectDueVehicle={(vehicle) => {
            if (canCreate) {
              setInitialVehicleId(vehicle.id);
              setEditTarget(null);
              setFormOpen(true);
            }
          }}
        />
      ) : (
        <Table columns={columns}>
          {logs.map((log) => (
            <tr key={log.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
              <td className="px-4 py-3 font-medium">{log.vehicle?.name || log.vehicle?.registrationNumber}</td>
              <td className="px-4 py-3">{log.type}</td>
              <td className="px-4 py-3">{formatCurrency(log.cost)}</td>
              <td className="px-4 py-3"><StatusBadge status={log.status} /></td>
              <td className="px-4 py-3">{formatDate(log.startDate)}</td>
              <td className="px-4 py-3">{formatDate(log.endDate)}</td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-1">
                  {canEdit && log.status === 'ACTIVE' && (
                    <>
                      <Button variant="ghost" size="sm" onClick={() => openEdit(log)} title="Edit record">
                        <Pencil size={16} />
                      </Button>
                      <Button size="sm" onClick={() => setCloseTarget(log)}>Close Record</Button>
                    </>
                  )}
                  {canDelete && (
                    <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(log)} title="Delete record">
                      <Trash2 size={16} className="text-red-500" />
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <MaintenanceFormModal
        open={formOpen}
        onClose={closeForm}
        onSubmit={handleSubmit}
        vehicles={vehicles}
        loading={saving}
        initialVehicleId={initialVehicleId}
        record={editTarget}
      />

      <MaintenanceDetailModal
        open={!!detailTarget}
        onClose={() => setDetailTarget(null)}
        log={detailTarget}
        canClose={canEdit}
        loading={saving}
        onCloseRecord={(log) => {
          setDetailTarget(null);
          setCloseTarget(log);
        }}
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

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Maintenance Record"
        message={`Delete ${deleteTarget?.type} record for ${deleteTarget?.vehicle?.name}?${deleteTarget?.status === 'ACTIVE' ? ' The vehicle will be restored to Available.' : ''}`}
        confirmLabel="Delete"
        variant="danger"
        loading={saving}
        onConfirm={async () => {
          setSaving(true);
          try {
            await removeLog(deleteTarget.id);
            setDeleteTarget(null);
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
