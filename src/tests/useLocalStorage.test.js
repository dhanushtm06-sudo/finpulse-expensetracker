import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidExpenseArray, sanitizeExpenses } from '../data/storageSchemas';
import { useLocalStorage } from '../hooks/useLocalStorage';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function mountHook(hookFn) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  const result = { current: null };

  function TestHarness() {
    result.current = hookFn();
    return null;
  }

  act(() => {
    root.render(createElement(TestHarness));
  });

  return {
    result,
    unmount: () => {
      act(() => {
        root.unmount();
      });
      container.remove();
    },
  };
}

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => {
      store.set(String(key), String(value));
    },
    removeItem: (key) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
}

describe('useLocalStorage', () => {
  const cleanups = [];

  beforeEach(() => {
    const memoryStorage = createMemoryStorage();
    Object.defineProperty(window, 'localStorage', {
      value: memoryStorage,
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    while (cleanups.length > 0) {
      cleanups.pop()();
    }
  });

  it('initializes with default value when key is missing and persists updates', () => {
    const { result, unmount } = mountHook(() =>
      useLocalStorage('test.expenses.v1', [{ id: '1', amount: 100 }])
    );
    cleanups.push(unmount);

    expect(result.current[0]).toEqual([{ id: '1', amount: 100 }]);
    expect(JSON.parse(window.localStorage.getItem('test.expenses.v1'))).toEqual([
      { id: '1', amount: 100 },
    ]);

    act(() => {
      result.current[1]([{ id: '1', amount: 250 }]);
    });

    expect(result.current[0]).toEqual([{ id: '1', amount: 250 }]);
    expect(JSON.parse(window.localStorage.getItem('test.expenses.v1'))).toEqual([
      { id: '1', amount: 250 },
    ]);
  });

  it('preserves empty array [] across reloads without re-seeding defaults', () => {
    window.localStorage.setItem('test.expenses.v1', '[]');
    const factory = vi.fn(() => [{ id: 'sample', amount: 500 }]);

    const { result, unmount } = mountHook(() => useLocalStorage('test.expenses.v1', factory));
    cleanups.push(unmount);

    expect(result.current[0]).toEqual([]);
    expect(factory).not.toHaveBeenCalled();
  });

  it('recovers gracefully from malformed JSON in localStorage', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    window.localStorage.setItem('test.corrupt.v1', '{not valid json');

    const { result, unmount } = mountHook(() =>
      useLocalStorage('test.corrupt.v1', [], {
        validate: isValidExpenseArray,
        sanitize: sanitizeExpenses,
      })
    );
    cleanups.push(unmount);

    expect(result.current[0]).toEqual([]);
    warnSpy.mockRestore();
  });
});
