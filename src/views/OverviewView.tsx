import {useState} from 'react';
import {ArrowRight, BarChart3, PieChart, PiggyBank, Plus, Receipt} from 'lucide-react';
import {
  calculateBudgetProgress,
  calculateCategoryBreakdown,
  calculateMonthlyTrend,
  calculateSummary,
  filterTransactionsByPeriod,
  sortTransactionsNewestFirst,
} from '../lib/calculations';
import type {Budget, NavPage, ThemeMode, Transaction} from '../types/finance';
import {BudgetCard} from '../components/BudgetCard';
import {
  CategoryDoughnutChart,
  IncomeExpensesAreaChart,
  IncomeExpensesBarChart,
} from '../components/Charts';
import {EmptyState} from '../components/EmptyState';
import {SummaryCards} from '../components/SummaryCards';
import type {TransactionFilterPreset} from '../components/SummaryCards';
import {TransactionList} from '../components/TransactionList';

interface OverviewViewProps {
  transactions: Transaction[];
  budgets: Budget[];
  theme: ThemeMode;
  onAddTransaction: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (tx: Transaction) => void;
  onCreateBudget: () => void;
  onNavigate: (page: NavPage) => void;
  onNavigateWithFilter: (page: NavPage, filter?: TransactionFilterPreset) => void;
}

export function OverviewView({
  transactions,
  budgets,
  theme,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
  onCreateBudget,
  onNavigate,
  onNavigateWithFilter,
}: OverviewViewProps) {
  const [chartMode, setChartMode] = useState<'area' | 'bar'>('area');
  const now = new Date();
  const currMonth = now.getMonth() + 1;
  const currYear = now.getFullYear();

  const summary = calculateSummary(transactions, now);
  const recentTransactions = sortTransactionsNewestFirst(transactions).slice(0, 5);
  const monthlyTrend = calculateMonthlyTrend(transactions, 6, now);

  const currentMonthTx = filterTransactionsByPeriod(transactions, 'this_month', now);
  const currentMonthBreakdown = calculateCategoryBreakdown(currentMonthTx);
  const allTimeBreakdown = calculateCategoryBreakdown(transactions);
  const doughnutItems = currentMonthBreakdown.length > 0 ? currentMonthBreakdown : allTimeBreakdown;
  const doughnutTotal =
    currentMonthBreakdown.length > 0 ? summary.monthlySpending : summary.totalExpenses;
  const doughnutCenterLabel =
    currentMonthBreakdown.length > 0 ? 'This Month' : 'Total Spent';

  const currentBudgets = budgets
    .filter((b) => b.month === currMonth && b.year === currYear)
    .map((b) => calculateBudgetProgress(b, transactions))
    .slice(0, 4);

  const hasTransactions = transactions.length > 0;
  const hasExpenses = doughnutItems.length > 0;

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Four KPI Summary Cards */}
      <SummaryCards summary={summary} onNavigateWithFilter={onNavigateWithFilter} />

      {/* 2. Charts Row (2/3 Income vs Expenses, 1/3 Spending by Category) */}
      <section
        aria-label="Financial charts"
        className="grid grid-cols-1 xl:grid-cols-12 gap-5"
      >
        <div className="pw-card p-5 sm:p-6 xl:col-span-8 flex flex-col min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-[17px] font-semibold" style={{color: 'var(--pw-text)'}}>
                Income vs Expenses
              </h2>
              <p className="text-[13px] mt-0.5" style={{color: 'var(--pw-text-muted)'}}>
                Last 6 months overview
              </p>
            </div>
            {hasTransactions && (
              <div className="flex items-center gap-3 shrink-0">
                <div
                  className="inline-flex items-center gap-0.5 p-0.5 rounded-lg"
                  style={{backgroundColor: 'var(--pw-surface-secondary)'}}
                  role="group"
                  aria-label="Chart display style"
                >
                  {(['area', 'bar'] as const).map((mode) => {
                    const active = chartMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setChartMode(mode)}
                        className="px-2.5 py-1 rounded-md text-[12px] font-semibold transition-colors cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--pw-surface)' : 'transparent',
                          color: active ? 'var(--pw-primary)' : 'var(--pw-text-secondary)',
                          boxShadow: active ? '0 1px 2px rgba(23, 21, 37, 0.08)' : 'none',
                        }}
                      >
                        {mode === 'area' ? 'Area' : 'Bars'}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('analytics')}
                  className="inline-flex items-center gap-1 text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-80"
                  style={{color: 'var(--pw-primary)'}}
                >
                  <span>Analytics</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            )}
          </div>

          {hasTransactions ? (
            chartMode === 'area' ? (
              <IncomeExpensesAreaChart data={monthlyTrend} theme={theme} height={276} />
            ) : (
              <IncomeExpensesBarChart data={monthlyTrend} theme={theme} height={276} />
            )
          ) : (
            <EmptyState
              compact
              icon={<BarChart3 size={22} />}
              title="No insights available"
              description="Your financial insights will appear as you add transactions."
              action={
                <button
                  type="button"
                  onClick={onAddTransaction}
                  className="pw-btn-primary h-9 px-4 text-[13.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus size={16} />
                  <span>Add Transaction</span>
                </button>
              }
            />
          )}
        </div>

        <div className="pw-card p-5 sm:p-6 xl:col-span-4 flex flex-col min-w-0">
          <div className="mb-4">
            <h2 className="text-[17px] font-semibold" style={{color: 'var(--pw-text)'}}>
              Spending by Category
            </h2>
            <p className="text-[13px] mt-0.5" style={{color: 'var(--pw-text-muted)'}}>
              {currentMonthBreakdown.length > 0 ? 'Current month expenses' : 'All recorded expenses'}
            </p>
          </div>

          {hasExpenses ? (
            <CategoryDoughnutChart
              items={doughnutItems}
              totalExpenses={doughnutTotal}
              theme={theme}
              centerLabel={doughnutCenterLabel}
              onSelectCategory={(category) =>
                onNavigateWithFilter('transactions', {
                  type: 'expense',
                  category,
                  month:
                    currentMonthBreakdown.length > 0
                      ? `${currYear}-${String(currMonth).padStart(2, '0')}`
                      : 'all',
                })
              }
            />
          ) : (
            <EmptyState
              compact
              icon={<PieChart size={22} />}
              title="No expenses recorded"
              description="Add an expense to start monitoring your spending."
            />
          )}
        </div>
      </section>

      {/* 3. Recent Transactions */}
      <section aria-label="Recent transactions" className="pw-card overflow-hidden">
        <div
          className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4 border-b"
          style={{borderColor: 'var(--pw-border)'}}
        >
          <div>
            <h2 className="text-[17px] font-semibold" style={{color: 'var(--pw-text)'}}>
              Recent Transactions
            </h2>
            <p className="text-[13px] mt-0.5" style={{color: 'var(--pw-text-muted)'}}>
              {hasTransactions
                ? `Showing your latest ${recentTransactions.length} ${recentTransactions.length === 1 ? 'record' : 'records'}`
                : 'Your latest activity will appear here'}
            </p>
          </div>
          {hasTransactions && (
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-80"
              style={{color: 'var(--pw-primary)'}}
            >
              <span>View All Transactions</span>
              <ArrowRight size={15} />
            </button>
          )}
        </div>

        {hasTransactions ? (
          <TransactionList
            transactions={recentTransactions}
            onEdit={onEditTransaction}
            onDelete={onDeleteTransaction}
            showDescription={false}
          />
        ) : (
          <EmptyState
            icon={<Receipt size={22} />}
            title="No transactions yet"
            description="Start tracking your finances by adding your first income or expense."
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
        )}
      </section>

      {/* 4. Monthly Budget Overview */}
      <section aria-label="Budget overview" className="pw-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-[17px] font-semibold" style={{color: 'var(--pw-text)'}}>
              Budget Overview
            </h2>
            <p className="text-[13px] mt-0.5" style={{color: 'var(--pw-text-muted)'}}>
              Monthly category spending limits
            </p>
          </div>
          {currentBudgets.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('budgets')}
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-80"
              style={{color: 'var(--pw-primary)'}}
            >
              <span>Manage Budgets</span>
              <ArrowRight size={15} />
            </button>
          )}
        </div>

        {currentBudgets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {currentBudgets.map((progress) => (
              <BudgetCard
                key={progress.budget.id}
                progress={progress}
                compact
                onInspect={(b) =>
                  onNavigateWithFilter('transactions', {
                    type: 'expense',
                    category: b.category,
                    month: `${b.year}-${String(b.month).padStart(2, '0')}`,
                  })
                }
              />
            ))}
          </div>
        ) : (
          <EmptyState
            compact
            icon={<PiggyBank size={22} />}
            title="No budgets yet"
            description="Create your first monthly budget to start monitoring your spending."
            action={
              <button
                type="button"
                onClick={onCreateBudget}
                className="pw-btn-secondary h-9 px-4 text-[13.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus size={16} />
                <span>Create Budget</span>
              </button>
            }
          />
        )}
      </section>
    </div>
  );
}
