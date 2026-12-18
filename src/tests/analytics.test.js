import { describe, expect, it } from 'vitest';
import { DEFAULT_CATEGORIES } from '../data/defaultCategories';
import {
  calculatePercentageChange,
  computeCategoryBreakdown,
  computeMonthlySummary,
  computeMonthlyTrend,
} from '../utils/analytics';

const SAMPLE_EXPENSES = [
  { id: '1', amount: 1000, categoryId: 'cat-food', date: '2026-12-10', note: 'Groceries' },
  { id: '2', amount: 500, categoryId: 'cat-transport', date: '2026-12-05', note: 'Metro' },
  { id: '3', amount: 1000, categoryId: 'cat-food', date: '2026-11-18', note: 'Dinner' },
  { id: '4', amount: 250, categoryId: 'cat-bills', date: '2026-09-02', note: 'Water' },
];

describe('calculatePercentageChange', () => {
  it('handles zero previous month safely without NaN or Infinity', () => {
    const res = calculatePercentageChange(500, 0);
    expect(res.direction).toBe('new');
    expect(res.percent).toBeNull();

    const bothZero = calculatePercentageChange(0, 0);
    expect(bothZero.direction).toBe('flat');
    expect(bothZero.percent).toBe(0);
  });

  it('computes accurate percentage increase and decrease', () => {
    const up = calculatePercentageChange(1500, 1000);
    expect(up.direction).toBe('up');
    expect(up.percent).toBe(50);

    const down = calculatePercentageChange(500, 1000);
    expect(down.direction).toBe('down');
    expect(down.percent).toBe(-50);
  });
});

describe('computeMonthlySummary & computeCategoryBreakdown', () => {
  it('calculates totals, averages, comparisons, and top category accurately', () => {
    const summary = computeMonthlySummary(SAMPLE_EXPENSES, DEFAULT_CATEGORIES, '2026-12');
    expect(summary.total).toBe(1500);
    expect(summary.prevTotal).toBe(1000);
    expect(summary.count).toBe(2);
    expect(summary.average).toBe(750);
    expect(summary.totalChange.percent).toBe(50);
    expect(summary.highestCategory?.id).toBe('cat-food');
    expect(summary.highestCategory?.amount).toBe(1000);
  });

  it('includes zero-spending categories gracefully in breakdown', () => {
    const breakdown = computeCategoryBreakdown(SAMPLE_EXPENSES, DEFAULT_CATEGORIES, '2026-12');
    expect(breakdown).toHaveLength(DEFAULT_CATEGORIES.length);
    const bills = breakdown.find((c) => c.id === 'cat-bills');
    expect(bills?.amount).toBe(0);
    expect(bills?.percentage).toBe(0);
  });

  it('handles empty datasets without NaN', () => {
    const summary = computeMonthlySummary([], DEFAULT_CATEGORIES, '2026-12');
    expect(summary.total).toBe(0);
    expect(summary.count).toBe(0);
    expect(summary.average).toBe(0);
    expect(summary.highestCategory).toBeNull();
  });
});

describe('computeMonthlyTrend', () => {
  it('returns 6 continuous months including zero-spending months', () => {
    const trend = computeMonthlyTrend(SAMPLE_EXPENSES, '2026-12', 6);
    expect(trend).toHaveLength(6);
    expect(trend.map((m) => m.monthKey)).toEqual([
      '2026-07',
      '2026-08',
      '2026-09',
      '2026-10',
      '2026-11',
      '2026-12',
    ]);
    expect(trend.find((m) => m.monthKey === '2026-10')?.total).toBe(0);
    expect(trend.find((m) => m.monthKey === '2026-09')?.total).toBe(250);
    expect(trend.find((m) => m.monthKey === '2026-12')?.total).toBe(1500);
  });
});
