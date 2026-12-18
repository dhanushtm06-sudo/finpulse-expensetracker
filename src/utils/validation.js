import { isValidISODate } from './dateUtils';

export const MAX_NOTE_LENGTH = 120;
export const MAX_CATEGORY_NAME_LENGTH = 40;
export const MAX_EXPENSE_AMOUNT = 100000000;

/**
 * Normalizes a category name by trimming ends and collapsing internal whitespace.
 */
export function normalizeCategoryName(name) {
  return String(name ?? '')
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * Validates expense form inputs and returns { isValid, errors, sanitized }.
 */
export function validateExpenseInput(input, categories = []) {
  const errors = {};

  const rawAmount = String(input?.amount ?? '').trim();
  const parsedAmount = Number(rawAmount);

  if (rawAmount === '') {
    errors.amount = 'Please enter an expense amount.';
  } else if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    errors.amount = 'Amount must be a valid number greater than zero.';
  } else if (parsedAmount > MAX_EXPENSE_AMOUNT) {
    errors.amount = 'Amount exceeds the maximum allowed value.';
  }

  const categoryId = String(input?.categoryId ?? '').trim();
  const categoryExists = categories.some((cat) => cat.id === categoryId);
  if (!categoryId) {
    errors.categoryId = 'Please select a category.';
  } else if (!categoryExists) {
    errors.categoryId = 'Selected category no longer exists.';
  }

  const date = String(input?.date ?? '').trim();
  if (!date) {
    errors.date = 'Please choose an expense date.';
  } else if (!isValidISODate(date)) {
    errors.date = 'Please enter a valid calendar date (YYYY-MM-DD).';
  }

  const note = String(input?.note ?? '');
  const trimmedNote = note.trim();
  if (note.length > MAX_NOTE_LENGTH) {
    errors.note = `Note cannot exceed ${MAX_NOTE_LENGTH} characters.`;
  }

  const isValid = Object.keys(errors).length === 0;
  return {
    isValid,
    errors,
    sanitized: isValid
      ? {
          amount: Math.round(parsedAmount * 100) / 100,
          categoryId,
          date,
          note: trimmedNote,
        }
      : null,
  };
}

/**
 * Validates category form inputs and prevents empty or duplicate names (case/space insensitive).
 */
export function validateCategoryInput(input, categories = [], editingId = null) {
  const errors = {};
  const normalizedName = normalizeCategoryName(input?.name);

  if (!normalizedName) {
    errors.name = 'Category name cannot be empty.';
  } else if (normalizedName.length > MAX_CATEGORY_NAME_LENGTH) {
    errors.name = `Category name cannot exceed ${MAX_CATEGORY_NAME_LENGTH} characters.`;
  } else {
    const duplicate = categories.some(
      (cat) =>
        cat.id !== editingId &&
        normalizeCategoryName(cat.name).toLowerCase() === normalizedName.toLowerCase()
    );
    if (duplicate) {
      errors.name = 'A category with this name already exists.';
    }
  }

  const color = String(input?.color ?? '').trim();
  if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
    errors.color = 'Please choose a valid hex color.';
  }

  const isValid = Object.keys(errors).length === 0;
  return {
    isValid,
    errors,
    sanitized: isValid
      ? {
          name: normalizedName,
          color: color.toUpperCase(),
        }
      : null,
  };
}
