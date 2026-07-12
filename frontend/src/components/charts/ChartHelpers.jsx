import { ResponsiveContainer, Line, LineChart } from 'recharts';
import { CHART_SEMANTIC } from '../../utils/theme.js';

export default function Sparkline({ data = [], color = CHART_SEMANTIC.info, height = 32 }) {
  if (!data?.length) return null;
  const points = data.map((value, index) => ({ index, value: value ?? 0 }));

  return (
    <div className="mt-2 w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points}>
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function fuelEfficiencyColor(value, min, max) {
  if (value == null) return CHART_SEMANTIC.muted;
  const range = max - min || 1;
  const ratio = (value - min) / range;
  if (ratio >= 0.66) return CHART_SEMANTIC.success;
  if (ratio >= 0.33) return CHART_SEMANTIC.warning;
  return CHART_SEMANTIC.danger;
}
