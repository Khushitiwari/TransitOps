import { motion } from 'framer-motion';
import { Pencil, DollarSign, Trash2, FolderOpen } from 'lucide-react';
import Table from '../../../components/ui/Table.jsx';
import StatusBadge from '../../../components/ui/StatusBadge.jsx';
import Button from '../../../components/ui/Button.jsx';
import { formatCurrency, formatNumber } from '../../../utils/format.js';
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
  vehicles, onEdit, onCostSummary, onDelete, onDetail, canEdit, canDelete, canViewCost, sortBy, sortOrder, onSort,
}) {
  return (
    <Table columns={columns} sortBy={sortBy} sortOrder={sortOrder} onSort={onSort}>
      {vehicles.map((v, i) => (
        <motion.tr
          key={v.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.03 }}
          className={table.row}
        >
          <td className={`px-4 py-3 font-medium ${text.primary}`}>{v.registrationNumber}</td>
          <td className={`px-4 py-3 ${text.secondary}`}>{v.name}</td>
          <td className={`px-4 py-3 ${text.muted}`}>{v.type}</td>
          <td className={`px-4 py-3 ${text.secondary}`}>{formatNumber(v.maxLoadCapacity)} kg</td>
          <td className={`px-4 py-3 ${text.secondary}`}>{formatNumber(v.odometer)} km</td>
          <td className={`px-4 py-3 ${text.secondary}`}>{formatCurrency(v.acquisitionCost)}</td>
          <td className="px-4 py-3"><StatusBadge status={v.status} /></td>
          <td className="px-4 py-3">
            <div className="flex gap-1">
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
      ))}
    </Table>
  );
}
