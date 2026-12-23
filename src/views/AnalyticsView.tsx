import {useMemo, useState} from 'react';
import {ArrowRight, BarChart3, Plus} from 'lucide-react';
import {
  calculateCategoryBreakdown,
  calculateMonthlyTrend,
  filterTransactionsByPeriod,
} from '../lib/calculations';
import {formatNaira, fromKobo, toKobo} from '../lib/format';
import type {AnalyticsPeriod, NavPage, ThemeMode, Transaction} from '../types/finance';
import {
  CategoryDoughnutChart,
  IncomeExpensesBarChart,
  MonthlyTrendLineChart,
} from '../components/Charts';
import {EmptyState} from '../components/EmptyState';
import type {TransactionFilterPreset} from '../components/SummaryCards';

interface AnalyticsViewProps {
  transactions: Transaction[];
  theme: ThemeMode;
  onAddTransaction: () => void;
  onNavigateWithFilter: (page: NavPage, filter?: TransactionFilterPreset) => void;
}

const PERIOD_OPTIONS: Array<{value: AnalyticsPeriod; label: string}> = [
  {value: 'this_month', label: 'This Month'},
  {value: 'last_month', label: 'Last Month'},
  {value: 'last_3_months', label: 'Last 3 Months'},
  {value: 'this_year', label: 'This Year'},
  {value: 'all_time', label: 'All Time'},
];

export function AnalyticsView({
  transactions,
  theme,
  onAddTransaction,
  onNavigateWithFilter,
}: AnalyticsViewProps) {
  const [period, setPeriod] = useState<AnalyticsPeriod>('all_time');

  const periodTransactions = useMemo(
    () => filterTransactionsByPeriod(transactions, period),
    [transactions, period],
  );

  const periodSummary = useMemo(() => {
    let incomeKobo = 0;
    let expenseKobo = 0;
    for (const tx of periodTransactions) {
      if (tx.type === 'income') {
        incomeKobo += toKobo(tx.amount);
      } else {
        expenseKobo += toKobo(tx.amount);
      }
    }
    return {
      income: fromKobo(incomeKobo),
      expenses: fromKobo(expenseKobo),
      net: fromKobo(incomeKobo - expenseKobo),
    };
  }, [periodTransactions]);

  const breakdown = useMemo(
    () => calculateCategoryBreakdown(periodTransactions),
    [periodTransactions],
  );

  const trendMonths = period === 'this_year' ? 12 : period === 'last_3_months' ? 3 : 6;
  const trendData = useMemo(
    () => calculateMonthlyTrend(transactions, trendMonths),
    [transactions, trendMonths],
  );

  const topCategory = breakdown[0] ?? null;

  if (transactions.length === 0) {
    return (
      <div className="pw-card">
        <EmptyState
          icon={<BarChart3 size={22} />}
          title="No financial insights yet"
          description="Add transactions to start seeing your spending patterns and financial insights."
          action={
            <button
              type="button"
              onClick={onAddTransaction}
              className="pw-btn-primary h-10 px-4 text-[14px] font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus size={17} />
              <span>Add Transaction</span>
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Period Selector */}
      <section className="pw-card p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[13.5px] font-medium px-1" style={{color: 'var(--pw-text-secondary)'}}>
          Reporting Period
        </span>
        <div
          className="flex flex-wrap items-center gap-1 p-1 rounded-[10px]"
          style={{backgroundColor: 'var(--pw-surface-secondary)'}}
          role="group"
          aria-label="Analytics period filter"
        >
          {PERIOD_OPTIONS.map((opt) => {
            const active = period === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setPeriod(opt.value)}
                className="h-8 px-3 rounded-[8px] text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--pw-surface)' : 'transparent',
                  color: active ? 'var(--pw-primary)' : 'var(--pw-text-secondary)',
                  boxShadow: active ? '0 1px 2px rgba(23, 21, 37, 0.08)' : 'none',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Period Summary Stats */}
      <section
        aria-label="Period summary"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <button
          type="button"
          data-accent="success"
          onClick={() => onNavigateWithFilter('transactions', {type: 'income', category: 'all', month: 'all'})}
          className="group pw-card pw-card-interactive p-5 text-left flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <p className="text-[13px] font-medium" style={{color: 'var(--pw-text-secondary)'}}>
              Period Income
            </p>
            <ArrowRight size={14} className="pw-card-arrow" style={{color: 'var(--pw-success)'}} aria-hidden="true" />
          </div>
          <p className="pw-tabular text-[22px] font-bold mt-2" style={{color: 'var(--pw-success)'}}>
            {formatNaira(periodSummary.income)}
          </p>
        </button>

        <button
          type="button"
          data-accent="danger"
          onClick={() => onNavigateWithFilter('transactions', {type: 'expense', category: 'all', month: 'all'})}
          className="group pw-card pw-card-interactive p-5 text-left flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <p className="text-[13px] font-medium" style={{color: 'var(--pw-text-secondary)'}}>
              Period Expenses
            </p>
            <ArrowRight size={14} className="pw-card-arrow" style={{color: 'var(--pw-danger)'}} aria-hidden="true" />
          </div>
          <p className="pw-tabular text-[22px] font-bold mt-2" style={{color: 'var(--pw-danger)'}}>
            {formatNaira(periodSummary.expenses)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateWithFilter('transactions', {type: 'all', category: 'all', month: 'all'})}
          className="group pw-card pw-card-interactive p-5 text-left flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <p className="text-[13px] font-medium" style={{color: 'var(--pw-text-secondary)'}}>
              Net Cashflow
            </p>
            <ArrowRight size={14} className="pw-card-arrow" style={{color: 'var(--pw-primary)'}} aria-hidden="true" />
          </div>
          <p
            className="pw-tabular text-[22px] font-bold mt-2"
            style={{color: periodSummary.net < 0 ? 'var(--pw-danger)' : 'var(--pw-text)'}}
          >
            {formatNaira(periodSummary.net)}
          </p>
        </button>

        <button
          type="button"
          disabled={!topCategory}
          onClick={() => {
            if (topCategory) {
              onNavigateWithFilter('transactions', {
                type: 'expense',
                category: topCategory.category,
                month: 'all',
              });
            }
          }}
          className={`group pw-card ${topCategory ? 'pw-card-interactive' : ''} p-5 text-left flex flex-col justify-between disabled:cursor-default`}
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <p className="text-[13px] font-medium" style={{color: 'var(--pw-text-secondary)'}}>
              Top Category
            </p>
            {topCategory && (
              <ArrowRight size={14} className="pw-card-arrow" style={{color: 'var(--pw-primary)'}} aria-hidden="true" />
            )}
          </div>
          <div>
            <p className="text-[20px] font-bold mt-2 truncate" style={{color: 'var(--pw-text)'}}>
              {topCategory ? topCategory.category : '—'}
            </p>
            {topCategory && (
              <p className="pw-tabular text-[12.5px] mt-0.5" style={{color: 'var(--pw-text-muted)'}}>
                {formatNaira(topCategory.amount)} · {topCategory.percentage.toFixed(0)}% of spend
              </p>
            )}
          </div>
        </button>
      </section>

      {/* Main Charts Row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="pw-card p-5 sm:p-6 xl:col-span-8 min-w-0">
          <div className="mb-4">
            <h2 className="text-[17px] font-semibold" style={{color: 'var(--pw-text)'}}>
              Income vs Expenses
            </h2>
            <p className="text-[13px] mt-0.5" style={{color: 'var(--pw-text-muted)'}}>
              Monthly comparison over the last {trendMonths} months
            </p>
          </div>
          <IncomeExpensesBarChart data={trendData} theme={theme} height={300} />
        </div>

        <div className="pw-card p-5 sm:p-6 xl:col-span-4 min-w-0">
          <div className="mb-4">
            <h2 className="text-[17px] font-semibold" style={{color: 'var(--pw-text)'}}>
              Spending Breakdown
            </h2>
            <p className="text-[13px] mt-0.5" style={{color: 'var(--pw-text-muted)'}}>
              {PERIOD_OPTIONS.find((p) => p.value === period)?.label} expenses by category
            </p>
          </div>
          {breakdown.length > 0 ? (
            <CategoryDoughnutChart
              items={breakdown}
              totalExpenses={periodSummary.expenses}
              theme={theme}
              centerLabel="Period Spend"
              onSelectCategory={(category) =>
                onNavigateWithFilter('transactions', {
                  type: 'expense',
                  category,
                  month: 'all',
                })
              }
            />
          ) : (
            <EmptyState
              compact
              icon={<BarChart3 size={20} />}
              title="No expenses in this period"
              description="Try choosing another period or add an expense."
            />
          )}
        </div>
      </section>

      {/* Monthly Cashflow Trend Line/Area Chart */}
      <section className="pw-card p-5 sm:p-6 min-w-0">
        <div className="mb-4">
          <h2 className="text-[17px] font-semibold" style={{color: 'var(--pw-text)'}}>
            Monthly Cashflow Trend
          </h2>
          <p className="text-[13px] mt-0.5" style={{color: 'var(--pw-text-muted)'}}>
            Net balance flow (income minus expenses) alongside monthly spending
          </p>
        </div>
        <MonthlyTrendLineChart data={trendData} theme={theme} height={290} />
      </section>
    </div>
  );
}
