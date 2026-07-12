import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Pencil, Trash2, Shield } from 'lucide-react';
import Table from '../../../components/ui/Table.jsx';
import StatusBadge from '../../../components/ui/StatusBadge.jsx';
import ProgressBar from '../../../components/ui/ProgressBar.jsx';
import Button from '../../../components/ui/Button.jsx';
import { formatDate } from '../../../utils/format.js';
import { getLicenseComplianceStatus, LICENSE_STATUS_STYLES } from '../../../utils/compliance.js';
import { text, table } from '../../../utils/theme.js';

const columns = [
  { key: 'name', label: 'Name', sortKey: 'name', sortable: true },
  { key: 'license', label: 'License', sortKey: 'licenseNumber', sortable: true },
  { key: 'category', label: 'Category' },
  { key: 'expiry', label: 'Expiry', sortKey: 'licenseExpiryDate', sortable: true },
  { key: 'contact', label: 'Contact' },
  { key: 'score', label: 'Safety Score', sortKey: 'safetyScore', sortable: true },
  { key: 'status', label: 'Status', sortKey: 'status', sortable: true },
  { key: 'actions', label: 'Actions' },
];

export default function DriverTable({
  drivers, onEdit, onDelete, onStatusChange, onSafetyScoreChange,
  canEdit, canDelete, canEditStatus, canEditSafetyScore,
  sortBy, sortOrder, onSort, highlightId, refetching,
}) {
  useEffect(() => {
    if (highlightId) {
      const row = document.getElementById(`driver-row-${highlightId}`);
      row?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightId, drivers.length]);

  return (
    <Table columns={columns} sortBy={sortBy} sortOrder={sortOrder} onSort={onSort} loading={refetching}>
      {drivers.map((d, i) => {
        const licenseStatus = getLicenseComplianceStatus(d.licenseExpiryDate);
        const licenseStyle = LICENSE_STATUS_STYLES[licenseStatus];
        const flagged = licenseStatus === 'expired' || d.status === 'SUSPENDED';

        return (
          <motion.tr
            key={d.id}
            id={`driver-row-${d.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className={`${table.row} ${flagged ? 'border-l-4 border-l-red-500 bg-red-50/30 dark:bg-red-950/20' : licenseStatus === 'expiring' ? 'border-l-4 border-l-amber-400 bg-amber-50/20 dark:bg-amber-950/10' : ''} ${highlightId === d.id ? 'ring-2 ring-emerald-500/50 bg-emerald-50/40 dark:bg-emerald-950/30' : ''}`}
          >
            <td className="px-4 py-3">
              <div className={`flex items-center gap-2 font-medium ${text.primary}`}>
                {flagged && <AlertTriangle size={16} className="text-red-500" />}
                {d.name}
              </div>
            </td>
            <td className={`px-4 py-3 ${text.secondary}`}>{d.licenseNumber}</td>
            <td className={`px-4 py-3 ${text.secondary}`}>{d.licenseCategory}</td>
            <td className={`px-4 py-3 font-medium ${licenseStyle.text}`}>
              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs ${licenseStyle.bg} ${licenseStyle.text}`}>
                {formatDate(d.licenseExpiryDate)}
                {' · '}
                {licenseStyle.label}
              </span>
            </td>
            <td className={`px-4 py-3 ${text.secondary}`}>{d.contactNumber}</td>
            <td className="px-4 py-3 w-32"><ProgressBar value={d.safetyScore} /></td>
            <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
            <td className="px-4 py-3">
              <div className="flex gap-1">
                {canEdit && <Button variant="ghost" size="sm" onClick={() => onEdit(d)}><Pencil size={16} /></Button>}
                {canEditStatus && (
                  <Button variant="ghost" size="sm" onClick={() => onStatusChange(d)}>Status</Button>
                )}
                {canEditSafetyScore && (
                  <Button variant="ghost" size="sm" onClick={() => onSafetyScoreChange(d)} title="Edit safety score">
                    <Shield size={16} className="text-emerald-600" />
                  </Button>
                )}
                {canDelete && <Button variant="ghost" size="sm" onClick={() => onDelete(d)}><Trash2 size={16} className="text-red-500" /></Button>}
              </div>
            </td>
          </motion.tr>
        );
      })}
    </Table>
  );
}
