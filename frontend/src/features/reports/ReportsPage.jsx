import { useState, useEffect, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line, ReferenceLine,
} from 'recharts';
import { subDays, format } from 'date-fns';
import Card from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Select from '../../components/ui/Select.jsx';
import { SkeletonCards } from '../../components/ui/Skeleton.jsx';
import {
  getFuelEfficiencyReport, getUtilizationReport, getOperationalCostReport, getRoiReport, exportCsv, exportPdf,
} from '../../api/reports.js';
import { getErrorMessage } from '../../api/client.js';
import toast from 'react-hot-toast';
import { formatCurrency } from '../../utils/format.js';
import { formatChartDate, DATE_PRESETS, getPresetRange } from '../../utils/dateRange.js';
import { useCan, useIsViewOnly, useCanFetchReports } from '../../utils/permissions.js';
import { useChartTheme } from '../../hooks/useChartTheme.js';
import { text, CHART_SEMANTIC } from '../../utils/theme.js';
import { fuelEfficiencyColor } from '../../components/charts/ChartHelpers.jsx';
import { ViewOnlyBadge } from '../../components/layout/PageHeader.jsx';

function ExportButtons({ type, onExport, canExport, dateRange }) {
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

  const [preset, setPreset] = useState('30');
  const [customStart, setCustomStart] = useState(format(subDays(new Date(), 29), 'yyyy-MM-dd'));
  const [customEnd, setCustomEnd] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [useCustom, setUseCustom] = useState(false);

  const dateRange = useMemo(() => {
    if (useCustom) return { startDate: customStart, endDate: customEnd };
    return getPresetRange(Number(preset));
  }, [useCustom, preset, customStart, customEnd]);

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
    setLoading(true);
    Promise.all([
      getFuelEfficiencyReport(dateRange),
      getUtilizationReport(dateRange),
      getOperationalCostReport(dateRange),
      getRoiReport(dateRange),
    ])
      .then(([fuel, util, cost, roi]) => {
        setFuelData(fuel.slice(0, 10));
        setUtilData(util);
        setCostData(cost.slice(0, 10));
        setRoiData(roi.slice(0, 10));
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [canFetchReports, dateRange.startDate, dateRange.endDate]);

  const handleExport = async (formatType, type) => {
    try {
      if (formatType === 'csv') await exportCsv(type, dateRange);
      else await exportPdf(type, dateRange);
      toast.success(`${formatType.toUpperCase()} downloaded`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const tick = { fontSize: 11, fill: chart.text };
  const tooltipStyle = { backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.text };

  const efficiencies = fuelData.map((d) => d.fuelEfficiencyKmPerLiter).filter((v) => v != null);
  const fuelMin = efficiencies.length ? Math.min(...efficiencies) : 0;
  const fuelMax = efficiencies.length ? Math.max(...efficiencies) : 0;

  const utilTrend = (utilData?.trend || []).map((row) => ({
    ...row,
    label: formatChartDate(row.date),
  }));

  if (loading) return <SkeletonCards count={2} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className={`text-2xl font-bold ${text.primary}`}>Reports & Analytics</h2>
          {viewOnly && <ViewOnlyBadge />}
        </div>
        {canFetchReports && (
          <div className="flex flex-wrap items-end gap-3">
            <Select label="Date range" value={useCustom ? 'custom' : preset} onChange={(e) => {
              if (e.target.value === 'custom') setUseCustom(true);
              else { setUseCustom(false); setPreset(e.target.value); }
            }} className="w-44">
              {DATE_PRESETS.map((p) => (
                <option key={p.days} value={String(p.days)}>{p.label}</option>
              ))}
              <option value="custom">Custom range</option>
            </Select>
            {useCustom && (
              <>
                <input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} className="rounded-lg border px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800" />
                <input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} className="rounded-lg border px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800" />
              </>
            )}
          </div>
        )}
      </div>

      {!canFetchReports ? (
        <Card className="!p-6">
          <p className={`text-sm ${text.muted}`}>
            Detailed reports and exports are available to Fleet Managers and Financial Analysts.
          </p>
        </Card>
      ) : (
        <>
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h3 className={`font-semibold ${text.secondary}`}>Fuel Efficiency (km/L) — ranked</h3>
              <ExportButtons type="fuel-efficiency" onExport={handleExport} canExport={canExport} dateRange={dateRange} />
            </div>
            <ResponsiveContainer width="100%" height={Math.max(280, fuelData.length * 36)}>
              <BarChart data={fuelData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                <XAxis type="number" tick={tick} />
                <YAxis type="category" dataKey="vehicleName" tick={tick} width={100} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="fuelEfficiencyKmPerLiter" radius={[0, 4, 4, 0]}>
                  {fuelData.map((entry) => (
                    <Cell key={entry.vehicleId} fill={fuelEfficiencyColor(entry.fuelEfficiencyKmPerLiter, fuelMin, fuelMax)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h3 className={`font-semibold ${text.secondary}`}>Fleet Utilization Over Time</h3>
              <ExportButtons type="utilization" onExport={handleExport} canExport={canExport} dateRange={dateRange} />
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={utilTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                <XAxis dataKey="label" tick={tick} interval="preserveStartEnd" />
                <YAxis tick={tick} domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, 'Utilization']} />
                <Line type="monotone" dataKey="utilizationPercent" stroke={CHART_SEMANTIC.success} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h3 className={`font-semibold ${text.secondary}`}>Operational Cost Breakdown</h3>
              <ExportButtons type="cost" onExport={handleExport} canExport={canExport} dateRange={dateRange} />
            </div>
            <ResponsiveContainer width="100%" height={Math.max(280, costData.length * 36)}>
              <BarChart data={costData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                <XAxis type="number" tick={tick} />
                <YAxis type="category" dataKey="vehicleName" tick={tick} width={100} />
                <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={tooltipStyle} />
                <Bar dataKey="totalFuelCost" stackId="cost" fill={CHART_SEMANTIC.success} name="Fuel" />
                <Bar dataKey="totalMaintenanceCost" stackId="cost" fill={CHART_SEMANTIC.warning} name="Maintenance" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h3 className={`font-semibold ${text.secondary}`}>Vehicle ROI (%)</h3>
              <ExportButtons type="roi" onExport={handleExport} canExport={canExport} dateRange={dateRange} />
            </div>
            <ResponsiveContainer width="100%" height={Math.max(280, roiData.length * 36)}>
              <BarChart data={roiData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                <XAxis type="number" tick={tick} />
                <YAxis type="category" dataKey="vehicleName" tick={tick} width={100} />
                <Tooltip contentStyle={tooltipStyle} />
                <ReferenceLine x={0} stroke={chart.text} strokeDasharray="4 4" />
                <Bar dataKey="roiPercent" radius={[0, 4, 4, 0]}>
                  {roiData.map((entry) => (
                    <Cell key={entry.vehicleId} fill={(entry.roiPercent || 0) >= 0 ? CHART_SEMANTIC.success : CHART_SEMANTIC.danger} />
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
