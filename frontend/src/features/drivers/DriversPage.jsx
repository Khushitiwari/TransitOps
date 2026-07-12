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
import Button from '../../components/ui/Button.jsx';
import DriverTable from './components/DriverTable.jsx';
import ComplianceAlertsWidget from './components/ComplianceAlertsWidget.jsx';
import DriverFormModal, { DriverStatusModal, SafetyScoreModal } from './components/DriverFormModal.jsx';
import { useDrivers } from './hooks/useDrivers.js';
import { DRIVER_STATUS } from '../../utils/constants.js';
import { useCan, useIsViewOnly } from '../../utils/permissions.js';
import { getErrorMessage } from '../../api/client.js';
import toast from 'react-hot-toast';

const COMPLIANCE_FILTERS = [
  { value: '', label: 'All' },
  { value: 'expiring_soon', label: 'Expiring Soon' },
  { value: 'expired', label: 'Expired' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'low_safety_score', label: 'Low Safety Score' },
];

export default function DriversPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const highlightId = searchParams.get('highlight');
  const complianceFromUrl = searchParams.get('compliance') || '';

  const canCreate = useCan('drivers', 'create');
  const canEdit = useCan('drivers', 'edit');
  const canDelete = useCan('drivers', 'delete');
  const canEditStatus = useCan('drivers', 'edit-status');
  const canEditSafetyScore = useCan('drivers', 'edit-safety-score');
  const viewOnly = useIsViewOnly('drivers');

  const {
    drivers, loading, refetching, filters, setFilters, sortBy, sortOrder, toggleSort,
    addDriver, editDriver, changeStatus, updateSafetyScore, removeDriver,
  } = useDrivers();

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [safetyTarget, setSafetyTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (complianceFromUrl) {
      setFilters((prev) => (prev.compliance === complianceFromUrl ? prev : { ...prev, compliance: complianceFromUrl }));
    }
  }, [complianceFromUrl, setFilters]);

  const setComplianceFilter = (compliance) => {
    setFilters({ ...filters, compliance });
    const next = new URLSearchParams(searchParams);
    if (compliance) next.set('compliance', compliance);
    else next.delete('compliance');
    setSearchParams(next, { replace: true });
  };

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
      await changeStatus(statusTarget.id, data);
      setStatusTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSafetyScore = async (data) => {
    setSaving(true);
    try {
      await updateSafetyScore(safetyTarget.id, {
        status: safetyTarget.status,
        safetyScore: Number(data.safetyScore),
      });
      setSafetyTarget(null);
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

      <div className="mb-3 flex flex-wrap gap-2">
        {COMPLIANCE_FILTERS.map((f) => (
          <Button
            key={f.value || 'all'}
            size="sm"
            variant={filters.compliance === f.value ? 'primary' : 'secondary'}
            onClick={() => setComplianceFilter(f.value)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      <div className="mb-4 flex gap-3">
        <Input placeholder="Search name or license..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} className="w-56" />
        <Select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="w-40">
          <option value="">All Statuses</option>
          {Object.values(DRIVER_STATUS).map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </Select>
      </div>

      {loading ? <SkeletonTable /> : drivers.length === 0 ? (
        <EmptyState icon={Users} title="No drivers found" message="Adjust filters or add drivers to manage your fleet." actionLabel={canCreate ? 'Add Driver' : undefined} onAction={canCreate ? () => setFormOpen(true) : undefined} />
      ) : (
        <DriverTable
          drivers={drivers}
          highlightId={highlightId}
          canEdit={canEdit}
          canDelete={canDelete}
          canEditStatus={canEditStatus}
          canEditSafetyScore={canEditSafetyScore}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={toggleSort}
          refetching={refetching}
          onEdit={(d) => { setEditTarget(d); setFormOpen(true); }}
          onStatusChange={setStatusTarget}
          onSafetyScoreChange={setSafetyTarget}
          onDelete={setDeleteTarget}
        />
      )}

      <DriverFormModal open={formOpen} onClose={() => { setFormOpen(false); setEditTarget(null); }} onSubmit={handleSubmit} driver={editTarget} loading={saving} />
      <DriverStatusModal open={!!statusTarget} onClose={() => setStatusTarget(null)} onSubmit={handleStatus} driver={statusTarget} loading={saving} />
      <SafetyScoreModal open={!!safetyTarget} onClose={() => setSafetyTarget(null)} onSubmit={handleSafetyScore} driver={safetyTarget} loading={saving} />
      <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Driver" message={`Delete ${deleteTarget?.name}?`} confirmLabel="Delete" variant="danger" onConfirm={async () => { await removeDriver(deleteTarget.id); setDeleteTarget(null); }} />
    </div>
  );
}
