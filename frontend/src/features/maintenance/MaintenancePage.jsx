import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Wrench } from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Table from '../../components/ui/Table.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import Button from '../../components/ui/Button.jsx';
import ConfirmModal from '../../components/ui/ConfirmModal.jsx';
import { SkeletonTable } from '../../components/ui/Skeleton.jsx';
import MaintenanceFormModal from './components/MaintenanceFormModal.jsx';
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
  const viewOnly = useIsViewOnly('maintenance');
  const { logs, vehicles, loading, createLog, closeLog } = useMaintenance();
  const [formOpen, setFormOpen] = useState(false);
  const [closeTarget, setCloseTarget] = useState(null);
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

  return (
    <div>
      <PageHeader title="Maintenance" subtitle="Track vehicle service records" viewOnly={viewOnly} actionLabel={canCreate ? 'New Record' : undefined} onAction={canCreate ? () => setFormOpen(true) : undefined} />

      {loading ? <SkeletonTable /> : logs.length === 0 ? (
        <EmptyState icon={Wrench} title="No maintenance records" message="Create a record when a vehicle needs service." actionLabel={canCreate ? 'New Record' : undefined} onAction={canCreate ? () => setFormOpen(true) : undefined} />
      ) : (
        <Table columns={columns}>
          {logs.map((log) => (
            <tr key={log.id} className="hover:bg-slate-50/80">
              <td className="px-4 py-3 font-medium">{log.vehicle?.name || log.vehicle?.registrationNumber}</td>
              <td className="px-4 py-3">{log.type}</td>
              <td className="px-4 py-3">{formatCurrency(log.cost)}</td>
              <td className="px-4 py-3"><StatusBadge status={log.status} /></td>
              <td className="px-4 py-3">{formatDate(log.startDate)}</td>
              <td className="px-4 py-3">{formatDate(log.endDate)}</td>
              <td className="px-4 py-3">
                {canEdit && log.status === 'ACTIVE' && (
                  <Button size="sm" onClick={() => setCloseTarget(log)}>Close Record</Button>
                )}
              </td>
            </tr>
          ))}
        </Table>
      )}

      <MaintenanceFormModal
        open={formOpen}
        onClose={closeForm}
        onSubmit={handleCreate}
        vehicles={vehicles}
        loading={saving}
        initialVehicleId={initialVehicleId}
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
