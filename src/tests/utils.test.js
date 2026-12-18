import { describe, expect, it } from 'vitest';
import { formatCompactINR, formatINR } from '../utils/currency';
import {
  formatDisplayDate,
  getLastNMonthKeys,
  isValidISODate,
  shiftMonthKey,
} from '../utils/dateUtils';

describe('currency utilities', () => {
  it('formats INR using Indian numbering system and handles invalid numbers', () => {
    expect(formatINR(2370)).toBe('₹2,370.00');
    expect(formatINR(125000.5)).toBe('₹1,25,000.50');
    expect(formatINR(NaN)).toBe('₹0.00');
    expect(formatINR(null)).toBe('₹0.00');
    expect(formatCompactINR(150000)).toBe('₹1.5L');
    expect(formatCompactINR(2500)).toBe('₹2.5k');
  });
});

describe('date utilities', () => {
  it('validates real calendar YYYY-MM-DD dates and rejects impossible dates', () => {
    expect(isValidISODate('2026-12-18')).toBe(true);
    expect(isValidISODate('2024-02-29')).toBe(true);
    expect(isValidISODate('2026-02-29')).toBe(false);
    expect(isValidISODate('2026-13-01')).toBe(false);
    expect(formatDisplayDate('2026-12-18')).toBe('18 Dec 2026');
  });

  it('shifts month keys and builds continuous N-month ranges across year boundaries', () => {
    expect(shiftMonthKey('2026-01', -1)).toBe('2025-12');
    expect(shiftMonthKey('2026-12', 1)).toBe('2027-01');
    expect(getLastNMonthKeys('2026-02', 4)).toEqual([
      '2025-11',
      '2025-12',
      '2026-01',
      '2026-02',
    ]);
  });
});
