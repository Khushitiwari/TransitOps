import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import Card from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import { SkeletonCards } from '../../components/ui/Skeleton.jsx';
import {
  getFuelEfficiencyReport, getUtilizationReport, getOperationalCostReport, getRoiReport, exportCsv, exportPdf,
} from '../../api/reports.js';
import { getErrorMessage } from '../../api/client.js';
import toast from 'react-hot-toast';
import { formatCurrency } from '../../utils/format.js';
import { useCan, useIsViewOnly, useCanFetchReports } from '../../utils/permissions.js';
import { useChartTheme } from '../../hooks/useChartTheme.js';
import { text } from '../../utils/theme.js';
import { ViewOnlyBadge } from '../../components/layout/PageHeader.jsx';

function ExportButtons({ type, onExport, canExport }) {
  if (!canExport) return null;
  return (
    <div className="flex gap-2">
      <Button size="sm" variant="secondary" onClick={() => onExport('csv', type)}>Export CSV</Button>
      <Button size="sm" variant="secondary" onClick={() => onExport('pdf', type)}>Export PDF</Button>
    </div>
  );
}

export default function ReportsPage() {
  const chart = useChartTheme();
  const canExport = useCan('reports', 'export');
  const canFetchReports = useCanFetchReports();
  const viewOnly = useIsViewOnly('reports');
  const [fuelData, setFuelData] = useState([]);
  const [utilData, setUtilData] = useState(null);
  const [costData, setCostData] = useState([]);
  const [roiData, setRoiData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!canFetchReports) {
      setLoading(false);
      return;
    }
    Promise.all([
      getFuelEfficiencyReport(),
      getUtilizationReport(),
      getOperationalCostReport(),
      getRoiReport(),
    ])
      .then(([fuel, util, cost, roi]) => {
        setFuelData(fuel.slice(0, 8));
        setUtilData(util);
        setCostData(cost.slice(0, 8));
        setRoiData(roi.slice(0, 8));
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [canFetchReports]);

  const handleExport = async (format, type) => {
    try {
      if (format === 'csv') await exportCsv(type);
      else await exportPdf(type);
      toast.success(`${format.toUpperCase()} downloaded`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <SkeletonCards count={2} />;

  const tick = { fontSize: 11, fill: chart.text };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className={`text-2xl font-bold ${text.primary}`}>Reports & Analytics</h2>
        {viewOnly && <ViewOnlyBadge />}
      </div>

      {!canFetchReports ? (
        <Card className="!p-6">
          <p className={`text-sm ${text.muted}`}>
            Detailed reports and exports are available to Fleet Managers and Financial Analysts.
            You can browse other sections for operational data.
          </p>
        </Card>
      ) : (
        <>
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h3 className={`font-semibold ${text.secondary}`}>Fuel Efficiency (km/L)</h3>
          <ExportButtons type="fuel-efficiency" onExport={handleExport} canExport={canExport} />
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={fuelData}>
            <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
            <XAxis dataKey="vehicleName" tick={tick} />
            <YAxis tick={tick} />
            <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.text }} />
            <Bar dataKey="fuelEfficiencyKmPerLiter" fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className={`font-semibold ${text.secondary}`}>Fleet Utilization</h3>
            <ExportButtons type="utilization" onExport={handleExport} canExport={canExport} />
          </div>
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <p className="text-5xl font-bold text-emerald-600 dark:text-emerald-400">{utilData?.summary?.utilizationPercent || 0}%</p>
              <p className={`mt-2 text-sm ${text.muted}`}>{utilData?.summary?.onTrip || 0} of {utilData?.summary?.total || 0} vehicles on trip</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className={`font-semibold ${text.secondary}`}>Operational Cost</h3>
            <ExportButtons type="cost" onExport={handleExport} canExport={canExport} />
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={costData}>
              <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
              <XAxis dataKey="vehicleName" tick={tick} />
              <YAxis tick={tick} />
              <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.text }} />
              <Bar dataKey="totalFuelCost" stackId="a" fill="#10b981" />
              <Bar dataKey="totalMaintenanceCost" stackId="a" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h3 className={`font-semibold ${text.secondary}`}>Vehicle ROI (%)</h3>
          <ExportButtons type="roi" onExport={handleExport} canExport={canExport} />
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={roiData}>
            <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
            <XAxis dataKey="vehicleName" tick={tick} />
            <YAxis tick={tick} />
            <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.text }} />
            <Bar dataKey="roiPercent">
              {roiData.map((entry, i) => (
                <Cell key={i} fill={(entry.roiPercent || 0) >= 0 ? '#10b981' : '#ef4444'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>
        </>
      )}
    </div>
  );
}
