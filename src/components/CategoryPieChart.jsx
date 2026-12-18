import { PieChart as PieChartIcon } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import EmptyState from './EmptyState';
import { formatINR } from '../utils/currency';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{item.name}</div>
      <div className="chart-tooltip-value">
        {formatINR(item.amount)} ({item.percentage.toFixed(1)}%)
      </div>
    </div>
  );
}

export default function CategoryPieChart({ breakdown }) {
  const activeSlices = (breakdown || []).filter((item) => item.amount > 0);
  const totalAmount = activeSlices.reduce((sum, item) => sum + item.amount, 0);

  if (!breakdown || breakdown.length === 0) {
    return (
      <EmptyState
        icon={PieChartIcon}
        title="No categories configured"
        description="Create a category to view spending distribution."
      />
    );
  }

  return (
    <div className="pie-layout">
      <div className="pie-chart-wrap">
        {totalAmount > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={activeSlices}
                dataKey="amount"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={46}
                outerRadius={74}
                paddingAngle={2}
                stroke="none"
              >
                {activeSlices.map((entry) => (
                  <Cell key={entry.id} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <EmptyState
            icon={PieChartIcon}
            title="No spend yet"
            description="Add an expense for this month to see the chart."
          />
        )}
      </div>

      <div className="pie-legend-list" aria-label="Category breakdown legend">
        {breakdown.map((item) => (
          <div key={item.id} className={`pie-legend-item ${item.amount === 0 ? 'zero' : ''}`}>
            <div className="pie-legend-left">
              <svg
                className="category-dot-svg"
                width="10"
                height="10"
                viewBox="0 0 10 10"
                aria-hidden="true"
              >
                <circle cx="5" cy="5" r="5" fill={item.color} />
              </svg>
              <span className="pie-legend-name" title={item.name}>
                {item.name}
              </span>
            </div>
            <div className="pie-legend-right">
              <span className="pie-legend-amount">{formatINR(item.amount)}</span>
              <span className="pie-legend-pct">{item.percentage.toFixed(1)}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
