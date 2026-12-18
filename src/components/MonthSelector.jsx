import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getMonthOptions, getYearOptions, shiftMonthKey } from '../utils/dateUtils';

export default function MonthSelector({ selectedMonthKey, onChange, expenses }) {
  const [yearStr, monthStr] = selectedMonthKey.split('-');
  const currentYear = Number(yearStr) || new Date().getFullYear();

  const monthOptions = getMonthOptions();
  const yearOptions = getYearOptions(expenses, currentYear);

  const handleMonthChange = (e) => {
    onChange(`${yearStr}-${e.target.value}`);
  };

  const handleYearChange = (e) => {
    onChange(`${e.target.value}-${monthStr}`);
  };

  return (
    <div className="month-selector-bar" role="group" aria-label="Select reporting month and year">
      <button
        type="button"
        className="month-nav-btn"
        onClick={() => onChange(shiftMonthKey(selectedMonthKey, -1))}
        aria-label="Previous month"
        title="Previous month"
      >
        <ChevronLeft size={16} aria-hidden="true" />
      </button>

      <label htmlFor="selector-month" className="sr-only">
        Month
      </label>
      <select
        id="selector-month"
        className="month-selector-select"
        value={monthStr}
        onChange={handleMonthChange}
      >
        {monthOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <label htmlFor="selector-year" className="sr-only">
        Year
      </label>
      <select
        id="selector-year"
        className="month-selector-select"
        value={yearStr}
        onChange={handleYearChange}
      >
        {yearOptions.map((year) => (
          <option key={year} value={String(year)}>
            {year}
          </option>
        ))}
      </select>

      <button
        type="button"
        className="month-nav-btn"
        onClick={() => onChange(shiftMonthKey(selectedMonthKey, 1))}
        aria-label="Next month"
        title="Next month"
      >
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
