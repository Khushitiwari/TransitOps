import { motion } from 'framer-motion';
import { Pencil, DollarSign, Trash2, FolderOpen, Wrench, AlertTriangle } from 'lucide-react';
import Table from '../../../components/ui/Table.jsx';
import StatusBadge from '../../../components/ui/StatusBadge.jsx';
import Button from '../../../components/ui/Button.jsx';
import { formatCurrency, formatNumber } from '../../../utils/format.js';
import { isMaintenanceDue } from '../../../utils/maintenance.js';
import { text, table } from '../../../utils/theme.js';

const columns = [
  { key: 'reg', label: 'Reg. Number', sortKey: 'registrationNumber', sortable: true },
  { key: 'name', label: 'Name', sortKey: 'name', sortable: true },
  { key: 'type', label: 'Type', sortKey: 'type', sortable: true },
  { key: 'load', label: 'Max Load', sortKey: 'maxLoadCapacity', sortable: true },
  { key: 'odo', label: 'Odometer', sortKey: 'odometer', sortable: true },
  { key: 'cost', label: 'Acq. Cost', sortKey: 'acquisitionCost', sortable: true },
  { key: 'status', label: 'Status', sortKey: 'status', sortable: true },
  { key: 'actions', label: 'Actions' },
];

export default function VehicleTable({
  vehicles, onEdit, onCostSummary, onDelete, onDetail, onLogMaintenance,
  canEdit, canDelete, canViewCost, canLogMaintenance,
  sortBy, sortOrder, onSort, refetching,
}) {
  return (
    <Table columns={columns} sortBy={sortBy} sortOrder={sortOrder} onSort={onSort} loading={refetching}>
      {vehicles.map((v, i) => {
        const due = isMaintenanceDue(v);
        return (
          <motion.tr
            key={v.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className={table.row}
          >
            <td className={`px-4 py-3 font-medium ${text.primary}`}>{v.registrationNumber}</td>
            <td className={`px-4 py-3 ${text.secondary}`}>
              <div className="flex items-center gap-2">
                {v.name}
                {due && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                    <AlertTriangle size={12} />
                    Due for service
                  </span>
                )}
              </div>
            </td>
            <td className={`px-4 py-3 ${text.muted}`}>{v.type}</td>
            <td className={`px-4 py-3 ${text.secondary}`}>{formatNumber(v.maxLoadCapacity)} kg</td>
            <td className={`px-4 py-3 ${text.secondary}`}>{formatNumber(v.odometer)} km</td>
            <td className={`px-4 py-3 ${text.secondary}`}>{formatCurrency(v.acquisitionCost)}</td>
            <td className="px-4 py-3"><StatusBadge status={v.status} /></td>
            <td className="px-4 py-3">
              <div className="flex gap-1">
                {due && canLogMaintenance && (
                  <Button variant="ghost" size="sm" onClick={() => onLogMaintenance(v)} title="Log Maintenance">
                    <Wrench size={16} className="text-amber-600" />
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => onDetail(v)} title="Documents & details">
                  <FolderOpen size={16} />
                </Button>
                {canEdit && (
                  <Button variant="ghost" size="sm" onClick={() => onEdit(v)}><Pencil size={16} /></Button>
                )}
                {canViewCost && (
                  <Button variant="ghost" size="sm" onClick={() => onCostSummary(v)}><DollarSign size={16} /></Button>
                )}
                {canDelete && (
                  <Button variant="ghost" size="sm" onClick={() => onDelete(v)}><Trash2 size={16} className="text-red-500" /></Button>
                )}
              </div>
            </td>
          </motion.tr>
        );
      })}
    </Table>
  );
}
