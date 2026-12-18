import { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  Download,
  IndianRupee,
  Info,
  Plus,
  Receipt,
  Tags,
  TrendingUp,
} from 'lucide-react';
import CategoryPieChart from '../components/CategoryPieChart';
import ExpenseTable from '../components/ExpenseTable';
import MonthSelector from '../components/MonthSelector';
import MonthlyTrendChart from '../components/MonthlyTrendChart';
import SummaryCard from '../components/SummaryCard';
import { computeMonthlySummary, computeMonthlyTrend } from '../utils/analytics';
import { formatINR } from '../utils/currency';
import { formatMonthLabel, getMonthKey } from '../utils/dateUtils';

export default function Dashboard({
  expenses,
  categories,
  categoriesById,
  selectedMonthKey,
  onSelectMonth,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
  onNavigate,
  onExportMonthCsv,
  onClearSampleExpenses,
}) {
  const summary = useMemo(
    () => computeMonthlySummary(expenses, categories, selectedMonthKey),
    [expenses, categories, selectedMonthKey]
  );

  const trendData = useMemo(
    () => computeMonthlyTrend(expenses, selectedMonthKey, 6),
    [expenses, selectedMonthKey]
  );

  const recentTransactions = useMemo(() => {
    const sorted = [...expenses].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });
    return sorted.slice(0, 6);
  }, [expenses]);

  const monthExpensesCount = useMemo(
    () => expenses.filter((exp) => getMonthKey(exp.date) === selectedMonthKey).length,
    [expenses, selectedMonthKey]
  );

  const sampleCount = useMemo(
    () => expenses.filter((exp) => exp.isSample).length,
    [expenses]
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Financial Overview</h1>
          <p className="page-subtitle">
            Track spending, monitor category trends, and stay on top of your budget for{' '}
            {formatMonthLabel(selectedMonthKey)}.
          </p>
        </div>
        <div className="page-header-controls">
          <MonthSelector
            selectedMonthKey={selectedMonthKey}
            onChange={onSelectMonth}
            expenses={expenses}
          />
        </div>
      </div>

      {sampleCount > 0 && (
        <div className="sample-banner" role="note">
          <div className="sample-banner-info">
            <Info size={18} aria-hidden="true" />
            <span>
              Showing <strong>{sampleCount}</strong> pre-loaded sample transactions so you can
              explore charts right away. You can edit, delete, or clear them anytime.
            </span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClearSampleExpenses}
          >
            Remove Sample Data
          </button>
        </div>
      )}

      <section className="summary-grid" aria-label="Monthly summary statistics">
        <SummaryCard
          title="Total Expenses"
          value={formatINR(summary.total)}
          icon={IndianRupee}
          change={summary.totalChange}
        />
        <SummaryCard
          title="Transactions"
          value={String(summary.count)}
          icon={Receipt}
          change={summary.countChange}
        />
        <SummaryCard
          title="Average Expense"
          value={formatINR(summary.average)}
          icon={TrendingUp}
          change={summary.averageChange}
        />
        <SummaryCard
          title="Top Category"
          value={summary.highestCategory ? summary.highestCategory.name : 'No spend'}
          icon={Award}
          subtitle={
            summary.highestCategory
              ? `${formatINR(summary.highestCategory.amount)} (${summary.highestCategory.percentage.toFixed(1)}% of spend)`
              : `No transactions in ${formatMonthLabel(selectedMonthKey, 'short')}`
          }
        />
      </section>

      <section className="quick-actions-bar" aria-label="Quick actions">
        <div className="quick-actions-copy">
          <h2>Quick Actions</h2>
          <p>Log a new expense, download reports, or organize your spending categories.</p>
        </div>
        <div className="quick-actions-buttons">
          <button type="button" className="btn btn-light-solid" onClick={onAddExpense}>
            <Plus size={16} aria-hidden="true" />
            <span>Add Expense</span>
          </button>
          <button
            type="button"
            className="btn btn-light"
            onClick={onExportMonthCsv}
            disabled={monthExpensesCount === 0}
          >
            <Download size={16} aria-hidden="true" />
            <span>Export Month CSV</span>
          </button>
          <button
            type="button"
            className="btn btn-light"
            onClick={() => onNavigate('categories')}
          >
            <Tags size={16} aria-hidden="true" />
            <span>Manage Categories</span>
          </button>
        </div>
      </section>

      <section className="charts-grid" aria-label="Spending charts">
        <article className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Monthly Spending Trend</h2>
              <p className="card-subtitle">
                Last 6 months ending {formatMonthLabel(selectedMonthKey, 'short')}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('analytics')}
            >
              <span>Deep Dive</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
          <MonthlyTrendChart data={trendData} selectedMonthKey={selectedMonthKey} />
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

      <section className="dashboard-lower-grid" aria-label="Recent transactions">
        <article className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Transactions</h2>
              <p className="card-subtitle">Latest activity across all months</p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('transactions')}
            >
              <span>View All Transactions</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>

          <ExpenseTable
            expenses={recentTransactions}
            categoriesById={categoriesById}
            onEdit={onEditExpense}
            onDelete={onDeleteExpense}
            emptyTitle="No expenses recorded yet"
            emptyDescription="Click Add Expense to record your first transaction."
            emptyAction={
              <button type="button" className="btn btn-primary" onClick={onAddExpense}>
                <Plus size={16} aria-hidden="true" />
                <span>Add Expense</span>
              </button>
            }
          />
        </article>
      </section>
    </>
  );
}
