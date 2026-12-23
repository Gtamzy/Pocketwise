import {useEffect, useRef, useState} from 'react';
import type {FormEvent} from 'react';
import {X} from 'lucide-react';
import {EXPENSE_CATEGORIES} from '../lib/categories';
import {getMonthName} from '../lib/format';
import type {Budget} from '../types/finance';

export interface BudgetFormPayload {
  id?: string;
  category: string;
  limit: number;
  month: number;
  year: number;
}

interface BudgetModalProps {
  isOpen: boolean;
  editingBudget: Budget | null;
  existingBudgets: Budget[];
  defaultMonth: number;
  defaultYear: number;
  onClose: () => void;
  onSave: (payload: BudgetFormPayload) => boolean;
}

type BudgetErrors = Partial<Record<'category' | 'limit' | 'month' | 'year' | 'duplicate', string>>;

export function BudgetModal({
  isOpen,
  editingBudget,
  existingBudgets,
  defaultMonth,
  defaultYear,
  onClose,
  onSave,
}: BudgetModalProps) {
  const [category, setCategory] = useState('');
  const [limitInput, setLimitInput] = useState('');
  const [month, setMonth] = useState(defaultMonth);
  const [year, setYear] = useState(defaultYear);
  const [errors, setErrors] = useState<BudgetErrors>({});
  const categoryRef = useRef<HTMLSelectElement>(null);
  const limitRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    if (editingBudget) {
      setCategory(editingBudget.category);
      setLimitInput(String(editingBudget.limit));
      setMonth(editingBudget.month);
      setYear(editingBudget.year);
    } else {
      setCategory('');
      setLimitInput('');
      setMonth(defaultMonth);
      setYear(defaultYear);
    }
    setErrors({});

    const timer = window.setTimeout(() => categoryRef.current?.focus(), 30);
    return () => {
      window.clearTimeout(timer);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, editingBudget, defaultMonth, defaultYear]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const currentYear = new Date().getFullYear();
  const yearOptions = [currentYear - 1, currentYear, currentYear + 1, currentYear + 2];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: BudgetErrors = {};

    if (!category) {
      nextErrors.category = 'Select a transaction category.';
    }

    const cleaned = limitInput.trim().replace(/,/g, '');
    if (!cleaned) {
      nextErrors.limit = 'Enter a budget limit greater than zero.';
    } else if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) {
      nextErrors.limit = 'Please enter a valid amount.';
    } else if (Number(cleaned) <= 0) {
      nextErrors.limit = 'Enter a budget limit greater than zero.';
    }

    if (!month || month < 1 || month > 12) {
      nextErrors.month = 'Select a month.';
    }
    if (!year || year < 2000 || year > 2100) {
      nextErrors.year = 'Select a valid year.';
    }

    if (!nextErrors.category && !nextErrors.month && !nextErrors.year) {
      const duplicate = existingBudgets.find(
        (b) =>
          b.category === category &&
          b.month === month &&
          b.year === year &&
          b.id !== editingBudget?.id,
      );
      if (duplicate) {
        nextErrors.duplicate = 'A budget already exists for this category and month.';
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.category) {
        categoryRef.current?.focus();
      } else if (nextErrors.limit) {
        limitRef.current?.focus();
      }
      return;
    }

    const ok = onSave({
      id: editingBudget?.id,
      category,
      limit: Math.round(Number(cleaned) * 100) / 100,
      month,
      year,
    });
    if (ok) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
    >
      <div
        className="pw-animate-fade fixed inset-0 backdrop-blur-[3px]"
        style={{backgroundColor: 'var(--pw-modal-backdrop)'}}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="pw-animate-modal relative z-10 w-full max-w-[440px] border"
        style={{
          backgroundColor: 'var(--pw-surface)',
          borderColor: 'var(--pw-border)',
          borderRadius: 'var(--pw-radius-modal)',
          boxShadow: '0 24px 64px -20px rgba(15, 13, 26, 0.35)',
        }}
      >
        <div
          className="flex items-center justify-between px-6 py-5 border-b"
          style={{borderColor: 'var(--pw-border)'}}
        >
          <h2
            id="budget-modal-title"
            className="text-[18px] font-bold tracking-[-0.015em]"
            style={{color: 'var(--pw-text)'}}
          >
            {editingBudget ? 'Edit Budget' : 'Create Budget'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
            style={{color: 'var(--pw-text-secondary)'}}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 flex flex-col gap-4">
          {errors.duplicate && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-[10px] text-[13px] font-medium"
              style={{
                backgroundColor: 'var(--pw-danger-bg)',
                color: 'var(--pw-danger)',
              }}
            >
              {errors.duplicate}
            </div>
          )}

          <div>
            <label
              htmlFor="budget-category"
              className="block text-[13px] font-medium mb-1.5"
              style={{color: 'var(--pw-text-secondary)'}}
            >
              Expense Category <span style={{color: 'var(--pw-danger)'}}>*</span>
            </label>
            <select
              ref={categoryRef}
              id="budget-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (errors.category || errors.duplicate) {
                  setErrors((prev) => ({...prev, category: undefined, duplicate: undefined}));
                }
              }}
              className={`pw-input w-full h-11 px-3.5 text-[14.5px] cursor-pointer ${errors.category ? 'pw-input-error' : ''}`}
            >
              <option value="">Select a category</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p role="alert" className="mt-1.5 text-[12.5px] font-medium" style={{color: 'var(--pw-danger)'}}>
                {errors.category}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="budget-limit"
              className="block text-[13px] font-medium mb-1.5"
              style={{color: 'var(--pw-text-secondary)'}}
            >
              Monthly Limit (₦) <span style={{color: 'var(--pw-danger)'}}>*</span>
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14.5px] font-semibold pointer-events-none"
                style={{color: 'var(--pw-text-muted)'}}
              >
                ₦
              </span>
              <input
                ref={limitRef}
                id="budget-limit"
                type="text"
                inputMode="decimal"
                value={limitInput}
                onChange={(e) => {
                  setLimitInput(e.target.value);
                  if (errors.limit) setErrors((prev) => ({...prev, limit: undefined}));
                }}
                placeholder="50000"
                className={`pw-input pw-tabular w-full h-11 pl-8 pr-3.5 text-[14.5px] ${errors.limit ? 'pw-input-error' : ''}`}
              />
            </div>
            {errors.limit && (
              <p role="alert" className="mt-1.5 text-[12.5px] font-medium" style={{color: 'var(--pw-danger)'}}>
                {errors.limit}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="budget-month"
                className="block text-[13px] font-medium mb-1.5"
                style={{color: 'var(--pw-text-secondary)'}}
              >
                Month <span style={{color: 'var(--pw-danger)'}}>*</span>
              </label>
              <select
                id="budget-month"
                value={month}
                onChange={(e) => {
                  setMonth(Number(e.target.value));
                  if (errors.duplicate) setErrors((prev) => ({...prev, duplicate: undefined}));
                }}
                className="pw-input w-full h-11 px-3.5 text-[14.5px] cursor-pointer"
              >
                {Array.from({length: 12}, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    {getMonthName(m, 'long')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="budget-year"
                className="block text-[13px] font-medium mb-1.5"
                style={{color: 'var(--pw-text-secondary)'}}
              >
                Year <span style={{color: 'var(--pw-danger)'}}>*</span>
              </label>
              <select
                id="budget-year"
                value={year}
                onChange={(e) => {
                  setYear(Number(e.target.value));
                  if (errors.duplicate) setErrors((prev) => ({...prev, duplicate: undefined}));
                }}
                className="pw-input pw-tabular w-full h-11 px-3.5 text-[14.5px] cursor-pointer"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-2 pt-4 border-t flex items-center justify-end gap-2.5" style={{borderColor: 'var(--pw-border)'}}>
            <button
              type="button"
              onClick={onClose}
              className="pw-btn-secondary h-10 px-4 text-[14px] font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="pw-btn-primary h-10 px-5 text-[14px] font-semibold cursor-pointer"
            >
              {editingBudget ? 'Update Budget' : 'Save Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
