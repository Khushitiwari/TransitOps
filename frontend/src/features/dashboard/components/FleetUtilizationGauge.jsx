import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts';
import Card from '../../../components/ui/Card.jsx';
import { useChartTheme } from '../../../hooks/useChartTheme.js';
import { text, CHART_SEMANTIC } from '../../../utils/theme.js';

export default function FleetUtilizationGauge({ utilization = 0 }) {
  const chart = useChartTheme();
  const value = Math.min(100, Math.max(0, utilization || 0));
  const data = [{ name: 'Utilization', value, fill: CHART_SEMANTIC.success }];

  return (
    <Card>
      <h3 className={`mb-2 text-sm font-semibold ${text.secondary}`}>Fleet Utilization</h3>
      <div className="relative mx-auto h-[200px] max-w-xs">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%"
            cy="100%"
            innerRadius="60%"
            outerRadius="100%"
            startAngle={180}
            endAngle={0}
            data={data}
            barSize={18}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
            <RadialBar
              background={{ fill: chart.grid }}
              dataKey="value"
              cornerRadius={8}
              fill={CHART_SEMANTIC.success}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-x-0 bottom-6 text-center">
          <p className="text-4xl font-bold text-emerald-600 dark:text-emerald-400">{value.toFixed(1)}%</p>
          <p className={`mt-1 text-xs ${text.muted}`}>vehicles currently on trip</p>
        </div>
      </div>
    </Card>
  );
}
