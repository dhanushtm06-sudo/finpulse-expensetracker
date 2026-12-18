const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const LONG_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function pad2(value) {
  return String(value).padStart(2, '0');
}

/**
 * Returns today's local date in YYYY-MM-DD format.
 */
export function getTodayISO(referenceDate = new Date()) {
  const year = referenceDate.getFullYear();
  const month = pad2(referenceDate.getMonth() + 1);
  const day = pad2(referenceDate.getDate());
  return `${year}-${month}-${day}`;
}

/**
 * Returns current local month in YYYY-MM format.
 */
export function getCurrentMonthKey(referenceDate = new Date()) {
  const year = referenceDate.getFullYear();
  const month = pad2(referenceDate.getMonth() + 1);
  return `${year}-${month}`;
}

/**
 * Validates that a string is a real YYYY-MM-DD calendar date.
 */
export function isValidISODate(dateStr) {
  if (typeof dateStr !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

/**
 * Extracts YYYY-MM from a valid YYYY-MM-DD string.
 */
export function getMonthKey(dateStr) {
  if (typeof dateStr !== 'string' || dateStr.length < 7) return '';
  return dateStr.slice(0, 7);
}

/**
 * Shifts a YYYY-MM month key by deltaMonths (positive or negative).
 */
export function shiftMonthKey(monthKey, deltaMonths) {
  const [yearStr, monthStr] = String(monthKey).split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!Number.isInteger(year) || !Number.isInteger(month)) {
    return getCurrentMonthKey();
  }
  const shifted = new Date(year, month - 1 + deltaMonths, 1);
  return `${shifted.getFullYear()}-${pad2(shifted.getMonth() + 1)}`;
}

/**
 * Returns an ordered array (oldest to newest) of N YYYY-MM keys ending at anchorMonthKey.
 */
export function getLastNMonthKeys(anchorMonthKey, count = 6) {
  const keys = [];
  for (let offset = -(count - 1); offset <= 0; offset += 1) {
    keys.push(shiftMonthKey(anchorMonthKey, offset));
  }
  return keys;
}

/**
 * Formats a YYYY-MM-DD date string for display, e.g. "18 Dec 2026".
 */
export function formatDisplayDate(dateStr) {
  if (!isValidISODate(dateStr)) return 'Invalid date';
  const [year, month, day] = dateStr.split('-').map(Number);
  return `${pad2(day)} ${SHORT_MONTHS[month - 1]} ${year}`;
}

/**
 * Formats a YYYY-MM month key as "December 2026", "Dec 2026", or "Dec".
 */
export function formatMonthLabel(monthKey, variant = 'long') {
  const [yearStr, monthStr] = String(monthKey).split('-');
  const monthIdx = Number(monthStr) - 1;
  if (monthIdx < 0 || monthIdx > 11) return monthKey;

  if (variant === 'shortOnly') {
    return SHORT_MONTHS[monthIdx];
  }
  if (variant === 'short') {
    return `${SHORT_MONTHS[monthIdx]} ${yearStr}`;
  }
  return `${LONG_MONTHS[monthIdx]} ${yearStr}`;
}

/**
 * Returns number of days in a YYYY-MM month.
 */
export function getDaysInMonth(monthKey) {
  const [year, month] = String(monthKey).split('-').map(Number);
  if (!Number.isInteger(year) || !Number.isInteger(month)) return 30;
  return new Date(year, month, 0).getDate();
}

export function getMonthOptions() {
  return LONG_MONTHS.map((label, idx) => ({
    value: pad2(idx + 1),
    label,
  }));
}

export function getYearOptions(expenses = [], anchorYear = new Date().getFullYear()) {
  const years = new Set([anchorYear - 1, anchorYear, anchorYear + 1]);
  for (const exp of expenses) {
    if (typeof exp?.date === 'string' && /^\d{4}/.test(exp.date)) {
      years.add(Number(exp.date.slice(0, 4)));
    }
  }
  return Array.from(years)
    .filter((y) => Number.isInteger(y) && y >= 2000 && y <= 2100)
    .sort((a, b) => b - a);
}
