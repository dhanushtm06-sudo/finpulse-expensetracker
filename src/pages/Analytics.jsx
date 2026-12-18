import { useMemo } from 'react';
import { Activity, CalendarDays, Download, Layers, Receipt } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import CategoryBadge from '../components/CategoryBadge';
import CategoryPieChart from '../components/CategoryPieChart';
import EmptyState from '../components/EmptyState';
import MonthSelector from '../components/MonthSelector';
import MonthlyTrendChart from '../components/MonthlyTrendChart';
import SummaryCard from '../components/SummaryCard';
import {
  computeDailyTrend,
  computeMonthlySummary,
  computeMonthlyTrend,
} from '../utils/analytics';
import { formatCompactINR, formatINR } from '../utils/currency';
import {
  formatDisplayDate,
  formatMonthLabel,
  getDaysInMonth,
  getMonthKey,
} from '../utils/dateUtils';

function DailyTooltip({ active, payload, monthLabel }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">
        Day {item.day} &bull; {monthLabel}
      </div>
      <div className="chart-tooltip-value">{formatINR(item.total)}</div>
    </div>
  );
}

export default function Analytics({
  expenses,
  categories,
  categoriesById,
  selectedMonthKey,
  onSelectMonth,
  onExportMonthCsv,
}) {
  const summary = useMemo(
    () => computeMonthlySummary(expenses, categories, selectedMonthKey),
    [expenses, categories, selectedMonthKey]
  );

  const sixMonthTrend = useMemo(
    () => computeMonthlyTrend(expenses, selectedMonthKey, 6),
    [expenses, selectedMonthKey]
  );

  const dailyTrend = useMemo(
    () => computeDailyTrend(expenses, selectedMonthKey),
    [expenses, selectedMonthKey]
  );

  const monthExpenses = useMemo(
    () => expenses.filter((exp) => getMonthKey(exp.date) === selectedMonthKey),
    [expenses, selectedMonthKey]
  );

  const topExpenses = useMemo(
    () =>
      [...monthExpenses]
        .sort((a, b) => Number(b.amount) - Number(a.amount))
        .slice(0, 5),
    [monthExpenses]
  );

  const activeCategoriesUsed = useMemo(
    () => summary.breakdown.filter((b) => b.amount > 0).length,
    [summary.breakdown]
  );

  const daysInMonth = getDaysInMonth(selectedMonthKey);
  const avgDailySpend = daysInMonth > 0 ? summary.total / daysInMonth : 0;

  const peakDay = useMemo(() => {
    const nonZero = dailyTrend.filter((d) => d.total > 0);
    if (nonZero.length === 0) return null;
    return nonZero.reduce((best, curr) => (curr.total > best.total ? curr : best), nonZero[0]);
  }, [dailyTrend]);

  const monthShortLabel = formatMonthLabel(selectedMonthKey, 'short');

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Spending Analytics</h1>
          <p className="page-subtitle">
            Detailed spending trends, daily velocity, and top expenses for{' '}
            {formatMonthLabel(selectedMonthKey)}.
          </p>
        </div>
        <div className="page-header-controls">
          <MonthSelector
            selectedMonthKey={selectedMonthKey}
            onChange={onSelectMonth}
            expenses={expenses}
          />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onExportMonthCsv}
            disabled={monthExpenses.length === 0}
          >
            <Download size={16} aria-hidden="true" />
            <span>Export Month CSV</span>
          </button>
        </div>
      </div>

      <section className="summary-grid" aria-label="Analytics highlights">
        <SummaryCard
          title="Selected Month Spend"
          value={formatINR(summary.total)}
          icon={Activity}
          change={summary.totalChange}
        />
        <SummaryCard
          title="Daily Average"
          value={formatINR(avgDailySpend)}
          icon={CalendarDays}
          subtitle={`Averaged across ${daysInMonth} days`}
        />
        <SummaryCard
          title="Peak Spending Day"
          value={peakDay ? `Day ${peakDay.day}` : 'None'}
          icon={Receipt}
          subtitle={
            peakDay
              ? `${formatINR(peakDay.total)} spent on ${monthShortLabel} ${peakDay.day}`
              : 'No expenses recorded'
          }
        />
        <SummaryCard
          title="Categories Active"
          value={`${activeCategoriesUsed} / ${categories.length}`}
          icon={Layers}
          subtitle="Categories with spending this month"
        />
      </section>

      <section className="charts-grid">
        <article className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Daily Spending Velocity</h2>
              <p className="card-subtitle">Day-by-day outflow in {monthShortLabel}</p>
            </div>
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrend} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
                <defs>
                  <linearGradient id="dailySpendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#354FA5" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#7195E0" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F5" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#515E82', fontSize: 11 }}
                  axisLine={{ stroke: '#E2E8F5' }}
                  tickLine={false}
                  interval={2}
                />
                <YAxis
                  tickFormatter={formatCompactINR}
                  tick={{ fill: '#7682A3', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={58}
                />
                <Tooltip content={<DailyTooltip monthLabel={monthShortLabel} />} />
                <Area
                  type="monotone"
                  dataKey="total"
                  stroke="#202B68"
                  strokeWidth={2.4}
                  fill="url(#dailySpendFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Category Breakdown</h2>
              <p className="card-subtitle">{formatMonthLabel(selectedMonthKey)}</p>
            </div>
          </div>
          <CategoryPieChart breakdown={summary.breakdown} />
        </article>
      </section>

      <section className="charts-grid">
        <article className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">6-Month Comparison</h2>
              <p className="card-subtitle">Rolling window ending {monthShortLabel}</p>
            </div>
          </div>
          <MonthlyTrendChart data={sixMonthTrend} selectedMonthKey={selectedMonthKey} />
        </article>

        <article className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Largest Expenses</h2>
              <p className="card-subtitle">Top transactions in {monthShortLabel}</p>
            </div>
          </div>

          {topExpenses.length === 0 ? (
            <EmptyState
              title="No expenses this month"
              description={`No transactions were logged in ${formatMonthLabel(selectedMonthKey)}.`}
            />
          ) : (
            <div className="analytics-top-list">
              {topExpenses.map((exp) => (
                <div key={exp.id} className="analytics-top-row">
                  <div className="analytics-top-left">
                    <span className="analytics-top-note">
                      {exp.note || 'Untitled expense'}
                    </span>
                    <div className="analytics-top-meta">
                      <CategoryBadge category={categoriesById.get(exp.categoryId)} />
                      <span>{formatDisplayDate(exp.date)}</span>
                    </div>
                  </div>
                  <span className="td-amount">{formatINR(exp.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>
    </>
  );
}
