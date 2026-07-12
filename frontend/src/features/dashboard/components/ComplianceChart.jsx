import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import Card from '../../../components/ui/Card.jsx';
import { useChartTheme } from '../../../hooks/useChartTheme.js';
import { text, COMPLIANCE_COLORS, CHART_SEMANTIC } from '../../../utils/theme.js';

export default function ComplianceChart({ compliance }) {
  const chart = useChartTheme();
  const data = [
    { name: 'Valid', value: compliance?.valid || 0 },
    { name: 'Expiring', value: compliance?.expiring || 0 },
    { name: 'Expired', value: compliance?.expired || 0 },
    { name: 'Suspended', value: compliance?.suspended || 0 },
  ].filter((d) => d.value > 0);

  return (
    <Card>
      <h3 className={`mb-4 text-sm font-semibold ${text.secondary}`}>Driver Compliance</h3>
      {data.length === 0 ? (
        <p className={`py-8 text-center text-sm ${text.subtle}`}>No driver data</p>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
              {data.map((entry) => (
                <Cell key={entry.name} fill={COMPLIANCE_COLORS[entry.name] || CHART_SEMANTIC.muted} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.text }} />
            <Legend wrapperStyle={{ color: chart.text }} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
