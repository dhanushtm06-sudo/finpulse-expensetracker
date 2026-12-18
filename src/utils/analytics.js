import { formatINR } from './currency';
import {
  formatMonthLabel,
  getDaysInMonth,
  getLastNMonthKeys,
  getMonthKey,
  shiftMonthKey,
} from './dateUtils';

/**
 * Safely computes percentage change between current and previous totals without division by zero.
 */
export function calculatePercentageChange(current, previous) {
  const curr = Number.isFinite(Number(current)) ? Number(current) : 0;
  const prev = Number.isFinite(Number(previous)) ? Number(previous) : 0;

  if (prev === 0 && curr === 0) {
    return {
      percent: 0,
      direction: 'flat',
      label: '0.0% vs last month',
    };
  }

  if (prev === 0 && curr > 0) {
    return {
      percent: null,
      direction: 'new',
      label: `Up from ${formatINR(0)} last month`,
    };
  }

  const rawPercent = ((curr - prev) / prev) * 100;
  const rounded = Math.round(rawPercent * 10) / 10;

  if (Math.abs(rounded) < 0.05) {
    return {
      percent: 0,
      direction: 'flat',
      label: '0.0% vs last month',
    };
  }

  const sign = rounded > 0 ? '+' : '';
  return {
    percent: rounded,
    direction: rounded > 0 ? 'up' : 'down',
    label: `${sign}${rounded.toFixed(1)}% vs last month`,
  };
}

/**
 * Aggregates spending by category for a given month, including zero-spending categories.
 */
export function computeCategoryBreakdown(expenses = [], categories = [], monthKey) {
  const monthExpenses = expenses.filter((exp) => getMonthKey(exp.date) === monthKey);
  const totalSpend = monthExpenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);

  const totalsByCategory = new Map();
  const countsByCategory = new Map();

  for (const exp of monthExpenses) {
    const amount = Number(exp.amount) || 0;
    totalsByCategory.set(exp.categoryId, (totalsByCategory.get(exp.categoryId) || 0) + amount);
    countsByCategory.set(exp.categoryId, (countsByCategory.get(exp.categoryId) || 0) + 1);
  }

  const breakdown = categories.map((cat) => {
    const amount = Math.round((totalsByCategory.get(cat.id) || 0) * 100) / 100;
    const count = countsByCategory.get(cat.id) || 0;
    const percentage = totalSpend > 0 ? Math.round((amount / totalSpend) * 1000) / 10 : 0;
    return {
      id: cat.id,
      name: cat.name,
      color: cat.color,
      amount,
      count,
      percentage,
    };
  });

  // Guard against orphan categories if storage was edited externally
  const knownIds = new Set(categories.map((c) => c.id));
  let uncategorizedAmount = 0;
  let uncategorizedCount = 0;
  for (const exp of monthExpenses) {
    if (!knownIds.has(exp.categoryId)) {
      uncategorizedAmount += Number(exp.amount) || 0;
      uncategorizedCount += 1;
    }
  }
  if (uncategorizedCount > 0) {
    const rounded = Math.round(uncategorizedAmount * 100) / 100;
    breakdown.push({
      id: 'cat-uncategorized',
      name: 'Uncategorized',
      color: '#94A3B8',
      amount: rounded,
      count: uncategorizedCount,
      percentage: totalSpend > 0 ? Math.round((rounded / totalSpend) * 1000) / 10 : 0,
    });
  }

  return breakdown.sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name));
}

/**
 * Computes monthly summary metrics and previous-month comparisons.
 */
export function computeMonthlySummary(expenses = [], categories = [], monthKey) {
  const prevMonthKey = shiftMonthKey(monthKey, -1);

  const currentExpenses = expenses.filter((exp) => getMonthKey(exp.date) === monthKey);
  const prevExpenses = expenses.filter((exp) => getMonthKey(exp.date) === prevMonthKey);

  const total =
    Math.round(currentExpenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0) * 100) /
    100;
  const prevTotal =
    Math.round(prevExpenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0) * 100) / 100;

  const count = currentExpenses.length;
  const prevCount = prevExpenses.length;

  const average = count > 0 ? Math.round((total / count) * 100) / 100 : 0;
  const prevAverage = prevCount > 0 ? Math.round((prevTotal / prevCount) * 100) / 100 : 0;

  const breakdown = computeCategoryBreakdown(expenses, categories, monthKey);
  const top = breakdown.find((item) => item.amount > 0) || null;

  return {
    monthKey,
    prevMonthKey,
    total,
    prevTotal,
    totalChange: calculatePercentageChange(total, prevTotal),
    count,
    prevCount,
    countChange: calculatePercentageChange(count, prevCount),
    average,
    prevAverage,
    averageChange: calculatePercentageChange(average, prevAverage),
    highestCategory: top,
    breakdown,
  };
}

/**
 * Computes total expenses for the last N months ending at anchorMonthKey.
 */
export function computeMonthlyTrend(expenses = [], anchorMonthKey, monthsCount = 6) {
  const monthKeys = getLastNMonthKeys(anchorMonthKey, monthsCount);
  const totalsByMonth = new Map(monthKeys.map((key) => [key, { total: 0, count: 0 }]));

  for (const exp of expenses) {
    const key = getMonthKey(exp.date);
    if (totalsByMonth.has(key)) {
      const bucket = totalsByMonth.get(key);
      bucket.total += Number(exp.amount) || 0;
      bucket.count += 1;
    }
  }

  return monthKeys.map((key) => {
    const bucket = totalsByMonth.get(key);
    return {
      monthKey: key,
      label: formatMonthLabel(key, 'short'),
      shortLabel: formatMonthLabel(key, 'shortOnly'),
      total: Math.round(bucket.total * 100) / 100,
      count: bucket.count,
    };
  });
}

/**
 * Computes day-by-day spending totals for the selected month.
 */
export function computeDailyTrend(expenses = [], monthKey) {
  const days = getDaysInMonth(monthKey);
  const dailyTotals = new Array(days).fill(0);

  for (const exp of expenses) {
    if (getMonthKey(exp.date) === monthKey) {
      const dayNum = Number(exp.date.slice(8, 10));
      if (dayNum >= 1 && dayNum <= days) {
        dailyTotals[dayNum - 1] += Number(exp.amount) || 0;
      }
    }
  }

  return dailyTotals.map((total, idx) => ({
    day: idx + 1,
    label: String(idx + 1),
    total: Math.round(total * 100) / 100,
  }));
}
