import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Card from '../../../components/ui/Card.jsx';
import { useChartTheme } from '../../../hooks/useChartTheme.js';
import { text } from '../../../utils/theme.js';

export default function TripsOverviewChart({ kpis }) {
  const chart = useChartTheme();
  const data = [
    { name: 'Active', count: kpis?.activeTrips || 0 },
    { name: 'Pending', count: kpis?.pendingTrips || 0 },
    { name: 'Drivers On Duty', count: kpis?.driversOnDuty || 0 },
  ];

  return (
    <Card>
      <h3 className={`mb-4 text-sm font-semibold ${text.secondary}`}>Trips Overview</h3>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
          <XAxis dataKey="name" tick={{ fontSize: 12, fill: chart.text }} />
          <YAxis tick={{ fontSize: 12, fill: chart.text }} />
          <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.text }} />
          <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
