import {useEffect, useState} from 'react';
import {CheckCircle2, Loader2, Mail, RefreshCw, X} from 'lucide-react';

interface EmailVerificationBannerProps {
  email: string;
  onResend: () => Promise<void>;
  onRefresh: () => Promise<void>;
  onDismiss: () => void;
}

const RESEND_COOLDOWN_SECONDS = 60;

function mapVerifyError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('auth/too-many-requests')) {
    return 'Please wait a moment before requesting another verification email.';
  }
  if (raw.includes('auth/network-request-failed')) {
    return 'Network error. Please check your connection and try again.';
  }
  return 'Could not send verification email right now. Please try again.';
}

export function EmailVerificationBanner({
  email,
  onResend,
  onRefresh,
  onDismiss,
}: EmailVerificationBannerProps) {
  const [busyAction, setBusyAction] = useState<'none' | 'resend' | 'refresh'>('none');
  const [cooldown, setCooldown] = useState(0);
  const [statusMessage, setStatusMessage] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (busyAction !== 'none' || cooldown > 0) return;
    setStatusMessage(null);
    setBusyAction('resend');
    try {
      await onResend();
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setStatusMessage({
        kind: 'success',
        text: 'Verification email sent. Check your inbox and spam folder.',
      });
    } catch (err) {
      setStatusMessage({
        kind: 'error',
        text: mapVerifyError(err),
      });
    } finally {
      setBusyAction('none');
    }
  };

  const handleRefresh = async () => {
    if (busyAction !== 'none') return;
    setStatusMessage(null);
    setBusyAction('refresh');
    try {
      await onRefresh();
    } catch {
      setStatusMessage({
        kind: 'error',
        text: 'Could not check verification status. Please try again.',
      });
    } finally {
      setBusyAction('none');
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-5 rounded-[14px] border px-4 py-3.5 transition-colors"
      style={{
        backgroundColor: 'var(--pw-surface)',
        borderColor: 'var(--pw-warning)',
        boxShadow: 'var(--pw-card-shadow)',
      }}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className="w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 mt-0.5"
            style={{backgroundColor: 'var(--pw-warning-bg)', color: 'var(--pw-warning)'}}
          >
            <Mail size={18} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[13.5px] font-semibold leading-snug" style={{color: 'var(--pw-text)'}}>
              Verify your email to unlock saving changes
            </p>
            <p
              className="text-[12.5px] leading-relaxed mt-0.5 break-words"
              style={{color: 'var(--pw-text-secondary)'}}
            >
              We sent a link to <strong style={{color: 'var(--pw-text)'}}>{email}</strong>. You can
              explore your dashboard now; creating, editing, or deleting cloud records enables once
              verified.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 sm:pl-3">
          <button
            type="button"
            onClick={handleResend}
            disabled={busyAction !== 'none' || cooldown > 0}
            className="pw-btn-secondary h-8.5 px-3 text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {busyAction === 'resend' && <Loader2 size={13} className="animate-spin" aria-hidden="true" />}
            <span>{cooldown > 0 ? `Resend (${cooldown}s)` : 'Resend email'}</span>
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={busyAction !== 'none'}
            className="pw-btn-primary h-8.5 px-3 text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {busyAction === 'refresh' ? (
              <Loader2 size={13} className="animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw size={13} aria-hidden="true" />
            )}
            <span>I&apos;ve verified</span>
          </button>

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss email verification reminder"
            className="w-8 h-8 rounded-[8px] flex items-center justify-center transition-colors hover:bg-[var(--pw-surface-secondary)] cursor-pointer shrink-0"
            style={{color: 'var(--pw-text-muted)'}}
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className="mt-2.5 flex items-center gap-1.5 text-[12.5px] font-medium pl-12"
          style={{
            color:
              statusMessage.kind === 'success' ? 'var(--pw-success)' : 'var(--pw-danger)',
          }}
        >
          {statusMessage.kind === 'success' && (
            <CheckCircle2 size={14} className="shrink-0" aria-hidden="true" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}
    </div>
  );
}
