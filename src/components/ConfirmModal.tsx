import {useEffect, useRef} from 'react';
import {AlertTriangle, Database, X} from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  variant?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel,
  variant = 'danger',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const timer = window.setTimeout(() => cancelRef.current?.focus(), 20);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onCancel]);

  if (!isOpen) {
    return null;
  }

  const isDanger = variant === 'danger';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-describedby="confirm-modal-message"
    >
      <div
        className="pw-animate-fade fixed inset-0 backdrop-blur-[3px]"
        style={{backgroundColor: 'var(--pw-modal-backdrop)'}}
        onClick={onCancel}
        aria-hidden="true"
      />
      <div
        className="pw-animate-modal relative z-10 w-full max-w-[420px] border p-6"
        style={{
          backgroundColor: 'var(--pw-surface)',
          borderColor: 'var(--pw-border)',
          borderRadius: 'var(--pw-radius-modal)',
          boxShadow: '0 24px 64px -20px rgba(15, 13, 26, 0.35)',
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: isDanger ? 'var(--pw-danger-bg)' : 'var(--pw-primary-soft)',
              color: isDanger ? 'var(--pw-danger)' : 'var(--pw-primary)',
            }}
          >
            {isDanger ? <AlertTriangle size={20} /> : <Database size={20} />}
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
            style={{color: 'var(--pw-text-muted)'}}
          >
            <X size={18} />
          </button>
        </div>

        <h2
          id="confirm-modal-title"
          className="mt-4 text-[18px] font-bold tracking-[-0.015em]"
          style={{color: 'var(--pw-text)'}}
        >
          {title}
        </h2>
        <p
          id="confirm-modal-message"
          className="mt-2 text-[14px] leading-relaxed"
          style={{color: 'var(--pw-text-secondary)'}}
        >
          {message}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="pw-btn-secondary h-10 px-4 text-[14px] font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`${isDanger ? 'pw-btn-danger' : 'pw-btn-primary'} h-10 px-4 text-[14px] font-semibold cursor-pointer`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
