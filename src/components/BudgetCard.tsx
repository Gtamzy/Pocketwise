import {AlertCircle, AlertTriangle, ArrowRight, CheckCircle2, Pencil, Trash2} from 'lucide-react';
import {formatMonthYear, formatNaira} from '../lib/format';
import type {Budget, BudgetProgress} from '../types/finance';
import {CategoryIcon} from './CategoryIcon';

interface BudgetCardProps {
  progress: BudgetProgress;
  onEdit?: (budget: Budget) => void;
  onDelete?: (budget: Budget) => void;
  onInspect?: (budget: Budget) => void;
  compact?: boolean;
}

export function BudgetCard({
  progress,
  onEdit,
  onDelete,
  onInspect,
  compact = false,
}: BudgetCardProps) {
  const {budget, spent, remaining, percentage, barPercentage, status, statusLabel} = progress;

  const statusColor =
    status === 'on_track'
      ? 'var(--pw-success)'
      : status === 'approaching'
        ? 'var(--pw-warning)'
        : 'var(--pw-danger)';

  const accentName =
    status === 'on_track'
      ? 'success'
      : status === 'approaching'
        ? 'warning'
        : 'danger';

  const StatusIcon =
    status === 'on_track'
      ? CheckCircle2
      : status === 'approaching'
        ? AlertTriangle
        : AlertCircle;

  const interactive = Boolean(onInspect);

  return (
    <article
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      data-accent={accentName}
      onClick={interactive ? () => onInspect?.(budget) : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.target !== e.currentTarget) return;
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onInspect?.(budget);
              }
            }
          : undefined
      }
      aria-label={
        interactive
          ? `${budget.category} budget for ${formatMonthYear(budget.month, budget.year)}. Click to view matching expenses`
          : undefined
      }
      className={`group pw-card ${interactive ? 'pw-card-interactive' : ''} ${
        compact ? 'p-4' : 'p-5'
      } flex flex-col gap-3.5 min-w-0 text-left`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="pw-card-icon w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--pw-surface-secondary)',
              color: 'var(--pw-primary)',
            }}
          >
            <CategoryIcon category={budget.category} type="expense" size={18} />
          </div>
          <div className="min-w-0">
            <h3
              className="text-[15px] font-semibold truncate"
              style={{color: 'var(--pw-text)'}}
            >
              {budget.category}
            </h3>
            <p className="text-[12.5px]" style={{color: 'var(--pw-text-muted)'}}>
              {formatMonthYear(budget.month, budget.year)}
            </p>
          </div>
        </div>

        {(onEdit || onDelete) && (
          <div className="flex items-center gap-0.5 shrink-0">
            {onEdit && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(budget);
                }}
                aria-label={`Edit ${budget.category} budget`}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer hover:bg-black/5 dark:hover:bg-white/10"
                style={{color: 'var(--pw-text-muted)'}}
              >
                <Pencil size={15} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(budget);
                }}
                aria-label={`Delete ${budget.category} budget`}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer hover:bg-red-500/10"
                style={{color: 'var(--pw-text-muted)'}}
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Amounts */}
      <div className="flex items-baseline justify-between gap-2 pw-tabular">
        <span className="text-[18px] font-bold" style={{color: 'var(--pw-text)'}}>
          {formatNaira(spent)}
        </span>
        <span className="text-[13px]" style={{color: 'var(--pw-text-muted)'}}>
          of {formatNaira(budget.limit)}
        </span>
      </div>

      {/* Progress Bar */}
      <div
        className="h-2 w-full rounded-full overflow-hidden"
        style={{backgroundColor: 'var(--pw-surface-secondary)'}}
        role="progressbar"
        aria-valuenow={Math.round(percentage)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${budget.category} budget used ${percentage.toFixed(0)} percent`}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${barPercentage}%`,
            backgroundColor: statusColor,
          }}
        />
      </div>

      {/* Status + Remaining */}
      <div className="flex items-center justify-between gap-2 text-[12.5px]">
        <span
          className="inline-flex items-center gap-1.5 font-medium truncate"
          style={{color: statusColor}}
        >
          <StatusIcon size={14} className="shrink-0" aria-hidden="true" />
          <span className="truncate">
            {statusLabel} · {percentage.toFixed(0)}%
          </span>
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className="pw-tabular font-medium"
            style={{
              color: remaining < 0 ? 'var(--pw-danger)' : 'var(--pw-text-secondary)',
            }}
          >
            {remaining < 0
              ? `${formatNaira(Math.abs(remaining))} over`
              : `${formatNaira(remaining)} left`}
          </span>
          {interactive && (
            <ArrowRight
              size={13}
              className="pw-card-arrow"
              style={{color: statusColor}}
              aria-hidden="true"
            />
          )}
        </div>
      </div>
    </article>
  );
}
