import {useEffect, useRef, useState} from 'react';
import type {FormEvent} from 'react';
import {X} from 'lucide-react';
import {getCategoriesForType} from '../lib/categories';
import {getTodayLocalISO, isValidLocalDate} from '../lib/format';
import type {Transaction, TransactionType} from '../types/finance';

export interface TransactionFormPayload {
  id?: string;
  type: TransactionType;
  title: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

interface TransactionModalProps {
  isOpen: boolean;
  editingTransaction: Transaction | null;
  onClose: () => void;
  onSave: (payload: TransactionFormPayload) => boolean;
}

type FormErrors = Partial<Record<'title' | 'amount' | 'category' | 'date', string>>;

export function TransactionModal({
  isOpen,
  editingTransaction,
  onClose,
  onSave,
}: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(getTodayLocalISO());
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const titleRef = useRef<HTMLInputElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const categoryRef = useRef<HTMLSelectElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    if (editingTransaction) {
      setType(editingTransaction.type);
      setTitle(editingTransaction.title);
      setAmountInput(String(editingTransaction.amount));
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setDescription(editingTransaction.description ?? '');
    } else {
      setType('expense');
      setTitle('');
      setAmountInput('');
      setCategory('');
      setDate(getTodayLocalISO());
      setDescription('');
    }
    setErrors({});
    setIsSubmitting(false);

    const focusTimer = window.setTimeout(() => {
      titleRef.current?.focus();
    }, 30);

    return () => {
      window.clearTimeout(focusTimer);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, editingTransaction]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) {
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const categories = getCategoriesForType(type);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const nextCategories = getCategoriesForType(nextType);
    if (category && !nextCategories.includes(category)) {
      setCategory('');
    }
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!title.trim()) {
      nextErrors.title = 'Enter a transaction title.';
    }

    const cleanedAmount = amountInput.trim().replace(/,/g, '');
    if (!cleanedAmount) {
      nextErrors.amount = 'Enter an amount greater than zero.';
    } else if (!/^\d+(\.\d{1,2})?$/.test(cleanedAmount)) {
      const parsed = Number(cleanedAmount);
      if (Number.isFinite(parsed) && parsed <= 0) {
        nextErrors.amount = 'Enter an amount greater than zero.';
      } else {
        nextErrors.amount = 'Please enter a valid amount.';
      }
    } else {
      const parsed = Number(cleanedAmount);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        nextErrors.amount = 'Enter an amount greater than zero.';
      }
    }

    if (!category || !categories.includes(category)) {
      nextErrors.category = 'Select a transaction category.';
    }

    if (!date || !isValidLocalDate(date)) {
      nextErrors.date = 'Choose a transaction date.';
    }

    return nextErrors;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      if (validationErrors.title) {
        titleRef.current?.focus();
      } else if (validationErrors.amount) {
        amountRef.current?.focus();
      } else if (validationErrors.category) {
        categoryRef.current?.focus();
      } else if (validationErrors.date) {
        dateRef.current?.focus();
      }
      return;
    }

    setIsSubmitting(true);
    const parsedAmount = Math.round(Number(amountInput.trim().replace(/,/g, '')) * 100) / 100;
    const saved = onSave({
      id: editingTransaction?.id,
      type,
      title: title.trim(),
      amount: parsedAmount,
      category,
      date,
      description: description.trim(),
    });

    if (saved) {
      onClose();
    } else {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaction-modal-title"
    >
      <div
        className="pw-animate-fade fixed inset-0 backdrop-blur-[3px]"
        style={{backgroundColor: 'var(--pw-modal-backdrop)'}}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={modalRef}
        className="pw-animate-modal relative z-10 w-full max-w-[480px] max-h-[92dvh] overflow-y-auto border"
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
            id="transaction-modal-title"
            className="text-[18px] font-bold tracking-[-0.015em]"
            style={{color: 'var(--pw-text)'}}
          >
            {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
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
          {/* Segmented Type Control */}
          <div>
            <span
              className="block text-[13px] font-medium mb-2"
              style={{color: 'var(--pw-text-secondary)'}}
            >
              Transaction Type <span style={{color: 'var(--pw-danger)'}}>*</span>
            </span>
            <div
              className="grid grid-cols-2 gap-1 p-1 rounded-[10px]"
              style={{backgroundColor: 'var(--pw-surface-secondary)'}}
              role="radiogroup"
              aria-label="Transaction type"
            >
              {(['expense', 'income'] as const).map((option) => {
                const active = type === option;
                const activeColor = option === 'income' ? 'var(--pw-success)' : 'var(--pw-danger)';
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleTypeChange(option)}
                    className="h-9 rounded-[8px] text-[14px] font-semibold transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--pw-surface)' : 'transparent',
                      color: active ? activeColor : 'var(--pw-text-secondary)',
                      boxShadow: active ? '0 1px 3px rgba(23, 21, 37, 0.08)' : 'none',
                    }}
                  >
                    {option === 'expense' ? 'Expense' : 'Income'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div>
            <label
              htmlFor="tx-title"
              className="block text-[13px] font-medium mb-1.5"
              style={{color: 'var(--pw-text-secondary)'}}
            >
              Title <span style={{color: 'var(--pw-danger)'}}>*</span>
            </label>
            <input
              ref={titleRef}
              id="tx-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({...prev, title: undefined}));
              }}
              placeholder={type === 'income' ? 'e.g. Monthly Salary' : 'e.g. Grocery Shopping'}
              className={`pw-input w-full h-11 px-3.5 text-[14.5px] ${errors.title ? 'pw-input-error' : ''}`}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'tx-title-error' : undefined}
              maxLength={80}
            />
            {errors.title && (
              <p id="tx-title-error" role="alert" className="mt-1.5 text-[12.5px] font-medium" style={{color: 'var(--pw-danger)'}}>
                {errors.title}
              </p>
            )}
          </div>

          {/* Amount & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="tx-amount"
                className="block text-[13px] font-medium mb-1.5"
                style={{color: 'var(--pw-text-secondary)'}}
              >
                Amount (₦) <span style={{color: 'var(--pw-danger)'}}>*</span>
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
                  ref={amountRef}
                  id="tx-amount"
                  type="text"
                  inputMode="decimal"
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    if (errors.amount) setErrors((prev) => ({...prev, amount: undefined}));
                  }}
                  placeholder="0.00"
                  className={`pw-input pw-tabular w-full h-11 pl-8 pr-3.5 text-[14.5px] ${errors.amount ? 'pw-input-error' : ''}`}
                  aria-invalid={Boolean(errors.amount)}
                  aria-describedby={errors.amount ? 'tx-amount-error' : undefined}
                />
              </div>
              {errors.amount && (
                <p id="tx-amount-error" role="alert" className="mt-1.5 text-[12.5px] font-medium" style={{color: 'var(--pw-danger)'}}>
                  {errors.amount}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="block text-[13px] font-medium mb-1.5"
                style={{color: 'var(--pw-text-secondary)'}}
              >
                Date <span style={{color: 'var(--pw-danger)'}}>*</span>
              </label>
              <input
                ref={dateRef}
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors((prev) => ({...prev, date: undefined}));
                }}
                className={`pw-input w-full h-11 px-3.5 text-[14.5px] ${errors.date ? 'pw-input-error' : ''}`}
                aria-invalid={Boolean(errors.date)}
                aria-describedby={errors.date ? 'tx-date-error' : undefined}
              />
              {errors.date && (
                <p id="tx-date-error" role="alert" className="mt-1.5 text-[12.5px] font-medium" style={{color: 'var(--pw-danger)'}}>
                  {errors.date}
                </p>
              )}
            </div>
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="tx-category"
              className="block text-[13px] font-medium mb-1.5"
              style={{color: 'var(--pw-text-secondary)'}}
            >
              Category <span style={{color: 'var(--pw-danger)'}}>*</span>
            </label>
            <select
              ref={categoryRef}
              id="tx-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (errors.category) setErrors((prev) => ({...prev, category: undefined}));
              }}
              className={`pw-input w-full h-11 px-3.5 text-[14.5px] cursor-pointer ${errors.category ? 'pw-input-error' : ''}`}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'tx-category-error' : undefined}
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p id="tx-category-error" role="alert" className="mt-1.5 text-[12.5px] font-medium" style={{color: 'var(--pw-danger)'}}>
                {errors.category}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="tx-description"
              className="block text-[13px] font-medium mb-1.5"
              style={{color: 'var(--pw-text-secondary)'}}
            >
              Description <span style={{color: 'var(--pw-text-muted)'}}>(optional)</span>
            </label>
            <textarea
              id="tx-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a short note about this transaction"
              maxLength={200}
              className="pw-input w-full px-3.5 py-2.5 text-[14px] resize-none"
            />
          </div>

          {/* Actions */}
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
              disabled={isSubmitting}
              className="pw-btn-primary h-10 px-5 text-[14px] font-semibold cursor-pointer"
            >
              {editingTransaction ? 'Update Transaction' : 'Save Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
