import { useState, useEffect, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell,
  Area, AreaChart, ReferenceLine,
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
import { ChartFrame, chartYAxisWidth, fuelEfficiencyColor } from '../../components/charts/ChartHelpers.jsx';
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

  // Vertical bar charts need extra left margin for vehicle names.
  const barYWidth = chartYAxisWidth([...fuelData, ...costData, ...roiData]);
  const barChartHeight = (count) => Math.max(300, count * 40);
  const barMargin = { top: 8, right: 24, left: 8, bottom: 8 };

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
          {/* Fuel efficiency — requires completed trips with fuel logs in the selected range */}
          <Card>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className={`font-semibold ${text.secondary}`}>Fuel Efficiency (km/L) — ranked</h3>
              <ExportButtons type="fuel-efficiency" onExport={handleExport} canExport={canExport} />
            </div>
            <ChartFrame
              height={barChartHeight(fuelData.length || 4)}
              empty={fuelData.length === 0}
              emptyMessage="No fuel efficiency data in this date range (complete trips with fuel logs required)"
            >
              <BarChart data={fuelData} layout="vertical" margin={barMargin}>
                <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} horizontal={false} />
                <XAxis type="number" tick={tick} domain={[0, 'auto']} />
                <YAxis type="category" dataKey="vehicleName" tick={tick} width={barYWidth} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} km/L`, 'Efficiency']} />
                <Bar dataKey="fuelEfficiencyKmPerLiter" radius={[0, 4, 4, 0]} minPointSize={4}>
                  {fuelData.map((entry) => (
                    <Cell key={entry.vehicleId} fill={fuelEfficiencyColor(entry.fuelEfficiencyKmPerLiter, fuelMin, fuelMax)} />
                  ))}
                </Bar>
              </BarChart>
            </ChartFrame>
          </Card>

          {/* Utilization trend — daily % of fleet on active trips */}
          <Card>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className={`font-semibold ${text.secondary}`}>Fleet Utilization Over Time</h3>
              <ExportButtons type="utilization" onExport={handleExport} canExport={canExport} />
            </div>
            <ChartFrame
              height={300}
              empty={utilTrend.length === 0}
              emptyMessage="No utilization trend data for this date range"
            >
              <AreaChart data={utilTrend} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="utilGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_SEMANTIC.success} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={CHART_SEMANTIC.success} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                <XAxis dataKey="label" tick={tick} interval="preserveStartEnd" minTickGap={24} />
                <YAxis tick={tick} domain={[0, 100]} unit="%" width={48} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, 'Utilization']} />
                <Area
                  type="monotone"
                  dataKey="utilizationPercent"
                  stroke={CHART_SEMANTIC.success}
                  fill="url(#utilGrad)"
                  strokeWidth={2}
                  dot={{ r: 3, fill: CHART_SEMANTIC.success }}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ChartFrame>
          </Card>

          {/* Operational cost — fuel + maintenance + other expenses (all three stack) */}
          <Card>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className={`font-semibold ${text.secondary}`}>Operational Cost Breakdown</h3>
              <ExportButtons type="cost" onExport={handleExport} canExport={canExport} />
            </div>
            <ChartFrame
              height={barChartHeight(costData.length || 4)}
              empty={costData.length === 0}
              emptyMessage="No operational costs recorded in this date range"
            >
              <BarChart data={costData} layout="vertical" margin={barMargin}>
                <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} horizontal={false} />
                <XAxis type="number" tick={tick} tickFormatter={(v) => formatCurrency(v)} />
                <YAxis type="category" dataKey="vehicleName" tick={tick} width={barYWidth} />
                <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ color: chart.text, fontSize: 12 }} />
                <Bar dataKey="totalFuelCost" stackId="cost" fill={CHART_SEMANTIC.success} name="Fuel" />
                <Bar dataKey="totalMaintenanceCost" stackId="cost" fill={CHART_SEMANTIC.warning} name="Maintenance" />
                <Bar dataKey="totalExpenses" stackId="cost" fill={CHART_SEMANTIC.info} name="Other Expenses" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ChartFrame>
          </Card>

          {/* ROI — revenue minus costs vs acquisition cost */}
          <Card>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className={`font-semibold ${text.secondary}`}>Vehicle ROI (%)</h3>
              <ExportButtons type="roi" onExport={handleExport} canExport={canExport} />
            </div>
            <ChartFrame
              height={barChartHeight(roiData.length || 4)}
              empty={roiData.length === 0}
              emptyMessage="No ROI data for this date range"
            >
              <BarChart data={roiData} layout="vertical" margin={barMargin}>
                <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} horizontal={false} />
                <XAxis type="number" tick={tick} unit="%" />
                <YAxis type="category" dataKey="vehicleName" tick={tick} width={barYWidth} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v ?? 0}%`, 'ROI']} />
                <ReferenceLine x={0} stroke={chart.text} strokeDasharray="4 4" />
                <Bar dataKey="roiPercent" radius={[0, 4, 4, 0]} minPointSize={4}>
                  {roiData.map((entry) => (
                    <Cell key={entry.vehicleId} fill={(entry.roiPercent || 0) >= 0 ? CHART_SEMANTIC.success : CHART_SEMANTIC.danger} />
                  ))}
                </Bar>
              </BarChart>
            </ChartFrame>
          </Card>
        </>
      )}
    </div>
  );
}
