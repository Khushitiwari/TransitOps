import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import Card from '../../../components/ui/Card.jsx';
import { useChartTheme } from '../../../hooks/useChartTheme.js';
import { text } from '../../../utils/theme.js';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#94a3b8'];

export default function FleetStatusChart({ kpis }) {
  const chart = useChartTheme();
  const data = [
    { name: 'Available', value: kpis?.availableVehicles || 0 },
    { name: 'On Trip', value: (kpis?.activeVehicles || 0) - (kpis?.availableVehicles || 0) - (kpis?.vehiclesInMaintenance || 0) },
    { name: 'In Shop', value: kpis?.vehiclesInMaintenance || 0 },
  ].filter((d) => d.value > 0);

  return (
    <Card>
      <h3 className={`mb-4 text-sm font-semibold ${text.secondary}`}>Fleet Status Breakdown</h3>
      {data.length === 0 ? (
        <p className={`py-8 text-center text-sm ${text.subtle}`}>No data</p>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.text }} />
            <Legend wrapperStyle={{ color: chart.text }} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
