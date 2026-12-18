import { Pencil, Trash2 } from 'lucide-react';
import CategoryBadge from './CategoryBadge';
import EmptyState from './EmptyState';
import { formatINR } from '../utils/currency';
import { formatDisplayDate } from '../utils/dateUtils';

export default function ExpenseTable({
  expenses,
  categoriesById,
  onEdit,
  onDelete,
  emptyTitle = 'No transactions found',
  emptyDescription = 'Add an expense or adjust your filters to see transactions here.',
  emptyAction = null,
}) {
  if (!expenses || expenses.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="table-responsive">
      <table className="expense-table">
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Description</th>
            <th scope="col">Category</th>
            <th scope="col" className="th-numeric">
              Amount
            </th>
            <th scope="col" className="th-numeric">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => {
            const category = categoriesById.get(expense.categoryId);
            return (
              <tr key={expense.id}>
                <td className="td-date">{formatDisplayDate(expense.date)}</td>
                <td className="td-note">
                  {expense.note ? (
                    <span>{expense.note}</span>
                  ) : (
                    <span className="note-muted">No description</span>
                  )}
                  {expense.isSample && <span className="sample-tag">Sample</span>}
                </td>
                <td>
                  <CategoryBadge category={category} />
                </td>
                <td className="td-numeric td-amount">{formatINR(expense.amount)}</td>
                <td className="td-numeric">
                  <div className="table-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onEdit(expense)}
                      aria-label={`Edit expense ${expense.note || formatDisplayDate(expense.date)}`}
                      title="Edit expense"
                    >
                      <Pencil size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn-danger"
                      onClick={() => onDelete(expense)}
                      aria-label={`Delete expense ${expense.note || formatDisplayDate(expense.date)}`}
                      title="Delete expense"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
