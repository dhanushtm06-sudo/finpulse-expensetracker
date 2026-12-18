import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { getTodayISO } from '../utils/dateUtils';
import { MAX_NOTE_LENGTH, validateExpenseInput } from '../utils/validation';

export default function ExpenseForm({
  isOpen,
  categories,
  initialExpense,
  onSave,
  onClose,
}) {
  const isEditing = Boolean(initialExpense);
  const amountInputRef = useRef(null);
  const submitLockRef = useRef(false);

  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    submitLockRef.current = false;
    setIsSubmitting(false);
    setErrors({});

    if (initialExpense) {
      setAmount(String(initialExpense.amount ?? ''));
      const hasValidCat = categories.some((c) => c.id === initialExpense.categoryId);
      setCategoryId(hasValidCat ? initialExpense.categoryId : categories[0]?.id || '');
      setDate(initialExpense.date || getTodayISO());
      setNote(initialExpense.note || '');
    } else {
      setAmount('');
      setCategoryId(categories[0]?.id || '');
      setDate(getTodayISO());
      setNote('');
    }

    const timer = setTimeout(() => {
      amountInputRef.current?.focus();
    }, 30);
    return () => clearTimeout(timer);
  }, [isOpen, initialExpense, categories]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    const validation = validateExpenseInput({ amount, categoryId, date, note }, categories);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      onSave(validation.sanitized, initialExpense?.id || null);
      onClose();
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const noteLength = note.length;

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-form-title"
      >
        <div className="modal-header">
          <h2 id="expense-form-title" className="modal-title">
            {isEditing ? 'Edit Expense' : 'Add Expense'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close expense form"
          >
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            <div className="form-field">
              <label htmlFor="expense-amount" className="form-label">
                Amount (INR)
              </label>
              <input
                ref={amountInputRef}
                id="expense-amount"
                type="number"
                step="0.01"
                min="0.01"
                inputMode="decimal"
                placeholder="e.g. 450.00"
                className={`form-input ${errors.amount ? 'invalid' : ''}`}
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  clearError('amount');
                }}
                aria-invalid={Boolean(errors.amount)}
                aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
              />
              {errors.amount && (
                <span id="expense-amount-error" className="field-error" role="alert">
                  {errors.amount}
                </span>
              )}
            </div>

            <div className="form-grid-two">
              <div className="form-field">
                <label htmlFor="expense-category" className="form-label">
                  Category
                </label>
                <select
                  id="expense-category"
                  className={`form-select ${errors.categoryId ? 'invalid' : ''}`}
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    clearError('categoryId');
                  }}
                  aria-invalid={Boolean(errors.categoryId)}
                  aria-describedby={errors.categoryId ? 'expense-category-error' : undefined}
                >
                  {categories.length === 0 ? (
                    <option value="">No categories available</option>
                  ) : (
                    categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))
                  )}
                </select>
                {errors.categoryId && (
                  <span id="expense-category-error" className="field-error" role="alert">
                    {errors.categoryId}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="expense-date" className="form-label">
                  Date
                </label>
                <input
                  id="expense-date"
                  type="date"
                  className={`form-input ${errors.date ? 'invalid' : ''}`}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    clearError('date');
                  }}
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={errors.date ? 'expense-date-error' : undefined}
                />
                {errors.date && (
                  <span id="expense-date-error" className="field-error" role="alert">
                    {errors.date}
                  </span>
                )}
              </div>
            </div>

            <div className="form-field">
              <div className="form-label-row">
                <label htmlFor="expense-note" className="form-label">
                  Note (optional)
                </label>
                <span className={`char-counter ${noteLength > MAX_NOTE_LENGTH ? 'over' : ''}`}>
                  {noteLength}/{MAX_NOTE_LENGTH}
                </span>
              </div>
              <textarea
                id="expense-note"
                placeholder="Add a short description, e.g. Weekly groceries"
                className={`form-textarea ${errors.note ? 'invalid' : ''}`}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  clearError('note');
                }}
                aria-invalid={Boolean(errors.note)}
                aria-describedby={errors.note ? 'expense-note-error' : undefined}
              />
              {errors.note && (
                <span id="expense-note-error" className="field-error" role="alert">
                  {errors.note}
                </span>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isEditing ? 'Update Expense' : 'Save Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
