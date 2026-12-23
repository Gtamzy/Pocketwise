import {useMemo, useState} from 'react';
import {PiggyBank, Plus} from 'lucide-react';
import {calculateBudgetProgress} from '../lib/calculations';
import {formatMonthYear, formatNaira, fromKobo, getMonthName, toKobo} from '../lib/format';
import type {Budget, Transaction} from '../types/finance';
import {BudgetCard} from '../components/BudgetCard';
import {EmptyState} from '../components/EmptyState';

interface BudgetsViewProps {
  budgets: Budget[];
  transactions: Transaction[];
  onCreateBudget: (month: number, year: number) => void;
  onEditBudget: (budget: Budget) => void;
  onDeleteBudget: (budget: Budget) => void;
  onInspectBudget: (budget: Budget) => void;
}

export function BudgetsView({
  budgets,
  transactions,
  onCreateBudget,
  onEditBudget,
  onDeleteBudget,
  onInspectBudget,
}: BudgetsViewProps) {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const currentYear = now.getFullYear();
  const yearOptions = [currentYear - 1, currentYear, currentYear + 1, currentYear + 2];

  const progressList = useMemo(() => {
    return budgets
      .filter((b) => b.month === selectedMonth && b.year === selectedYear)
      .map((b) => calculateBudgetProgress(b, transactions))
      .sort((a, b) => b.percentage - a.percentage);
  }, [budgets, transactions, selectedMonth, selectedYear]);

  const totals = useMemo(() => {
    let limitKobo = 0;
    let spentKobo = 0;
    for (const item of progressList) {
      limitKobo += toKobo(item.budget.limit);
      spentKobo += toKobo(item.spent);
    }
    return {
      totalLimit: fromKobo(limitKobo),
      totalSpent: fromKobo(spentKobo),
      remaining: fromKobo(limitKobo - spentKobo),
    };
  }, [progressList]);

  return (
    <div className="flex flex-col gap-5">
      {/* Toolbar */}
      <section className="pw-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            aria-label="Budget month"
            className="pw-input h-10 px-3.5 text-[14px] cursor-pointer"
          >
            {Array.from({length: 12}, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                {getMonthName(m, 'long')}
              </option>
            ))}
          </select>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            aria-label="Budget year"
            className="pw-input pw-tabular h-10 px-3.5 text-[14px] cursor-pointer"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => onCreateBudget(selectedMonth, selectedYear)}
          className="pw-btn-primary h-10 px-4 text-[14px] font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Plus size={17} />
          <span>Create Budget</span>
        </button>
      </section>

      {progressList.length > 0 && (
        <section
          aria-label="Monthly budget summary"
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <div className="pw-card p-5">
            <p className="text-[13px] font-medium" style={{color: 'var(--pw-text-secondary)'}}>
              Total Budgeted
            </p>
            <p className="pw-tabular text-[22px] font-bold mt-2" style={{color: 'var(--pw-text)'}}>
              {formatNaira(totals.totalLimit)}
            </p>
            <p className="text-[12.5px] mt-1" style={{color: 'var(--pw-text-muted)'}}>
              {formatMonthYear(selectedMonth, selectedYear)}
            </p>
          </div>
          <div className="pw-card p-5">
            <p className="text-[13px] font-medium" style={{color: 'var(--pw-text-secondary)'}}>
              Spent Against Budgets
            </p>
            <p className="pw-tabular text-[22px] font-bold mt-2" style={{color: 'var(--pw-text)'}}>
              {formatNaira(totals.totalSpent)}
            </p>
            <p className="text-[12.5px] mt-1" style={{color: 'var(--pw-text-muted)'}}>
              Across {progressList.length} {progressList.length === 1 ? 'category' : 'categories'}
            </p>
          </div>
          <div className="pw-card p-5">
            <p className="text-[13px] font-medium" style={{color: 'var(--pw-text-secondary)'}}>
              Remaining Budget
            </p>
            <p
              className="pw-tabular text-[22px] font-bold mt-2"
              style={{
                color: totals.remaining < 0 ? 'var(--pw-danger)' : 'var(--pw-success)',
              }}
            >
              {formatNaira(totals.remaining)}
            </p>
            <p className="text-[12.5px] mt-1" style={{color: 'var(--pw-text-muted)'}}>
              {totals.remaining < 0 ? 'Over combined limit' : 'Available to spend'}
            </p>
          </div>
        </section>
      )}

      {progressList.length > 0 ? (
        <section
          aria-label="Category budgets"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
        >
          {progressList.map((progress) => (
            <BudgetCard
              key={progress.budget.id}
              progress={progress}
              onEdit={onEditBudget}
              onDelete={onDeleteBudget}
              onInspect={onInspectBudget}
            />
          ))}
        </section>
      ) : (
        <div className="pw-card">
          <EmptyState
            icon={<PiggyBank size={22} />}
            title="No budgets yet"
            description="Create your first monthly budget to start monitoring your spending."
            action={
              <button
                type="button"
                onClick={() => onCreateBudget(selectedMonth, selectedYear)}
                className="pw-btn-primary h-10 px-4 text-[14px] font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus size={17} />
                <span>Create Budget</span>
              </button>
            }
          />
        </div>
      )}
    </div>
  );
}
