import type {TransactionType} from '../types/finance';

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Business',
  'Investment',
  'Gift',
  'Allowance',
  'Refund',
  'Other',
] as const;

export const EXPENSE_CATEGORIES = [
  'Food',
  'Transport',
  'Housing',
  'Utilities',
  'Education',
  'Healthcare',
  'Shopping',
  'Entertainment',
  'Subscriptions',
  'Personal Care',
  'Other',
] as const;

export function getCategoriesForType(type: TransactionType): readonly string[] {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

export const CATEGORY_COLORS: Record<string, string> = {
  Food: '#8B5CF6',
  Transport: '#3B82F6',
  Housing: '#6D28D9',
  Utilities: '#E5A000',
  Education: '#16A36A',
  Healthcare: '#DC4C64',
  Shopping: '#A78BFA',
  Entertainment: '#EC4899',
  Subscriptions: '#06B6D4',
  'Personal Care': '#F97316',
  Salary: '#16A36A',
  Freelance: '#8B5CF6',
  Business: '#3B82F6',
  Investment: '#10B981',
  Gift: '#EC4899',
  Allowance: '#E5A000',
  Refund: '#06B6D4',
  Other: '#64748B',
};

const FALLBACK_COLORS = [
  '#8B5CF6',
  '#3B82F6',
  '#16A36A',
  '#E5A000',
  '#DC4C64',
  '#06B6D4',
  '#EC4899',
  '#F97316',
  '#64748B',
];

export function getCategoryColor(category: string, index = 0): string {
  return CATEGORY_COLORS[category] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}
