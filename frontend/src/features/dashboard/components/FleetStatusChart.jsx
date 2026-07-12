import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import Card from '../../../components/ui/Card.jsx';
import { useChartTheme } from '../../../hooks/useChartTheme.js';
import { text, FLEET_STATUS_COLORS, CHART_SEMANTIC } from '../../../utils/theme.js';

export default function FleetStatusChart({ fleetStatus }) {
  const chart = useChartTheme();
  const total = fleetStatus?.total || 0;

  const data = [
    { name: 'Available', value: fleetStatus?.available || 0 },
    { name: 'On Trip', value: fleetStatus?.onTrip || 0 },
    { name: 'In Shop', value: fleetStatus?.inShop || 0 },
    { name: 'Retired', value: fleetStatus?.retired || 0 },
  ].filter((d) => d.value > 0);

  return (
    <Card>
      <h3 className={`mb-4 text-sm font-semibold ${text.secondary}`}>Fleet Status</h3>
      {data.length === 0 ? (
        <p className={`py-8 text-center text-sm ${text.subtle}`}>No data</p>
      ) : (
        <div className="relative">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={72}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={FLEET_STATUS_COLORS[entry.name] || CHART_SEMANTIC.muted} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.text }} />
              <Legend wrapperStyle={{ color: chart.text }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-bold ${text.primary}`}>{total}</span>
            <span className={`text-xs font-medium ${text.muted}`}>Total Vehicles</span>
          </div>
        </div>
      )}
    </Card>
  );
}
