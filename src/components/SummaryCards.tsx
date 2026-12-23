import {useState} from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Eye,
  EyeOff,
  Wallet,
} from 'lucide-react';
import {formatMonthYear, formatNaira} from '../lib/format';
import type {FinancialSummary, NavPage, TransactionType} from '../types/finance';

export interface TransactionFilterPreset {
  type?: 'all' | TransactionType;
  category?: string;
  month?: string;
}

interface SummaryCardsProps {
  summary: FinancialSummary;
  onNavigateWithFilter: (page: NavPage, filter?: TransactionFilterPreset) => void;
}

const BALANCE_HIDDEN_KEY = 'pocketwise_hide_balance';

function readInitialHidden(): boolean {
  try {
    return window.localStorage.getItem(BALANCE_HIDDEN_KEY) === 'true';
  } catch {
    return false;
  }
}

export function SummaryCards({summary, onNavigateWithFilter}: SummaryCardsProps) {
  const [hideBalance, setHideBalance] = useState<boolean>(readInitialHidden);

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();
  const currentMonthKey = `${currentYear}-${String(currentMonth).padStart(2, '0')}`;
  const currentMonthLabel = formatMonthYear(currentMonth, currentYear);
  const isNegativeBalance = summary.balance < 0;

  const toggleBalanceVisibility = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setHideBalance((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(BALANCE_HIDDEN_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return (
    <section
      aria-label="Financial summary"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5"
    >
      {/* Total Balance — Prominent Interactive Card */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onNavigateWithFilter('analytics')}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onNavigateWithFilter('analytics');
          }
        }}
        aria-label="Total Balance. Open analytics view"
        className="group pw-balance-card pw-balance-card-interactive p-5 flex flex-col justify-between min-w-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <div className="flex items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className="text-[13.5px] font-medium truncate"
              style={{color: 'var(--pw-text-secondary)'}}
            >
              Total Balance
            </span>
            <button
              type="button"
              onClick={toggleBalanceVisibility}
              aria-label={hideBalance ? 'Show balance amount' : 'Hide balance amount'}
              title={hideBalance ? 'Show balance' : 'Hide balance'}
              className="w-6 h-6 rounded-md inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 hover:bg-black/5 dark:hover:bg-white/10"
              style={{color: 'var(--pw-text-muted)'}}
            >
              {hideBalance ? <Eye size={14} /> : <EyeOff size={14} />}
            </button>
          </div>
          <div
            className="pw-card-icon w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--pw-primary)',
              color: '#ffffff',
            }}
            aria-hidden="true"
          >
            <Wallet size={20} strokeWidth={2} />
          </div>
        </div>
        <div className="mt-4 min-w-0 w-full">
          <p
            className="pw-tabular text-[24px] sm:text-[26px] font-bold tracking-[-0.025em] leading-tight truncate"
            style={{color: isNegativeBalance && !hideBalance ? 'var(--pw-danger)' : 'var(--pw-text)'}}
            title={hideBalance ? 'Balance hidden' : formatNaira(summary.balance)}
          >
            {hideBalance ? '₦••••••' : formatNaira(summary.balance)}
          </p>
          <div className="mt-1.5 flex items-center justify-between gap-2 text-[12.5px]">
            <span className="truncate" style={{color: 'var(--pw-text-muted)'}}>
              {summary.transactionCount === 0
                ? 'Income minus expenses'
                : `${summary.transactionCount} recorded ${summary.transactionCount === 1 ? 'entry' : 'entries'}`}
            </span>
            <span
              className="pw-card-arrow inline-flex items-center gap-0.5 font-semibold shrink-0"
              style={{color: 'var(--pw-primary)'}}
              aria-hidden="true"
            >
              <span>Trends</span>
              <ArrowRight size={13} />
            </span>
          </div>
        </div>
      </div>

      {/* Total Income — Filters to Income */}
      <button
        type="button"
        onClick={() => onNavigateWithFilter('transactions', {type: 'income', category: 'all', month: 'all'})}
        data-accent="success"
        className="group pw-card pw-card-interactive p-5 flex flex-col justify-between min-w-0 text-left"
      >
        <div className="flex items-center justify-between gap-3 w-full">
          <span
            className="text-[13.5px] font-medium"
            style={{color: 'var(--pw-text-secondary)'}}
          >
            Total Income
          </span>
          <div
            className="pw-card-icon w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--pw-success-bg)',
              color: 'var(--pw-success)',
            }}
            aria-hidden="true"
          >
            <ArrowDownLeft size={20} strokeWidth={2.2} />
          </div>
        </div>
        <div className="mt-4 min-w-0 w-full">
          <p
            className="pw-tabular text-[24px] sm:text-[26px] font-bold tracking-[-0.025em] leading-tight truncate"
            style={{color: 'var(--pw-text)'}}
            title={formatNaira(summary.totalIncome)}
          >
            {hideBalance ? '₦••••••' : formatNaira(summary.totalIncome)}
          </p>
          <div className="mt-1.5 flex items-center justify-between gap-2 text-[12.5px]">
            <span className="truncate" style={{color: 'var(--pw-text-muted)'}}>
              All recorded inflows
            </span>
            <span
              className="pw-card-arrow inline-flex items-center gap-0.5 font-semibold shrink-0"
              style={{color: 'var(--pw-success)'}}
              aria-hidden="true"
            >
              <span>View</span>
              <ArrowRight size={13} />
            </span>
          </div>
        </div>
      </button>

      {/* Total Expenses — Filters to Expenses */}
      <button
        type="button"
        onClick={() => onNavigateWithFilter('transactions', {type: 'expense', category: 'all', month: 'all'})}
        data-accent="danger"
        className="group pw-card pw-card-interactive p-5 flex flex-col justify-between min-w-0 text-left"
      >
        <div className="flex items-center justify-between gap-3 w-full">
          <span
            className="text-[13.5px] font-medium"
            style={{color: 'var(--pw-text-secondary)'}}
          >
            Total Expenses
          </span>
          <div
            className="pw-card-icon w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--pw-danger-bg)',
              color: 'var(--pw-danger)',
            }}
            aria-hidden="true"
          >
            <ArrowUpRight size={20} strokeWidth={2.2} />
          </div>
        </div>
        <div className="mt-4 min-w-0 w-full">
          <p
            className="pw-tabular text-[24px] sm:text-[26px] font-bold tracking-[-0.025em] leading-tight truncate"
            style={{color: 'var(--pw-text)'}}
            title={formatNaira(summary.totalExpenses)}
          >
            {hideBalance ? '₦••••••' : formatNaira(summary.totalExpenses)}
          </p>
          <div className="mt-1.5 flex items-center justify-between gap-2 text-[12.5px]">
            <span className="truncate" style={{color: 'var(--pw-text-muted)'}}>
              All recorded outflows
            </span>
            <span
              className="pw-card-arrow inline-flex items-center gap-0.5 font-semibold shrink-0"
              style={{color: 'var(--pw-danger)'}}
              aria-hidden="true"
            >
              <span>View</span>
              <ArrowRight size={13} />
            </span>
          </div>
        </div>
      </button>

      {/* Monthly Spending — Filters to Current Month Expenses */}
      <button
        type="button"
        onClick={() =>
          onNavigateWithFilter('transactions', {
            type: 'expense',
            category: 'all',
            month: currentMonthKey,
          })
        }
        data-accent="warning"
        className="group pw-card pw-card-interactive p-5 flex flex-col justify-between min-w-0 text-left"
      >
        <div className="flex items-center justify-between gap-3 w-full">
          <span
            className="text-[13.5px] font-medium"
            style={{color: 'var(--pw-text-secondary)'}}
          >
            Monthly Spending
          </span>
          <div
            className="pw-card-icon w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--pw-warning-bg)',
              color: 'var(--pw-warning)',
            }}
            aria-hidden="true"
          >
            <Calendar size={20} strokeWidth={2} />
          </div>
        </div>
        <div className="mt-4 min-w-0 w-full">
          <p
            className="pw-tabular text-[24px] sm:text-[26px] font-bold tracking-[-0.025em] leading-tight truncate"
            style={{color: 'var(--pw-text)'}}
            title={formatNaira(summary.monthlySpending)}
          >
            {hideBalance ? '₦••••••' : formatNaira(summary.monthlySpending)}
          </p>
          <div className="mt-1.5 flex items-center justify-between gap-2 text-[12.5px]">
            <span className="truncate" style={{color: 'var(--pw-text-muted)'}}>
              {currentMonthLabel}
            </span>
            <span
              className="pw-card-arrow inline-flex items-center gap-0.5 font-semibold shrink-0"
              style={{color: 'var(--pw-warning)'}}
              aria-hidden="true"
            >
              <span>Filter</span>
              <ArrowRight size={13} />
            </span>
          </div>
        </div>
      </button>
    </section>
  );
}
