import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import Card from '../../../components/ui/Card.jsx';
import { useChartTheme } from '../../../hooks/useChartTheme.js';
import { text, CHART_SEMANTIC } from '../../../utils/theme.js';

/** Semi-circle gauge height — Recharts v3 needs a fixed pixel height, not height="100%" alone. */
const GAUGE_HEIGHT = 220;

export default function FleetUtilizationGauge({ utilization = 0 }) {
  const chart = useChartTheme();
  const value = Math.min(100, Math.max(0, Number(utilization) || 0));

  // PieChart with start/end angles draws a reliable semi-circle gauge (RadialBarChart clips easily).
  const gaugeData = [
    { name: 'On trip', value },
    { name: 'Idle', value: Math.max(0, 100 - value) },
  ];

  return (
    <Card>
      <h3 className={`mb-2 text-sm font-semibold ${text.secondary}`}>Fleet Utilization</h3>
      <div className="relative mx-auto w-full max-w-sm" style={{ height: GAUGE_HEIGHT }}>
        <ResponsiveContainer width="100%" height={GAUGE_HEIGHT} minWidth={0}>
          <PieChart>
            <Pie
              data={gaugeData}
              cx="50%"
              cy="72%"
              startAngle={180}
              endAngle={0}
              innerRadius={78}
              outerRadius={108}
              paddingAngle={0}
              dataKey="value"
              stroke="none"
              isAnimationActive
            >
              <Cell fill={CHART_SEMANTIC.success} />
              <Cell fill={chart.grid} />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-x-0 bottom-6 text-center">
          <p className="text-4xl font-bold text-emerald-600 dark:text-emerald-400">{value.toFixed(1)}%</p>
          <p className={`mt-1 text-xs ${text.muted}`}>vehicles currently on trip</p>
        </div>
      </div>
    </Card>
  );
}
