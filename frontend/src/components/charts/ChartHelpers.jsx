import { ResponsiveContainer, Line, LineChart } from 'recharts';
import { CHART_SEMANTIC, text } from '../../utils/theme.js';

/**
 * Wrapper for Recharts ResponsiveContainer.
 * Recharts v3 collapses to 0 height when the parent only uses percentage sizing —
 * always pass an explicit pixel height here.
 */
export function ChartFrame({ height = 320, empty = false, emptyMessage = 'No data for this period', children }) {
  if (empty) {
    return (
      <div className="flex w-full min-w-0 items-center justify-center" style={{ height }}>
        <p className={`text-sm ${text.subtle}`}>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}

/** Compute Y-axis width for horizontal bar charts from the longest category label. */
export function chartYAxisWidth(items, labelKey = 'vehicleName', min = 96, max = 168) {
  const longest = items.reduce((n, row) => Math.max(n, String(row[labelKey] || '').length), 0);
  return Math.min(max, Math.max(min, longest * 8));
}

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
