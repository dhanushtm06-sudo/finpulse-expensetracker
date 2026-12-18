import { shiftMonthKey, getCurrentMonthKey } from '../utils/dateUtils';

function pad2(num) {
  return String(num).padStart(2, '0');
}

function buildDateInMonth(monthKey, day, maxDayForCurrentMonth = null) {
  const [year, month] = monthKey.split('-').map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const cappedDay = maxDayForCurrentMonth
    ? Math.min(day, maxDayForCurrentMonth, daysInMonth)
    : Math.min(day, daysInMonth);
  return `${monthKey}-${pad2(cappedDay)}`;
}

export function createSampleExpenses(referenceDate = new Date()) {
  const currentMonth = getCurrentMonthKey(referenceDate);
  const todayDay = referenceDate.getDate();

  const m0 = currentMonth;
  const m1 = shiftMonthKey(currentMonth, -1);
  const m2 = shiftMonthKey(currentMonth, -2);
  const m3 = shiftMonthKey(currentMonth, -3);
  const m4 = shiftMonthKey(currentMonth, -4);
  const m5 = shiftMonthKey(currentMonth, -5);

  const rawSamples = [
    {
      id: 'exp-sample-01',
      amount: 1450.0,
      categoryId: 'cat-food',
      date: buildDateInMonth(m0, 16, todayDay),
      note: 'Weekly fresh groceries & dairy',
      createdAt: `${buildDateInMonth(m0, 16, todayDay)}T10:15:00.000Z`,
    },
    {
      id: 'exp-sample-02',
      amount: 2150.0,
      categoryId: 'cat-bills',
      date: buildDateInMonth(m0, 12, todayDay),
      note: 'Electricity & broadband monthly bill',
      createdAt: `${buildDateInMonth(m0, 12, todayDay)}T09:00:00.000Z`,
    },
    {
      id: 'exp-sample-03',
      amount: 640.0,
      categoryId: 'cat-transport',
      date: buildDateInMonth(m0, 10, todayDay),
      note: 'Metro card recharge & auto commute',
      createdAt: `${buildDateInMonth(m0, 10, todayDay)}T18:20:00.000Z`,
    },
    {
      id: 'exp-sample-04',
      amount: 1899.0,
      categoryId: 'cat-shopping',
      date: buildDateInMonth(m0, 7, todayDay),
      note: 'Winter jacket & desk accessories',
      createdAt: `${buildDateInMonth(m0, 7, todayDay)}T15:40:00.000Z`,
    },
    {
      id: 'exp-sample-05',
      amount: 720.0,
      categoryId: 'cat-entertainment',
      date: buildDateInMonth(m0, 4, todayDay),
      note: 'IMAX movie tickets & popcorn',
      createdAt: `${buildDateInMonth(m0, 4, todayDay)}T20:10:00.000Z`,
    },
    {
      id: 'exp-sample-06',
      amount: 480.0,
      categoryId: 'cat-other',
      date: buildDateInMonth(m0, 2, todayDay),
      note: 'Pharmacy essentials & stationery',
      createdAt: `${buildDateInMonth(m0, 2, todayDay)}T11:30:00.000Z`,
    },
    {
      id: 'exp-sample-07',
      amount: 1620.0,
      categoryId: 'cat-food',
      date: buildDateInMonth(m1, 22),
      note: 'Monthly pantry & restaurant dinner',
      createdAt: `${buildDateInMonth(m1, 22)}T19:45:00.000Z`,
    },
    {
      id: 'exp-sample-08',
      amount: 2050.0,
      categoryId: 'cat-bills',
      date: buildDateInMonth(m1, 14),
      note: 'Internet & mobile postpaid plan',
      createdAt: `${buildDateInMonth(m1, 14)}T09:30:00.000Z`,
    },
    {
      id: 'exp-sample-09',
      amount: 1350.0,
      categoryId: 'cat-shopping',
      date: buildDateInMonth(m1, 6),
      note: 'Running shoes replacement',
      createdAt: `${buildDateInMonth(m1, 6)}T16:00:00.000Z`,
    },
    {
      id: 'exp-sample-10',
      amount: 920.0,
      categoryId: 'cat-transport',
      date: buildDateInMonth(m2, 19),
      note: 'Fuel & airport cab ride',
      createdAt: `${buildDateInMonth(m2, 19)}T08:10:00.000Z`,
    },
    {
      id: 'exp-sample-11',
      amount: 3100.0,
      categoryId: 'cat-shopping',
      date: buildDateInMonth(m2, 9),
      note: 'Festive gifts & home decor',
      createdAt: `${buildDateInMonth(m2, 9)}T17:25:00.000Z`,
    },
    {
      id: 'exp-sample-12',
      amount: 2450.0,
      categoryId: 'cat-bills',
      date: buildDateInMonth(m3, 15),
      note: 'Utilities & cloud storage annual renewal',
      createdAt: `${buildDateInMonth(m3, 15)}T12:00:00.000Z`,
    },
    {
      id: 'exp-sample-13',
      amount: 1780.0,
      categoryId: 'cat-food',
      date: buildDateInMonth(m3, 8),
      note: 'Organic produce & weekend brunch',
      createdAt: `${buildDateInMonth(m3, 8)}T13:15:00.000Z`,
    },
    {
      id: 'exp-sample-14',
      amount: 1150.0,
      categoryId: 'cat-entertainment',
      date: buildDateInMonth(m4, 20),
      note: 'Concert pass & streaming subscriptions',
      createdAt: `${buildDateInMonth(m4, 20)}T21:00:00.000Z`,
    },
    {
      id: 'exp-sample-15',
      amount: 2890.0,
      categoryId: 'cat-food',
      date: buildDateInMonth(m4, 5),
      note: 'Bulk groceries & coffee beans',
      createdAt: `${buildDateInMonth(m4, 5)}T10:05:00.000Z`,
    },
    {
      id: 'exp-sample-16',
      amount: 1980.0,
      categoryId: 'cat-transport',
      date: buildDateInMonth(m5, 17),
      note: 'Intercity train tickets',
      createdAt: `${buildDateInMonth(m5, 17)}T07:45:00.000Z`,
    },
    {
      id: 'exp-sample-17',
      amount: 1520.0,
      categoryId: 'cat-other',
      date: buildDateInMonth(m5, 4),
      note: 'Lab textbooks & reference guides',
      createdAt: `${buildDateInMonth(m5, 4)}T14:50:00.000Z`,
    },
  ];

  return rawSamples.map((item) => ({ ...item, isSample: true }));
}
