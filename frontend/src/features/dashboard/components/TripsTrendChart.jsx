import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format, parseISO } from 'date-fns';
import Card from '../../../components/ui/Card.jsx';
import { useChartTheme } from '../../../hooks/useChartTheme.js';
import { text, CHART_SEMANTIC } from '../../../utils/theme.js';

export default function TripsTrendChart({ tripsTrend = [] }) {
  const chart = useChartTheme();
  const tick = { fontSize: 11, fill: chart.text };
  const data = tripsTrend.map((row) => ({
    ...row,
    label: format(parseISO(row.date), 'MMM d'),
  }));

  return (
    <Card>
      <h3 className={`mb-4 text-sm font-semibold ${text.secondary}`}>Trips Trend (30 days)</h3>
      {data.length === 0 ? (
        <p className={`py-8 text-center text-sm ${text.subtle}`}>No trip activity yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="createdGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART_SEMANTIC.info} stopOpacity={0.35} />
                <stop offset="95%" stopColor={CHART_SEMANTIC.info} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="completedGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART_SEMANTIC.success} stopOpacity={0.35} />
                <stop offset="95%" stopColor={CHART_SEMANTIC.success} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
            <XAxis dataKey="label" tick={tick} interval="preserveStartEnd" />
            <YAxis tick={tick} allowDecimals={false} />
            <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.text }} />
            <Legend wrapperStyle={{ color: chart.text }} />
            <Area type="monotone" dataKey="created" name="Created" stroke={CHART_SEMANTIC.info} fill="url(#createdGrad)" strokeWidth={2} />
            <Area type="monotone" dataKey="completed" name="Completed" stroke={CHART_SEMANTIC.success} fill="url(#completedGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
