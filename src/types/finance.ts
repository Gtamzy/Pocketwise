export type TransactionType = 'income' | 'expense';

export type ThemeMode = 'light' | 'dark';

export type NavPage = 'overview' | 'transactions' | 'budgets' | 'analytics';

export type AnalyticsPeriod =
  | 'this_month'
  | 'last_month'
  | 'last_3_months'
  | 'this_year'
  | 'all_time';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string; // YYYY-MM-DD local date
  description?: string;
  createdAt: string; // ISO timestamp tiebreaker
  isSample?: boolean;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  month: number; // 1–12
  year: number;
  isSample?: boolean;
}

export type BudgetStatus = 'on_track' | 'approaching' | 'limit_reached' | 'exceeded';

export interface BudgetProgress {
  budget: Budget;
  spent: number;
  remaining: number;
  percentage: number; // Real unclipped percentage
  barPercentage: number; // Clamped 0–100 for visual bar
  status: BudgetStatus;
  statusLabel: string;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  monthlySpending: number;
  monthlyIncome: number;
  transactionCount: number;
  monthlyTransactionCount: number;
}

export interface CategoryBreakdownItem {
  category: string;
  amount: number;
  percentage: number;
  count: number;
  color: string;
}

export interface MonthlyTrendPoint {
  key: string; // YYYY-MM
  label: string; // e.g. Dec 2026
  shortLabel: string; // e.g. Dec
  year: number;
  month: number;
  income: number;
  expenses: number;
  net: number;
}

export type ToastVariant = 'success' | 'error' | 'warning';

export interface ToastMessage {
  id: string;
  message: string;
  variant: ToastVariant;
}

export interface UserProfile {
  name: string;
  subtitle: string;
  avatarDataUrl?: string;
}

