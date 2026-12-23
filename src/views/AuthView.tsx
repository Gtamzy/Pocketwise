import {useState} from 'react';
import type {FormEvent} from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Moon,
  RefreshCw,
  Sun,
  User,
} from 'lucide-react';
import {PocketwiseLogo} from '../components/PocketwiseLogo';
import type {ThemeMode} from '../types/finance';

export type AuthMode = 'login' | 'signup';

interface AuthViewProps {
  mode: AuthMode;
  theme: ThemeMode;
  unverifiedEmail?: string | null;
  onModeChange: (mode: AuthMode) => void;
  onToggleTheme: () => void;
  onBackHome: () => void;
  onGoogleAuth: () => Promise<void>;
  onEmailLogin: (email: string, password: string) => Promise<void>;
  onEmailSignup: (firstName: string, lastName: string, email: string, password: string) => Promise<void>;
  onResetPassword: (email: string) => Promise<void>;
  onResendVerification?: () => Promise<void>;
  onRefreshVerification?: () => Promise<void>;
  onSignOut?: () => Promise<void>;
}

const STEPS = [
  {
    number: 1,
    title: 'Access your account',
    description: 'Sign in with Google or email to unlock your workspace.',
  },
  {
    number: 2,
    title: 'Track income & expenses',
    description: 'Log Naira transactions in seconds from any device.',
  },
  {
    number: 3,
    title: 'Plan monthly budgets',
    description: 'Set category limits and monitor your progress clearly.',
  },
];

function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function mapAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('auth/popup-closed-by-user') || raw.includes('auth/cancelled-popup-request')) {
    return '';
  }
  if (raw.includes('auth/popup-blocked')) {
    return 'Your browser blocked the sign-in popup. Please allow popups and try again.';
  }
  if (raw.includes('auth/operation-not-allowed')) {
    return 'Email & Password sign-in is not enabled yet for this project. Use Continue with Google, or enable Email/Password in Firebase Console under Authentication → Sign-in method.';
  }
  if (
    raw.includes('auth/invalid-credential') ||
    raw.includes('auth/wrong-password') ||
    raw.includes('auth/user-not-found')
  ) {
    return 'Incorrect email or password. Please check your details and try again.';
  }
  if (raw.includes('auth/email-already-in-use')) {
    return 'An account with this email already exists. Try logging in instead.';
  }
  if (raw.includes('auth/invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (raw.includes('auth/weak-password')) {
    return 'Password is too weak. Use at least 8 characters with letters and numbers.';
  }
  if (raw.includes('auth/too-many-requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (raw.includes('auth/network-request-failed')) {
    return 'Network error. Please check your connection and try again.';
  }
  return 'Could not complete sign in. Please try again.';
}

export function AuthView({
  mode,
  theme,
  unverifiedEmail,
  onModeChange,
  onToggleTheme,
  onBackHome,
  onGoogleAuth,
  onEmailLogin,
  onEmailSignup,
  onResetPassword,
  onResendVerification,
  onRefreshVerification,
  onSignOut,
}: AuthViewProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState<'none' | 'google' | 'email' | 'reset' | 'verify'>('none');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const isSignup = mode === 'signup';
  const busy = submitting !== 'none';

  const switchMode = (next: AuthMode) => {
    setError('');
    setNotice('');
    onModeChange(next);
  };

  const handleGoogle = async () => {
    setError('');
    setNotice('');
    setSubmitting('google');
    try {
      await onGoogleAuth();
    } catch (err) {
      const msg = mapAuthError(err);
      if (msg) setError(msg);
    } finally {
      setSubmitting('none');
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (isSignup) {
      if (!firstName.trim()) {
        setError('Please enter your first name.');
        return;
      }
      if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
        setError('Password must be at least 8 characters and include a letter and a number.');
        return;
      }
    } else if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting('email');
    try {
      if (isSignup) {
        await onEmailSignup(firstName.trim(), lastName.trim(), cleanEmail, password);
      } else {
        await onEmailLogin(cleanEmail, password);
      }
    } catch (err) {
      const msg = mapAuthError(err);
      if (msg) setError(msg);
    } finally {
      setSubmitting('none');
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    setNotice('');
    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Enter your email address above first, then click Forgot password.');
      return;
    }
    setSubmitting('reset');
    try {
      await onResetPassword(cleanEmail);
      setNotice(`Password reset link sent to ${cleanEmail}. Check your inbox.`);
    } catch (err) {
      const msg = mapAuthError(err);
      if (msg) setError(msg);
    } finally {
      setSubmitting('none');
    }
  };

  const handleResend = async () => {
    if (!onResendVerification) return;
    setError('');
    setNotice('');
    setSubmitting('verify');
    try {
      await onResendVerification();
      setNotice('Verification email sent. Check your inbox and spam folder.');
    } catch (err) {
      setError(mapAuthError(err) || 'Could not resend email. Please try again.');
    } finally {
      setSubmitting('none');
    }
  };

  const handleCheckVerified = async () => {
    if (!onRefreshVerification) return;
    setError('');
    setNotice('');
    setSubmitting('verify');
    try {
      await onRefreshVerification();
    } catch (err) {
      setError(mapAuthError(err) || 'Could not refresh status. Please try again.');
    } finally {
      setSubmitting('none');
    }
  };

  return (
    <div
      className="min-h-dvh w-full flex flex-col items-center justify-center p-4 sm:p-6 lg:p-10 relative overflow-x-clip"
      style={{backgroundColor: 'var(--pw-bg)', color: 'var(--pw-text)'}}
    >
      {/* Top Bar: Back Home + Theme Toggle */}
      <div className="w-full max-w-[1040px] flex items-center justify-between mb-5 sm:mb-6">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-[14px] font-medium transition-colors hover:text-[#8B5CF6] cursor-pointer"
          style={{color: 'var(--pw-text-secondary)'}}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to home</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          className="w-9 h-9 rounded-[10px] border flex items-center justify-center transition-colors cursor-pointer"
          style={{
            backgroundColor: 'var(--pw-surface)',
            borderColor: 'var(--pw-border)',
            color: 'var(--pw-text-secondary)',
          }}
        >
          {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
        </button>
      </div>

      {/* Main Split Card */}
      <div
        className="pw-auth-enter w-full max-w-[1040px] rounded-[24px] border overflow-hidden grid grid-cols-1 lg:grid-cols-12 pw-preview-window"
        style={{
          backgroundColor: 'var(--pw-surface)',
          borderColor: 'var(--pw-border)',
        }}
      >
        {/* Left Branded Violet Panel */}
        <aside
          className="hidden lg:flex lg:col-span-5 flex-col justify-between p-9 relative overflow-hidden"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(ellipse 90% 60% at 30% 10%, rgba(139, 92, 246, 0.42) 0%, rgba(56, 30, 114, 0.35) 38%, #100d1b 82%)'
                : 'radial-gradient(ellipse 95% 65% at 25% 8%, rgba(139, 92, 246, 0.22) 0%, rgba(237, 233, 254, 0.85) 52%, #f5f3ff 100%)',
            borderRight: '1px solid var(--pw-border)',
          }}
        >
          <div className="relative z-10">
            <PocketwiseLogo size={32} />
          </div>

          <div className="relative z-10 my-10">
            <h2
              className="text-[30px] font-bold tracking-[-0.03em] leading-[1.14]"
              style={{color: 'var(--pw-text)'}}
            >
              {unverifiedEmail
                ? 'Confirm your email'
                : isSignup
                  ? 'Begin your financial journey'
                  : 'Welcome back to clarity'}
            </h2>
            <p
              className="mt-3 text-[14.5px] leading-relaxed max-w-[300px]"
              style={{color: 'var(--pw-text-secondary)'}}
            >
              {unverifiedEmail
                ? 'One quick check keeps your financial records protected.'
                : 'Follow these simple steps to manage your income, expenses, and budgets in one place.'}
            </p>

            <div className="mt-7 flex flex-col gap-3">
              {STEPS.map((step, idx) => {
                const isActive = idx === 0;
                return (
                  <div
                    key={step.number}
                    className={`flex items-start gap-3.5 px-4 py-3.5 rounded-[14px] border transition-all duration-200 ${
                      idx === 0 ? 'pw-rise' : idx === 1 ? 'pw-rise-delay-1' : 'pw-rise-delay-2'
                    }`}
                    style={{
                      backgroundColor: isActive
                        ? '#8B5CF6'
                        : theme === 'dark'
                          ? 'rgba(255, 255, 255, 0.04)'
                          : 'rgba(255, 255, 255, 0.72)',
                      borderColor: isActive
                        ? '#8B5CF6'
                        : theme === 'dark'
                          ? 'rgba(255, 255, 255, 0.08)'
                          : 'rgba(139, 92, 246, 0.16)',
                      boxShadow: isActive ? '0 10px 26px -10px rgba(139, 92, 246, 0.55)' : 'none',
                    }}
                  >
                    <span
                      className="w-6 h-6 rounded-full text-[12px] font-bold flex items-center justify-center shrink-0 mt-0.5 pw-tabular"
                      style={{
                        backgroundColor: isActive
                          ? 'rgba(255, 255, 255, 0.24)'
                          : 'var(--pw-primary-soft)',
                        color: isActive ? '#ffffff' : 'var(--pw-primary)',
                      }}
                    >
                      {step.number}
                    </span>
                    <div className="min-w-0">
                      <p
                        className="text-[14px] font-semibold leading-snug"
                        style={{color: isActive ? '#ffffff' : 'var(--pw-text)'}}
                      >
                        {step.title}
                      </p>
                      <p
                        className="text-[12.5px] leading-snug mt-0.5"
                        style={{
                          color: isActive
                            ? 'rgba(255, 255, 255, 0.86)'
                            : 'var(--pw-text-secondary)',
                        }}
                      >
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="relative z-10 text-[12.5px]" style={{color: 'var(--pw-text-muted)'}}>
            Private account workspace · Nigerian Naira (₦)
          </p>
        </aside>

        {/* Right Auth Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          {/* Mobile Logo */}
          <div className="lg:hidden mb-6 flex justify-center">
            <PocketwiseLogo size={32} />
          </div>

          {unverifiedEmail ? (
            <div className="max-w-[420px] w-full mx-auto text-center pw-animate-fade">
              <div
                className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center mb-5"
                style={{backgroundColor: 'var(--pw-primary-soft)', color: 'var(--pw-primary)'}}
              >
                <Mail size={26} aria-hidden="true" />
              </div>
              <h1 className="text-[24px] sm:text-[26px] font-bold tracking-[-0.025em]">
                Verify your email
              </h1>
              <p
                className="mt-2.5 text-[14.5px] leading-relaxed"
                style={{color: 'var(--pw-text-secondary)'}}
              >
                We sent a verification link to{' '}
                <strong style={{color: 'var(--pw-text)'}}>{unverifiedEmail}</strong>. Click the
                link in your inbox to unlock your Pocketwise dashboard.
              </p>

              {error && (
                <div
                  role="alert"
                  className="mt-4 px-3.5 py-2.5 rounded-[10px] text-[13px] font-medium text-left"
                  style={{backgroundColor: 'var(--pw-danger-bg)', color: 'var(--pw-danger)'}}
                >
                  {error}
                </div>
              )}

              {notice && (
                <div
                  role="status"
                  className="mt-4 px-3.5 py-2.5 rounded-[10px] text-[13px] font-medium flex items-center gap-2 text-left"
                  style={{backgroundColor: 'var(--pw-success-bg)', color: 'var(--pw-success)'}}
                >
                  <CheckCircle2 size={16} className="shrink-0" aria-hidden="true" />
                  <span>{notice}</span>
                </div>
              )}

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleCheckVerified}
                  disabled={busy}
                  className="pw-btn-primary h-11 w-full inline-flex items-center justify-center gap-2 text-[14.5px] font-semibold cursor-pointer"
                >
                  {submitting === 'verify' ? (
                    <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <RefreshCw size={16} aria-hidden="true" />
                  )}
                  <span>I&apos;ve verified my email</span>
                </button>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={busy}
                  className="pw-btn-secondary h-11 w-full inline-flex items-center justify-center gap-2 text-[14px] font-semibold cursor-pointer"
                >
                  Resend verification email
                </button>
                <button
                  type="button"
                  onClick={() => void onSignOut?.()}
                  disabled={busy}
                  className="mt-1 h-10 inline-flex items-center justify-center gap-1.5 text-[13.5px] font-medium cursor-pointer transition-colors hover:text-[#8B5CF6]"
                  style={{color: 'var(--pw-text-secondary)'}}
                >
                  <LogOut size={15} aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-[420px] w-full mx-auto">
              {/* Mode Switcher */}
              <div
                className="grid grid-cols-2 p-1 rounded-[12px] border mb-7"
                style={{
                  backgroundColor: 'var(--pw-surface-secondary)',
                  borderColor: 'var(--pw-border)',
                }}
                role="tablist"
                aria-label="Authentication mode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isSignup}
                  onClick={() => switchMode('login')}
                  className="h-9 rounded-[9px] text-[13.5px] font-semibold transition-all cursor-pointer"
                  style={{
                    backgroundColor: !isSignup ? 'var(--pw-surface)' : 'transparent',
                    color: !isSignup ? 'var(--pw-text)' : 'var(--pw-text-secondary)',
                    boxShadow: !isSignup ? 'var(--pw-card-shadow)' : 'none',
                  }}
                >
                  Log In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSignup}
                  onClick={() => switchMode('signup')}
                  className="h-9 rounded-[9px] text-[13.5px] font-semibold transition-all cursor-pointer"
                  style={{
                    backgroundColor: isSignup ? 'var(--pw-surface)' : 'transparent',
                    color: isSignup ? 'var(--pw-text)' : 'var(--pw-text-secondary)',
                    boxShadow: isSignup ? 'var(--pw-card-shadow)' : 'none',
                  }}
                >
                  Sign Up
                </button>
              </div>

              <div className="mb-6">
                <h1 className="text-[24px] sm:text-[26px] font-bold tracking-[-0.025em]">
                  {isSignup ? 'Create your account' : 'Log in to your account'}
                </h1>
                <p
                  className="mt-1.5 text-[14.5px]"
                  style={{color: 'var(--pw-text-secondary)'}}
                >
                  {isSignup
                    ? 'Enter your details below to start tracking your finances.'
                    : 'Sign in to access your Pocketwise dashboard.'}
                </p>
              </div>

              {/* Google Sign-In Button */}
              <button
                type="button"
                onClick={handleGoogle}
                disabled={busy}
                className="pw-btn-secondary h-11 w-full inline-flex items-center justify-center gap-2.5 text-[14.5px] font-semibold cursor-pointer disabled:opacity-60"
              >
                {submitting === 'google' ? (
                  <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                ) : (
                  <GoogleGlyph />
                )}
                <span>{isSignup ? 'Sign up with Google' : 'Continue with Google'}</span>
              </button>

              {/* Divider */}
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1" style={{backgroundColor: 'var(--pw-border)'}} />
                <span className="text-[12.5px] font-medium" style={{color: 'var(--pw-text-muted)'}}>
                  Or continue with email
                </span>
                <div className="h-px flex-1" style={{backgroundColor: 'var(--pw-border)'}} />
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-4 px-3.5 py-2.5 rounded-[10px] text-[13px] leading-snug font-medium"
                  style={{backgroundColor: 'var(--pw-danger-bg)', color: 'var(--pw-danger)'}}
                >
                  {error}
                </div>
              )}

              {notice && (
                <div
                  role="status"
                  className="mb-4 px-3.5 py-2.5 rounded-[10px] text-[13px] leading-snug font-medium flex items-start gap-2"
                  style={{backgroundColor: 'var(--pw-success-bg)', color: 'var(--pw-success)'}}
                >
                  <CheckCircle2 size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{notice}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                {isSignup && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label
                        htmlFor="auth-first-name"
                        className="block text-[13px] font-medium mb-1.5"
                        style={{color: 'var(--pw-text-secondary)'}}
                      >
                        First Name
                      </label>
                      <div className="relative">
                        <User
                          size={16}
                          aria-hidden="true"
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          style={{color: 'var(--pw-text-muted)'}}
                        />
                        <input
                          id="auth-first-name"
                          type="text"
                          autoComplete="given-name"
                          value={firstName}
                          onChange={(e) => {
                            setFirstName(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder="e.g. Korede"
                          maxLength={30}
                          className="pw-input w-full h-11 pl-10 pr-3.5 text-[14.5px]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="auth-last-name"
                        className="block text-[13px] font-medium mb-1.5"
                        style={{color: 'var(--pw-text-secondary)'}}
                      >
                        Last Name
                      </label>
                      <div className="relative">
                        <User
                          size={16}
                          aria-hidden="true"
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          style={{color: 'var(--pw-text-muted)'}}
                        />
                        <input
                          id="auth-last-name"
                          type="text"
                          autoComplete="family-name"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="e.g. Ajao"
                          maxLength={30}
                          className="pw-input w-full h-11 pl-10 pr-3.5 text-[14.5px]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-[13px] font-medium mb-1.5"
                    style={{color: 'var(--pw-text-secondary)'}}
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <Mail
                      size={16}
                      aria-hidden="true"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      style={{color: 'var(--pw-text-muted)'}}
                    />
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="you@example.com"
                      maxLength={120}
                      className="pw-input w-full h-11 pl-10 pr-3.5 text-[14.5px]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="auth-password"
                      className="text-[13px] font-medium"
                      style={{color: 'var(--pw-text-secondary)'}}
                    >
                      Password
                    </label>
                    {!isSignup && (
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        disabled={busy}
                        className="text-[12.5px] font-semibold transition-colors hover:underline cursor-pointer"
                        style={{color: 'var(--pw-primary)'}}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock
                      size={16}
                      aria-hidden="true"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      style={{color: 'var(--pw-text-muted)'}}
                    />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={isSignup ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Enter your password"
                      maxLength={128}
                      className="pw-input w-full h-11 pl-10 pr-11 text-[14.5px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                      style={{color: 'var(--pw-text-muted)'}}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {isSignup && (
                    <p className="mt-1.5 text-[12px]" style={{color: 'var(--pw-text-muted)'}}>
                      Must be at least 8 characters with a letter and a number.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="mt-1 pw-btn-primary h-11 w-full inline-flex items-center justify-center gap-2 text-[14.5px] font-semibold cursor-pointer"
                >
                  {submitting === 'email' && (
                    <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                  )}
                  <span>{isSignup ? 'Sign Up' : 'Log In'}</span>
                </button>
              </form>

              <p
                className="mt-6 text-center text-[13.5px]"
                style={{color: 'var(--pw-text-secondary)'}}
              >
                {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button
                  type="button"
                  onClick={() => switchMode(isSignup ? 'login' : 'signup')}
                  className="font-semibold hover:underline cursor-pointer"
                  style={{color: 'var(--pw-primary)'}}
                >
                  {isSignup ? 'Log In' : 'Sign Up'}
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
