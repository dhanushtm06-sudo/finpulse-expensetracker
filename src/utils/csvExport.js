/**
 * Escapes a single CSV field per RFC 4180 (handles commas, quotes, CR/LF).
 */
export function escapeCsvField(value) {
  if (value === null || value === undefined) {
    return '';
  }
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates a UTF-8 CSV string with columns: ID, Date, Amount, Category, Note, Created At.
 * Resolves categoryId to category name.
 */
export function buildExpensesCsv(expenses = [], categories = []) {
  const categoryMap = new Map(categories.map((cat) => [cat.id, cat.name]));
  const headers = ['ID', 'Date', 'Amount', 'Category', 'Note', 'Created At'];

  const rows = expenses.map((exp) => {
    const categoryName = categoryMap.get(exp.categoryId) || 'Uncategorized';
    const formattedAmount = Number.isFinite(Number(exp.amount))
      ? Number(exp.amount).toFixed(2)
      : '0.00';

    return [
      escapeCsvField(exp.id),
      escapeCsvField(exp.date),
      escapeCsvField(formattedAmount),
      escapeCsvField(categoryName),
      escapeCsvField(exp.note ?? ''),
      escapeCsvField(exp.createdAt ?? ''),
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\r\n');
}

/**
 * Triggers a browser download of expenses as a UTF-8 CSV file using Blob & URL APIs.
 */
export function exportExpensesToCsv(expenses = [], categories = [], filename = 'expenses.csv') {
  if (!Array.isArray(expenses) || expenses.length === 0) {
    return {
      success: false,
      error: 'No expenses available to export.',
    };
  }

  let objectUrl = null;
  try {
    const csvContent = buildExpensesCsv(expenses, categories);
    // Include UTF-8 BOM so Excel and spreadsheet tools render ₹ and Unicode properly
    const blob = new Blob(['\uFEFF' + csvContent], {
      type: 'text/csv;charset=utf-8;',
    });
    objectUrl = URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.setAttribute('download', filename);
    anchor.className = 'sr-only-download';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    return {
      success: true,
      count: expenses.length,
      filename,
    };
  } catch (err) {
    return {
      success: false,
      error: err?.message || 'Failed to generate CSV file.',
    };
  } finally {
    if (objectUrl) {
      const urlToRevoke = objectUrl;
      setTimeout(() => {
        URL.revokeObjectURL(urlToRevoke);
      }, 1000);
    }
  }
}
