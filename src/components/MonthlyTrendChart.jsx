import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCompactINR, formatINR } from '../utils/currency';

function TrendTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{point.label}</div>
      <div className="chart-tooltip-value">{formatINR(point.total)}</div>
      <div>
        {point.count} {point.count === 1 ? 'transaction' : 'transactions'}
      </div>
    </div>
  );
}

export default function MonthlyTrendChart({ data, selectedMonthKey }) {
  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F5" vertical={false} />
          <XAxis
            dataKey="shortLabel"
            tick={{ fill: '#515E82', fontSize: 12, fontWeight: 600 }}
            axisLine={{ stroke: '#E2E8F5' }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatCompactINR}
            tick={{ fill: '#7682A3', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={58}
          />
          <Tooltip content={<TrendTooltip />} cursor={{ fill: 'rgba(234, 241, 255, 0.55)' }} />
          <Bar dataKey="total" radius={[8, 8, 0, 0]} maxBarSize={44}>
            {data.map((entry) => (
              <Cell
                key={entry.monthKey}
                fill={entry.monthKey === selectedMonthKey ? '#202B68' : '#7195E0'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
