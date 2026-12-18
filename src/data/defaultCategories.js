export const STORAGE_KEYS = {
  EXPENSES: 'expenseTracker.expenses.v1',
  CATEGORIES: 'expenseTracker.categories.v1',
  SETTINGS: 'expenseTracker.settings.v1',
};

export const CATEGORY_COLOR_PALETTE = [
  '#354FA5',
  '#0EA5E9',
  '#6366F1',
  '#8B5CF6',
  '#EC4899',
  '#F59E0B',
  '#10B981',
  '#EF4444',
  '#14B8A6',
  '#64748B',
];

export const DEFAULT_CATEGORIES = [
  { id: 'cat-food', name: 'Food', color: '#354FA5' },
  { id: 'cat-transport', name: 'Transport', color: '#0EA5E9' },
  { id: 'cat-bills', name: 'Bills', color: '#6366F1' },
  { id: 'cat-shopping', name: 'Shopping', color: '#8B5CF6' },
  { id: 'cat-entertainment', name: 'Entertainment', color: '#F59E0B' },
  { id: 'cat-other', name: 'Other', color: '#64748B' },
];
