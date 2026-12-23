import {useEffect, useMemo, useState} from 'react';
import {Plus, Receipt, RotateCcw, Search} from 'lucide-react';
import {
  getAvailableTransactionMonths,
  sortTransactionsNewestFirst,
} from '../lib/calculations';
import {EXPENSE_CATEGORIES, INCOME_CATEGORIES} from '../lib/categories';
import {formatNaira, fromKobo, toKobo} from '../lib/format';
import type {Transaction, TransactionType} from '../types/finance';
import {EmptyState} from '../components/EmptyState';
import type {TransactionFilterPreset} from '../components/SummaryCards';
import {TransactionList} from '../components/TransactionList';

interface TransactionsViewProps {
  transactions: Transaction[];
  filterPreset?: (TransactionFilterPreset & {nonce: number}) | null;
  onAddTransaction: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (tx: Transaction) => void;
}

const ALL_CATEGORIES = Array.from(new Set([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]));

export function TransactionsView({
  transactions,
  filterPreset,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}: TransactionsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState('all');

  useEffect(() => {
    if (!filterPreset) {
      return;
    }
    setSearchQuery('');
    setTypeFilter(filterPreset.type ?? 'all');
    setCategoryFilter(filterPreset.category ?? 'all');
    setMonthFilter(filterPreset.month ?? 'all');
  }, [filterPreset]);

  const availableMonths = useMemo(
    () => getAvailableTransactionMonths(transactions),
    [transactions],
  );

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const sorted = sortTransactionsNewestFirst(transactions);
    return sorted.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) {
        return false;
      }
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) {
        return false;
      }
      if (monthFilter !== 'all' && !tx.date.startsWith(monthFilter)) {
        return false;
      }
      if (query) {
        const haystack = `${tx.title} ${tx.category} ${tx.description ?? ''}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [transactions, searchQuery, typeFilter, categoryFilter, monthFilter]);

  const filteredTotals = useMemo(() => {
    let incomeKobo = 0;
    let expenseKobo = 0;
    for (const tx of filtered) {
      if (tx.type === 'income') {
        incomeKobo += toKobo(tx.amount);
      } else {
        expenseKobo += toKobo(tx.amount);
      }
    }
    return {
      income: fromKobo(incomeKobo),
      expenses: fromKobo(expenseKobo),
    };
  }, [filtered]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    monthFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setMonthFilter('all');
  };

  if (transactions.length === 0) {
    return (
      <div className="pw-card">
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
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Filter Toolbar */}
      <section className="pw-card p-4 sm:p-5 flex flex-col gap-4" aria-label="Transaction filters">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Search input */}
          <div className="relative flex-1 min-w-0">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{color: 'var(--pw-text-muted)'}}
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, category, or note..."
              aria-label="Search transactions"
              className="pw-input w-full h-10 pl-10 pr-3.5 text-[14px]"
            />
          </div>

          {/* Segmented Type Filter */}
          <div
            className="grid grid-cols-3 gap-1 p-1 rounded-[10px] shrink-0"
            style={{backgroundColor: 'var(--pw-surface-secondary)'}}
            role="group"
            aria-label="Filter by transaction type"
          >
            {(
              [
                {value: 'all', label: 'All'},
                {value: 'income', label: 'Income'},
                {value: 'expense', label: 'Expenses'},
              ] as const
            ).map((opt) => {
              const active = typeFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTypeFilter(opt.value)}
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

          {/* Category Select */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="pw-input h-10 px-3 text-[13.5px] cursor-pointer min-w-[155px]"
          >
            <option value="all">All Categories</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Month Select */}
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            aria-label="Filter by month"
            className="pw-input h-10 px-3 text-[13.5px] cursor-pointer min-w-[155px]"
          >
            <option value="all">All Months</option>
            {availableMonths.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="pw-btn-secondary h-10 px-3.5 text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0"
            >
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Filter summary line */}
        <div
          className="pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-[13px]"
          style={{borderColor: 'var(--pw-border)', color: 'var(--pw-text-secondary)'}}
        >
          <span className="pw-tabular">
            Showing <strong style={{color: 'var(--pw-text)'}}>{filtered.length}</strong> of{' '}
            {transactions.length} transactions
          </span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pw-tabular">
            <span>
              Income:{' '}
              <strong style={{color: 'var(--pw-success)'}}>
                {formatNaira(filteredTotals.income)}
              </strong>
            </span>
            <span>
              Expenses:{' '}
              <strong style={{color: 'var(--pw-danger)'}}>
                {formatNaira(filteredTotals.expenses)}
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* Results Table */}
      <section className="pw-card overflow-hidden" aria-label="Transaction history">
        {filtered.length > 0 ? (
          <TransactionList
            transactions={filtered}
            onEdit={onEditTransaction}
            onDelete={onDeleteTransaction}
          />
        ) : (
          <EmptyState
            icon={<Search size={22} />}
            title="No matching transactions"
            description="Try adjusting your search query or clearing your active filters."
            action={
              <button
                type="button"
                onClick={resetFilters}
                className="pw-btn-secondary h-9 px-4 text-[13.5px] font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            }
          />
        )}
      </section>
    </div>
  );
}
