import { describe, expect, it } from 'vitest';
import { DEFAULT_CATEGORIES } from '../data/defaultCategories';
import { buildExpensesCsv, escapeCsvField } from '../utils/csvExport';

describe('escapeCsvField', () => {
  it('escapes commas, double quotes, and newlines per RFC 4180', () => {
    expect(escapeCsvField('plain')).toBe('plain');
    expect(escapeCsvField('a, b')).toBe('"a, b"');
    expect(escapeCsvField('say "hello"')).toBe('"say ""hello"""');
    expect(escapeCsvField('line1\nline2')).toBe('"line1\nline2"');
    expect(escapeCsvField(null)).toBe('');
  });
});

describe('buildExpensesCsv', () => {
  it('outputs required header and resolves category IDs to category names', () => {
    const expenses = [
      {
        id: 'exp-1',
        date: '2026-12-18',
        amount: 2370,
        categoryId: 'cat-food',
        note: 'Dinner, "special"\nwith friends',
        createdAt: '2026-12-18T12:00:00.000Z',
      },
    ];

    const csv = buildExpensesCsv(expenses, DEFAULT_CATEGORIES);
    const lines = csv.split('\r\n');

    expect(lines[0]).toBe('ID,Date,Amount,Category,Note,Created At');
    expect(csv).toContain('exp-1,2026-12-18,2370.00,Food,"Dinner, ""special""\nwith friends",2026-12-18T12:00:00.000Z');
  });
});
