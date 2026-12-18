import { describe, expect, it } from 'vitest';
import { DEFAULT_CATEGORIES } from '../data/defaultCategories';
import {
  MAX_NOTE_LENGTH,
  normalizeCategoryName,
  validateCategoryInput,
  validateExpenseInput,
} from '../utils/validation';

describe('validateExpenseInput', () => {
  it('accepts valid expense inputs and sanitizes values', () => {
    const result = validateExpenseInput(
      {
        amount: '245.556',
        categoryId: 'cat-food',
        date: '2026-12-18',
        note: '  Lunch with team  ',
      },
      DEFAULT_CATEGORIES
    );

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
    expect(result.sanitized).toEqual({
      amount: 245.56,
      categoryId: 'cat-food',
      date: '2026-12-18',
      note: 'Lunch with team',
    });
  });

  it('rejects zero, negative, empty, and non-numeric amounts', () => {
    for (const badAmount of ['', '0', '-50', 'abc', 'Infinity']) {
      const res = validateExpenseInput(
        {
          amount: badAmount,
          categoryId: 'cat-food',
          date: '2026-12-18',
          note: '',
        },
        DEFAULT_CATEGORIES
      );
      expect(res.isValid).toBe(false);
      expect(res.errors.amount).toBeTruthy();
    }
  });

  it('rejects unknown category IDs and invalid calendar dates', () => {
    const res = validateExpenseInput(
      {
        amount: '100',
        categoryId: 'cat-missing',
        date: '2026-02-30',
        note: 'Test',
      },
      DEFAULT_CATEGORIES
    );
    expect(res.isValid).toBe(false);
    expect(res.errors.categoryId).toBeTruthy();
    expect(res.errors.date).toBeTruthy();
  });

  it('rejects notes longer than 120 characters', () => {
    const longNote = 'a'.repeat(MAX_NOTE_LENGTH + 1);
    const res = validateExpenseInput(
      {
        amount: '100',
        categoryId: 'cat-food',
        date: '2026-12-18',
        note: longNote,
      },
      DEFAULT_CATEGORIES
    );
    expect(res.isValid).toBe(false);
    expect(res.errors.note).toContain('120');
  });
});

describe('validateCategoryInput', () => {
  it('normalizes extra spaces and prevents case-insensitive duplicates', () => {
    expect(normalizeCategoryName('  Fast   Food  ')).toBe('Fast Food');

    const dupResult = validateCategoryInput(
      { name: '  fOoD ', color: '#123456' },
      DEFAULT_CATEGORIES
    );
    expect(dupResult.isValid).toBe(false);
    expect(dupResult.errors.name).toMatch(/already exists/i);
  });

  it('allows updating the same category without triggering duplicate error', () => {
    const res = validateCategoryInput(
      { name: 'Food', color: '#202b68' },
      DEFAULT_CATEGORIES,
      'cat-food'
    );
    expect(res.isValid).toBe(true);
    expect(res.sanitized).toEqual({ name: 'Food', color: '#202B68' });
  });

  it('rejects empty category names', () => {
    const res = validateCategoryInput({ name: '   ', color: '#354FA5' }, DEFAULT_CATEGORIES);
    expect(res.isValid).toBe(false);
    expect(res.errors.name).toBeTruthy();
  });
});
