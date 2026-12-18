import { Calendar, Menu, Plus, Search, X } from 'lucide-react';
import { formatMonthLabel } from '../utils/dateUtils';

export default function Navbar({
  selectedMonthKey,
  searchQuery,
  onSearchChange,
  onAddExpense,
  onOpenMenu,
}) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <span className="topbar-brand-mobile">FinPulse</span>

        <div className="month-pill" title="Active reporting month">
          <Calendar size={15} aria-hidden="true" />
          <span>{formatMonthLabel(selectedMonthKey)}</span>
        </div>
      </div>

      <div className="topbar-actions">
        <div className="topbar-search">
          <Search size={16} className="topbar-search-icon" aria-hidden="true" />
          <label htmlFor="global-expense-search" className="sr-only">
            Search transactions by note or category
          </label>
          <input
            id="global-expense-search"
            type="search"
            className="topbar-search-input"
            placeholder="Search notes or categories..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="topbar-search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <button type="button" className="btn btn-primary" onClick={onAddExpense}>
          <Plus size={17} aria-hidden="true" />
          <span>Add Expense</span>
        </button>
      </div>
    </header>
  );
}
