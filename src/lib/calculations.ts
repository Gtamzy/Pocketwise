import type {
  AnalyticsPeriod,
  Budget,
  BudgetProgress,
  BudgetStatus,
  CategoryBreakdownItem,
  FinancialSummary,
  MonthlyTrendPoint,
  Transaction,
} from '../types/finance';
import {getCategoryColor} from './categories';
import {fromKobo, getMonthName, parseLocalDateParts, toKobo} from './format';

export function sortTransactionsNewestFirst(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function calculateSummary(
  transactions: Transaction[],
  referenceDate: Date = new Date(),
): FinancialSummary {
  const currentYear = referenceDate.getFullYear();
  const currentMonth = referenceDate.getMonth() + 1;

  let incomeKobo = 0;
  let expenseKobo = 0;
  let monthlySpendingKobo = 0;
  let monthlyIncomeKobo = 0;
  let monthlyTransactionCount = 0;

  for (const tx of transactions) {
    const amountKobo = toKobo(tx.amount);
    if (amountKobo <= 0) {
      continue;
    }

    const parts = parseLocalDateParts(tx.date);
    const isCurrentMonth =
      parts !== null && parts.year === currentYear && parts.month === currentMonth;

    if (tx.type === 'income') {
      incomeKobo += amountKobo;
      if (isCurrentMonth) {
        monthlyIncomeKobo += amountKobo;
        monthlyTransactionCount += 1;
      }
    } else if (tx.type === 'expense') {
      expenseKobo += amountKobo;
      if (isCurrentMonth) {
        monthlySpendingKobo += amountKobo;
        monthlyTransactionCount += 1;
      }
    }
  }

  return {
    totalIncome: fromKobo(incomeKobo),
    totalExpenses: fromKobo(expenseKobo),
    balance: fromKobo(incomeKobo - expenseKobo),
    monthlySpending: fromKobo(monthlySpendingKobo),
    monthlyIncome: fromKobo(monthlyIncomeKobo),
    transactionCount: transactions.length,
    monthlyTransactionCount,
  };
}

export function calculateCategorySpending(
  transactions: Transaction[],
  category: string,
  month: number,
  year: number,
): number {
  let spentKobo = 0;
  for (const tx of transactions) {
    if (tx.type !== 'expense' || tx.category !== category) {
      continue;
    }
    const parts = parseLocalDateParts(tx.date);
    if (parts && parts.month === month && parts.year === year) {
      spentKobo += toKobo(tx.amount);
    }
  }
  return fromKobo(spentKobo);
}

export function calculateBudgetProgress(
  budget: Budget,
  transactions: Transaction[],
): BudgetProgress {
  const spent = calculateCategorySpending(transactions, budget.category, budget.month, budget.year);
  const limitKobo = toKobo(budget.limit);
  const spentKobo = toKobo(spent);
  const remaining = fromKobo(limitKobo - spentKobo);
  const percentage = limitKobo > 0 ? (spentKobo / limitKobo) * 100 : 0;
  const barPercentage = Math.min(100, Math.max(0, percentage));

  let status: BudgetStatus = 'on_track';
  let statusLabel = 'On Track';
  if (percentage > 100) {
    status = 'exceeded';
    statusLabel = 'Exceeded';
  } else if (percentage === 100) {
    status = 'limit_reached';
    statusLabel = 'Limit Reached';
  } else if (percentage >= 75) {
    status = 'approaching';
    statusLabel = 'Approaching Limit';
  }

  return {
    budget,
    spent,
    remaining,
    percentage,
    barPercentage,
    status,
    statusLabel,
  };
}

export function calculateCategoryBreakdown(transactions: Transaction[]): CategoryBreakdownItem[] {
  const map = new Map<string, {kobo: number; count: number}>();
  let totalKobo = 0;

  for (const tx of transactions) {
    if (tx.type !== 'expense') {
      continue;
    }
    const kobo = toKobo(tx.amount);
    if (kobo <= 0) {
      continue;
    }
    totalKobo += kobo;
    const prev = map.get(tx.category) ?? {kobo: 0, count: 0};
    map.set(tx.category, {kobo: prev.kobo + kobo, count: prev.count + 1});
  }

  const entries = Array.from(map.entries()).sort((a, b) => b[1].kobo - a[1].kobo);

  return entries.map(([category, info], index) => ({
    category,
    amount: fromKobo(info.kobo),
    percentage: totalKobo > 0 ? (info.kobo / totalKobo) * 100 : 0,
    count: info.count,
    color: getCategoryColor(category, index),
  }));
}

export function filterTransactionsByPeriod(
  transactions: Transaction[],
  period: AnalyticsPeriod,
  referenceDate: Date = new Date(),
): Transaction[] {
  if (period === 'all_time') {
    return transactions;
  }

  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth() + 1;

  return transactions.filter((tx) => {
    const parts = parseLocalDateParts(tx.date);
    if (!parts) {
      return false;
    }
    if (period === 'this_month') {
      return parts.year === refYear && parts.month === refMonth;
    }
    if (period === 'last_month') {
      const prevDate = new Date(refYear, refMonth - 2, 1);
      return parts.year === prevDate.getFullYear() && parts.month === prevDate.getMonth() + 1;
    }
    if (period === 'last_3_months') {
      const start = new Date(refYear, refMonth - 3, 1);
      const startIndex = start.getFullYear() * 12 + (start.getMonth() + 1);
      const refIndex = refYear * 12 + refMonth;
      const txIndex = parts.year * 12 + parts.month;
      return txIndex >= startIndex && txIndex <= refIndex;
    }
    if (period === 'this_year') {
      return parts.year === refYear;
    }
    return true;
  });
}

export function calculateMonthlyTrend(
  transactions: Transaction[],
  monthsCount = 6,
  referenceDate: Date = new Date(),
): MonthlyTrendPoint[] {
  const buckets = new Map<string, {incomeKobo: number; expenseKobo: number; year: number; month: number}>();

  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth();

  for (let i = monthsCount - 1; i >= 0; i -= 1) {
    const d = new Date(refYear, refMonth - i, 1);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const key = `${year}-${String(month).padStart(2, '0')}`;
    buckets.set(key, {incomeKobo: 0, expenseKobo: 0, year, month});
  }

  for (const tx of transactions) {
    const parts = parseLocalDateParts(tx.date);
    if (!parts) {
      continue;
    }
    const key = `${parts.year}-${String(parts.month).padStart(2, '0')}`;
    const bucket = buckets.get(key);
    if (!bucket) {
      continue;
    }
    const kobo = toKobo(tx.amount);
    if (tx.type === 'income') {
      bucket.incomeKobo += kobo;
    } else {
      bucket.expenseKobo += kobo;
    }
  }

  return Array.from(buckets.entries()).map(([key, bucket]) => ({
    key,
    label: `${getMonthName(bucket.month, 'short')} ${bucket.year}`,
    shortLabel: getMonthName(bucket.month, 'short'),
    year: bucket.year,
    month: bucket.month,
    income: fromKobo(bucket.incomeKobo),
    expenses: fromKobo(bucket.expenseKobo),
    net: fromKobo(bucket.incomeKobo - bucket.expenseKobo),
  }));
}

export function getAvailableTransactionMonths(transactions: Transaction[]): Array<{value: string; label: string}> {
  const seen = new Set<string>();
  for (const tx of transactions) {
    const parts = parseLocalDateParts(tx.date);
    if (parts) {
      seen.add(`${parts.year}-${String(parts.month).padStart(2, '0')}`);
    }
  }
  return Array.from(seen)
    .sort((a, b) => b.localeCompare(a))
    .map((value) => {
      const [y, m] = value.split('-').map(Number);
      return {value, label: `${getMonthName(m, 'long')} ${y}`};
    });
}

/** Optional sample data triggered explicitly by the user with confirmation. */
export function createSampleData(referenceDate: Date = new Date()): {
  transactions: Transaction[];
  budgets: Budget[];
} {
  const makeDate = (monthOffset: number, day: number): string => {
    const target = new Date(referenceDate.getFullYear(), referenceDate.getMonth() + monthOffset, 1);
    const maxDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    const clampedDay = Math.min(Math.max(1, day), maxDay, monthOffset === 0 ? referenceDate.getDate() : maxDay);
    return `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
  };

  const currYear = referenceDate.getFullYear();
  const currMonth = referenceDate.getMonth() + 1;
  const baseTime = Date.now();

  const transactions: Transaction[] = [
    {
      id: 'sample_tx_curr_salary',
      title: 'Monthly Salary',
      amount: 420000,
      type: 'income',
      category: 'Salary',
      date: makeDate(0, 1),
      description: 'Sample monthly salary deposit',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 10).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_curr_freelance',
      title: 'UI Design Sprint',
      amount: 135000,
      type: 'income',
      category: 'Freelance',
      date: makeDate(0, 8),
      description: 'Sample freelance client milestone',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 7).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_curr_housing',
      title: 'Apartment Rent Share',
      amount: 110000,
      type: 'expense',
      category: 'Housing',
      date: makeDate(0, 3),
      description: 'Sample monthly rent contribution',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 9).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_curr_food_1',
      title: 'Grocery Restock',
      amount: 48500,
      type: 'expense',
      category: 'Food',
      date: makeDate(0, 6),
      description: 'Sample weekly groceries & pantry',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 6).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_curr_transport',
      title: 'Fuel & Ride Shares',
      amount: 26000,
      type: 'expense',
      category: 'Transport',
      date: makeDate(0, 11),
      description: 'Sample commute expenses',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 4).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_curr_utilities',
      title: 'Electricity & Fiber Internet',
      amount: 32500,
      type: 'expense',
      category: 'Utilities',
      date: makeDate(0, 12),
      description: 'Sample prepaid power & broadband',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 3).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_curr_food_2',
      title: 'Lunch & Coffee Outing',
      amount: 14500,
      type: 'expense',
      category: 'Food',
      date: makeDate(0, 15),
      description: 'Sample cafe lunch',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 2).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_curr_subs',
      title: 'Cloud & Music Subscriptions',
      amount: 12000,
      type: 'expense',
      category: 'Subscriptions',
      date: makeDate(0, 17),
      description: 'Sample recurring subscriptions',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24).toISOString(),
      isSample: true,
    },
    // Previous month
    {
      id: 'sample_tx_m1_salary',
      title: 'Monthly Salary',
      amount: 420000,
      type: 'income',
      category: 'Salary',
      date: makeDate(-1, 1),
      description: 'Sample prior month salary',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 38).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_m1_housing',
      title: 'Apartment Rent Share',
      amount: 110000,
      type: 'expense',
      category: 'Housing',
      date: makeDate(-1, 2),
      description: 'Sample rent',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 37).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_m1_food',
      title: 'Monthly Groceries',
      amount: 72000,
      type: 'expense',
      category: 'Food',
      date: makeDate(-1, 10),
      description: 'Sample groceries',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 32).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_m1_edu',
      title: 'Online Course Renewal',
      amount: 38000,
      type: 'expense',
      category: 'Education',
      date: makeDate(-1, 18),
      description: 'Sample learning subscription',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 26).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_m1_transport',
      title: 'Commute & Fuel',
      amount: 31000,
      type: 'expense',
      category: 'Transport',
      date: makeDate(-1, 22),
      description: 'Sample transport',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 22).toISOString(),
      isSample: true,
    },
    // Two months ago
    {
      id: 'sample_tx_m2_salary',
      title: 'Monthly Salary',
      amount: 400000,
      type: 'income',
      category: 'Salary',
      date: makeDate(-2, 1),
      description: 'Sample salary',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 68).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_m2_invest',
      title: 'Treasury Yield Payout',
      amount: 64000,
      type: 'income',
      category: 'Investment',
      date: makeDate(-2, 14),
      description: 'Sample investment return',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 60).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_m2_housing',
      title: 'Apartment Rent Share',
      amount: 110000,
      type: 'expense',
      category: 'Housing',
      date: makeDate(-2, 3),
      description: 'Sample rent',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 66).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_m2_food',
      title: 'Groceries & Dining',
      amount: 68000,
      type: 'expense',
      category: 'Food',
      date: makeDate(-2, 12),
      description: 'Sample food spend',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 62).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_m2_shopping',
      title: 'Work Desk Accessories',
      amount: 45000,
      type: 'expense',
      category: 'Shopping',
      date: makeDate(-2, 19),
      description: 'Sample workspace upgrade',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 54).toISOString(),
      isSample: true,
    },
    // Three months ago
    {
      id: 'sample_tx_m3_salary',
      title: 'Monthly Salary',
      amount: 400000,
      type: 'income',
      category: 'Salary',
      date: makeDate(-3, 1),
      description: 'Sample salary',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 98).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_m3_housing',
      title: 'Apartment Rent Share',
      amount: 110000,
      type: 'expense',
      category: 'Housing',
      date: makeDate(-3, 2),
      description: 'Sample rent',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 97).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_m3_health',
      title: 'Dental Checkup',
      amount: 42000,
      type: 'expense',
      category: 'Healthcare',
      date: makeDate(-3, 15),
      description: 'Sample clinic visit',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 85).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_tx_m3_utilities',
      title: 'Power & Internet',
      amount: 29500,
      type: 'expense',
      category: 'Utilities',
      date: makeDate(-3, 10),
      description: 'Sample utilities',
      createdAt: new Date(baseTime - 1000 * 60 * 60 * 24 * 90).toISOString(),
      isSample: true,
    },
  ];

  const budgets: Budget[] = [
    {
      id: 'sample_budget_food',
      category: 'Food',
      limit: 75000,
      month: currMonth,
      year: currYear,
      isSample: true,
    },
    {
      id: 'sample_budget_transport',
      category: 'Transport',
      limit: 35000,
      month: currMonth,
      year: currYear,
      isSample: true,
    },
    {
      id: 'sample_budget_utilities',
      category: 'Utilities',
      limit: 32500,
      month: currMonth,
      year: currYear,
      isSample: true,
    },
    {
      id: 'sample_budget_housing',
      category: 'Housing',
      limit: 120000,
      month: currMonth,
      year: currYear,
      isSample: true,
    },
  ];

  return {transactions, budgets};
}
