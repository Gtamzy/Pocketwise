import {AlertCircle, AlertTriangle, CheckCircle2, X} from 'lucide-react';
import type {ToastMessage} from '../types/finance';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({toasts, onDismiss}: ToastContainerProps) {
  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-full sm:max-w-sm z-50 flex flex-col gap-2.5 pointer-events-none"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.variant === 'success';
        const isWarning = toast.variant === 'warning';
        const accentColor = isSuccess
          ? 'var(--pw-success)'
          : isWarning
            ? 'var(--pw-warning)'
            : 'var(--pw-danger)';
        const Icon = isSuccess ? CheckCircle2 : isWarning ? AlertTriangle : AlertCircle;

        return (
          <div
            key={toast.id}
            role={toast.variant === 'error' ? 'alert' : 'status'}
            className="pw-animate-modal pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border"
            style={{
              backgroundColor: 'var(--pw-surface)',
              borderColor: 'var(--pw-border)',
              boxShadow: '0 10px 30px -12px rgba(23, 21, 37, 0.2)',
            }}
          >
            <Icon
              size={18}
              style={{color: accentColor}}
              className="shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p
              className="text-[14px] font-medium flex-1 leading-snug"
              style={{color: 'var(--pw-text)'}}
            >
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-0.5 rounded-md transition-colors hover:opacity-80 shrink-0 cursor-pointer"
              style={{color: 'var(--pw-text-muted)'}}
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
