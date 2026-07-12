import Modal from '../../../components/ui/Modal.jsx';
import Button from '../../../components/ui/Button.jsx';
import StatusBadge from '../../../components/ui/StatusBadge.jsx';
import { formatCurrency, formatDate } from '../../../utils/format.js';
import { text } from '../../../utils/theme.js';

export default function MaintenanceDetailModal({ open, onClose, log, onCloseRecord, canClose, loading }) {
  if (!log) return null;

  return (
    <Modal open={open} onClose={onClose} title="Maintenance Record" size="md">
      <div className="space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <span className={text.muted}>Vehicle</span>
          <span className={`font-medium ${text.primary}`}>{log.vehicle?.name || log.vehicle?.registrationNumber}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className={text.muted}>Type</span>
          <span className={text.primary}>{log.type}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className={text.muted}>Status</span>
          <StatusBadge status={log.status} />
        </div>
        <div className="flex items-center justify-between">
          <span className={text.muted}>Cost</span>
          <span className={text.primary}>{formatCurrency(log.cost)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className={text.muted}>Start</span>
          <span className={text.primary}>{formatDate(log.startDate)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className={text.muted}>End</span>
          <span className={text.primary}>{formatDate(log.endDate)}</span>
        </div>
        <p className={`rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60 ${text.secondary}`}>{log.description}</p>
        {canClose && log.status === 'ACTIVE' && (
          <div className="flex justify-end pt-2">
            <Button onClick={() => onCloseRecord(log)} loading={loading}>Close Record</Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
