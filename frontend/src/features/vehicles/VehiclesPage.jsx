import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck } from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { SkeletonTable } from '../../components/ui/Skeleton.jsx';
import ConfirmModal from '../../components/ui/ConfirmModal.jsx';
import VehicleFilters from './components/VehicleFilters.jsx';
import VehicleTable from './components/VehicleTable.jsx';
import VehicleFormModal from './components/VehicleFormModal.jsx';
import VehicleDetailModal from './components/VehicleDetailModal.jsx';
import CostSummaryModal from './components/CostSummaryModal.jsx';
import { useVehicles } from './hooks/useVehicles.js';
import { useCan, useIsViewOnly } from '../../utils/permissions.js';
import { ROUTES } from '../../utils/constants.js';

export default function VehiclesPage() {
  const navigate = useNavigate();
  const viewOnly = useIsViewOnly('vehicles');
  const canCreate = useCan('vehicles', 'create');
  const canEdit = useCan('vehicles', 'edit');
  const canDelete = useCan('vehicles', 'delete');
  const canViewCost = useCan('vehicles', 'view-cost-summary');
  const canLogMaintenance = useCan('maintenance', 'create');
  const canUploadDocs = useCan('vehicles', 'upload-documents');
  const canDeleteDocs = useCan('vehicles', 'delete-documents');

  const {
    vehicles, loading, refetching, filters, setFilters, sortBy, sortOrder, toggleSort,
    addVehicle, editVehicle, removeVehicle,
  } = useVehicles();

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);
  const [costVehicle, setCostVehicle] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (data) => {
    setSaving(true);
    try {
      if (editTarget) await editVehicle(editTarget.id, data);
      else await addVehicle(data);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Vehicle Registry"
        subtitle="Manage fleet vehicles and track status"
        viewOnly={viewOnly}
        actionLabel={canCreate ? 'Add Vehicle' : undefined}
        onAction={canCreate ? () => { setEditTarget(null); setFormOpen(true); } : undefined}
      />

      <VehicleFilters filters={filters} onChange={setFilters} />

      {loading ? (
        <SkeletonTable />
      ) : vehicles.length === 0 ? (
        <EmptyState icon={Truck} title="No vehicles found" message="Add your first vehicle to get started." actionLabel={canCreate ? 'Add Vehicle' : undefined} onAction={canCreate ? () => setFormOpen(true) : undefined} />
      ) : (
        <VehicleTable
          vehicles={vehicles}
          canEdit={canEdit}
          canDelete={canDelete}
          canViewCost={canViewCost}
          canLogMaintenance={canLogMaintenance}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={toggleSort}
          refetching={refetching}
          onEdit={(v) => { setEditTarget(v); setFormOpen(true); }}
          onDetail={setDetailTarget}
          onCostSummary={setCostVehicle}
          onDelete={setDeleteTarget}
          onLogMaintenance={(v) => navigate(`${ROUTES.MAINTENANCE}?vehicleId=${v.id}`)}
        />
      )}

      <VehicleFormModal open={formOpen} onClose={() => { setFormOpen(false); setEditTarget(null); }} onSubmit={handleSubmit} vehicle={editTarget} loading={saving} />
      <VehicleDetailModal open={!!detailTarget} onClose={() => setDetailTarget(null)} vehicle={detailTarget} canUploadDocs={canUploadDocs} canDeleteDocs={canDeleteDocs} canViewCost={canViewCost} />
      <CostSummaryModal open={!!costVehicle} onClose={() => setCostVehicle(null)} vehicle={costVehicle} />
      <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Vehicle" message={`Delete ${deleteTarget?.name}? This cannot be undone.`} confirmLabel="Delete" variant="danger" onConfirm={async () => { await removeVehicle(deleteTarget.id); setDeleteTarget(null); }} />
    </div>
  );
}
