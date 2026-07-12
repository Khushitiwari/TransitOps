import { useEffect, useState } from 'react';
import Modal from '../../../components/ui/Modal.jsx';
import { getVehicleCostSummary } from '../../../api/vehicles.js';
import { formatCurrency } from '../../../utils/format.js';
import { getErrorMessage } from '../../../api/client.js';
import toast from 'react-hot-toast';
import { text, bg } from '../../../utils/theme.js';

export default function CostSummaryModal({ open, onClose, vehicle }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !vehicle) return;
    setLoading(true);
    getVehicleCostSummary(vehicle.id)
      .then(setSummary)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [open, vehicle]);

  return (
    <Modal open={open} onClose={onClose} title={`Cost Summary — ${vehicle?.name}`} size="sm">
      {loading ? (
        <p className={`text-sm ${text.subtle}`}>Loading...</p>
      ) : summary ? (
        <div className="space-y-3">
          {[
            ['Fuel Cost', summary.totalFuelCost],
            ['Maintenance Cost', summary.totalMaintenanceCost],
            ['Other Expenses', summary.totalExpenses],
            ['Total Operational', summary.totalOperationalCost],
          ].map(([label, val]) => (
            <div key={label} className={`flex justify-between rounded-lg px-4 py-3 ${bg.surfaceMuted}`}>
              <span className={`text-sm ${text.secondary}`}>{label}</span>
              <span className={`font-semibold ${text.primary}`}>{formatCurrency(val)}</span>
            </div>
          ))}
        </div>
      ) : null}
    </Modal>
  );
}
