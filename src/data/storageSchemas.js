import { DEFAULT_CATEGORIES } from './defaultCategories';
import { isValidISODate } from '../utils/dateUtils';
import { MAX_NOTE_LENGTH, normalizeCategoryName } from '../utils/validation';

export function isValidCategoryArray(data) {
  return Array.isArray(data);
}

export function sanitizeCategories(data) {
  if (!Array.isArray(data) || data.length === 0) {
    return DEFAULT_CATEGORIES;
  }

  const seenIds = new Set();
  const seenNames = new Set();
  const cleaned = [];

  for (const item of data) {
    if (!item || typeof item !== 'object') continue;
    const id = String(item.id ?? '').trim();
    const name = normalizeCategoryName(item.name);
    const color = /^#[0-9A-Fa-f]{6}$/.test(String(item.color ?? ''))
      ? String(item.color).toUpperCase()
      : '#354FA5';

    if (!id || !name || seenIds.has(id) || seenNames.has(name.toLowerCase())) {
      continue;
    }

    seenIds.add(id);
    seenNames.add(name.toLowerCase());
    cleaned.push({ id, name, color });
  }

  return cleaned.length > 0 ? cleaned : DEFAULT_CATEGORIES;
}

export function isValidExpenseArray(data) {
  return Array.isArray(data);
}

export function sanitizeExpenses(data) {
  if (!Array.isArray(data)) return [];

  const seenIds = new Set();
  const cleaned = [];

  for (const item of data) {
    if (!item || typeof item !== 'object') continue;
    const id = String(item.id ?? '').trim();
    const amount = Number(item.amount);
    const categoryId = String(item.categoryId ?? '').trim();
    const date = String(item.date ?? '').trim();
    const note = String(item.note ?? '').trim().slice(0, MAX_NOTE_LENGTH);
    const createdAt =
      typeof item.createdAt === 'string' && item.createdAt.trim()
        ? item.createdAt
        : new Date().toISOString();

    if (!id || seenIds.has(id)) continue;
    if (!Number.isFinite(amount) || amount <= 0) continue;
    if (!categoryId || !isValidISODate(date)) continue;

    seenIds.add(id);
    cleaned.push({
      id,
      amount: Math.round(amount * 100) / 100,
      categoryId,
      date,
      note,
      createdAt,
      ...(item.isSample ? { isSample: true } : {}),
    });
  }

  return cleaned;
}
