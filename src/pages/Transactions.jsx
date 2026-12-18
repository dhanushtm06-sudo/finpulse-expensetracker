import { useMemo, useState } from 'react';
import { Download, Plus, RotateCcw } from 'lucide-react';
import ExpenseTable from '../components/ExpenseTable';
import { formatINR } from '../utils/currency';

export default function Transactions({
  expenses,
  categories,
  categoriesById,
  searchQuery,
  onSearchChange,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
  onExportFilteredCsv,
  onExportAllCsv,
}) {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');

  const filteredExpenses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = expenses.filter((exp) => {
      if (categoryFilter !== 'all' && exp.categoryId !== categoryFilter) {
        return false;
      }
      if (fromDate && exp.date < fromDate) {
        return false;
      }
      if (toDate && exp.date > toDate) {
        return false;
      }
      if (query) {
        const noteText = (exp.note || '').toLowerCase();
        const catName = (categoriesById.get(exp.categoryId)?.name || 'uncategorized').toLowerCase();
        if (!noteText.includes(query) && !catName.includes(query)) {
          return false;
        }
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'date-asc') {
        return a.date.localeCompare(b.date) || String(a.createdAt).localeCompare(String(b.createdAt));
      }
      if (sortBy === 'amount-desc') {
        return Number(b.amount) - Number(a.amount) || b.date.localeCompare(a.date);
      }
      if (sortBy === 'amount-asc') {
        return Number(a.amount) - Number(b.amount) || b.date.localeCompare(a.date);
      }
      // Default: date-desc
      return b.date.localeCompare(a.date) || String(b.createdAt).localeCompare(String(a.createdAt));
    });
  }, [expenses, categoriesById, searchQuery, categoryFilter, fromDate, toDate, sortBy]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0),
    [filteredExpenses]
  );

  const hasActiveFilters = Boolean(
    searchQuery.trim() || categoryFilter !== 'all' || fromDate || toDate || sortBy !== 'date-desc'
  );

  const handleResetFilters = () => {
    onSearchChange('');
    setCategoryFilter('all');
    setFromDate('');
    setToDate('');
    setSortBy('date-desc');
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle">
            Search, filter, edit, and export your complete expense history.
          </p>
        </div>
        <div className="page-header-controls">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onExportFilteredCsv(filteredExpenses)}
            disabled={filteredExpenses.length === 0}
          >
            <Download size={16} aria-hidden="true" />
            <span>Export Filtered CSV</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onExportAllCsv}
            disabled={expenses.length === 0}
          >
            <Download size={16} aria-hidden="true" />
            <span>Export All CSV</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={onAddExpense}>
            <Plus size={16} aria-hidden="true" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      <section className="card">
        <div className="filter-bar" role="search" aria-label="Filter transactions">
          <div className="form-field">
            <label htmlFor="tx-search" className="form-label">
              Search
            </label>
            <input
              id="tx-search"
              type="search"
              className="form-input"
              placeholder="Note or category..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="tx-category" className="form-label">
              Category
            </label>
            <select
              id="tx-category"
              className="form-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="tx-from-date" className="form-label">
              From Date
            </label>
            <input
              id="tx-from-date"
              type="date"
              className="form-input"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="tx-to-date" className="form-label">
              To Date
            </label>
            <input
              id="tx-to-date"
              type="date"
              className="form-input"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="tx-sort" className="form-label">
              Sort By
            </label>
            <select
              id="tx-sort"
              className="form-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="date-desc">Date (Newest first)</option>
              <option value="date-asc">Date (Oldest first)</option>
              <option value="amount-desc">Amount (Highest first)</option>
              <option value="amount-asc">Amount (Lowest first)</option>
            </select>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleResetFilters}
            disabled={!hasActiveFilters}
            title="Reset all filters"
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="card-header">
          <p className="card-subtitle">
            Showing <strong>{filteredExpenses.length}</strong> of{' '}
            <strong>{expenses.length}</strong> transactions &bull; Filtered Total:{' '}
            <strong>{formatINR(filteredTotal)}</strong>
          </p>
        </div>

        <ExpenseTable
          expenses={filteredExpenses}
          categoriesById={categoriesById}
          onEdit={onEditExpense}
          onDelete={onDeleteExpense}
          emptyTitle={
            expenses.length === 0 ? 'No transactions recorded yet' : 'No matching transactions'
          }
          emptyDescription={
            expenses.length === 0
              ? 'Start by adding your first expense.'
              : 'Try adjusting your search term, category, or date range.'
          }
          emptyAction={
            expenses.length === 0 ? (
              <button type="button" className="btn btn-primary" onClick={onAddExpense}>
                <Plus size={16} aria-hidden="true" />
                <span>Add Expense</span>
              </button>
            ) : (
              <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
                <RotateCcw size={15} aria-hidden="true" />
                <span>Clear Filters</span>
              </button>
            )
          }
        />
      </section>
    </>
  );
}
