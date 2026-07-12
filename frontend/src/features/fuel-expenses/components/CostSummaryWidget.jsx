import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Card from '../../../components/ui/Card.jsx';
import Select from '../../../components/ui/Select.jsx';
import { formatCurrency } from '../../../utils/format.js';
import { text, bg } from '../../../utils/theme.js';

export default function CostSummaryWidget({ vehicles, selectedVehicle, onSelect, summary }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!summary) return;
    const target = summary.totalOperationalCost || 0;
    let start = 0;
    const duration = 600;
    const t0 = performance.now();
    const animate = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      setDisplay(Math.round(p * target));
      if (p < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [summary]);

  return (
    <Card className="mb-6">
      <div className="flex flex-wrap items-end gap-4">
        <Select label="Vehicle Cost Summary" value={selectedVehicle} onChange={(e) => onSelect(e.target.value)} className="w-64">
          <option value="">Select vehicle</option>
          {vehicles.map((v) => <option key={v.id} value={v.id}>{v.name} ({v.registrationNumber})</option>)}
        </Select>
        {summary && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap gap-6">
            <div><p className={`text-xs ${text.muted}`}>Fuel</p><p className={`text-lg font-bold ${text.primary}`}>{formatCurrency(summary.totalFuelCost)}</p></div>
            <div><p className={`text-xs ${text.muted}`}>Maintenance</p><p className={`text-lg font-bold ${text.primary}`}>{formatCurrency(summary.totalMaintenanceCost)}</p></div>
            <div><p className={`text-xs ${text.muted}`}>Expenses</p><p className={`text-lg font-bold ${text.primary}`}>{formatCurrency(summary.totalExpenses)}</p></div>
            <div><p className="text-xs text-emerald-600 dark:text-emerald-400">Total Operational</p><p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{formatCurrency(display)}</p></div>
          </motion.div>
        )}
      </div>
    </Card>
  );
}
