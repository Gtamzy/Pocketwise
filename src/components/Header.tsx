import {Menu, Moon, Plus, Sun} from 'lucide-react';
import {formatHeaderDate} from '../lib/format';
import type {NavPage, ThemeMode, UserProfile} from '../types/finance';
import {UserProfileMenu} from './UserProfileMenu';

interface HeaderProps {
  activePage: NavPage;
  theme: ThemeMode;
  profile: UserProfile;
  hasSampleData: boolean;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onAddTransaction: () => void;
  onEditProfile: () => void;
  onRequestLoadSample: () => void;
  onRequestClearSample: () => void;
  onGoHome?: () => void;
  onSignOut?: () => void;
}

const PAGE_COPY: Record<NavPage, {title: string; subtitle: string}> = {
  overview: {
    title: 'Dashboard Overview',
    subtitle: "Here's a summary of your financial activity.",
  },
  transactions: {
    title: 'Transactions',
    subtitle: 'Review, search, filter, and manage all your records.',
  },
  budgets: {
    title: 'Budgets',
    subtitle: 'Set monthly category spending limits and monitor progress.',
  },
  analytics: {
    title: 'Analytics',
    subtitle: 'Understand income, expenses, and spending trends over time.',
  },
};

export function Header({
  activePage,
  theme,
  profile,
  hasSampleData,
  onToggleTheme,
  onOpenMobileMenu,
  onAddTransaction,
  onEditProfile,
  onRequestLoadSample,
  onRequestClearSample,
  onGoHome,
  onSignOut,
}: HeaderProps) {
  const copy = PAGE_COPY[activePage];
  const currentDate = formatHeaderDate();

  return (
    <header className="w-full pt-5 pb-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1280px] mx-auto flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden mt-0.5 p-2.5 rounded-[10px] border shrink-0 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--pw-surface)',
              borderColor: 'var(--pw-border)',
              color: 'var(--pw-text)',
            }}
          >
            <Menu size={20} />
          </button>
          <div className="min-w-0">
            <h1
              className="text-[24px] md:text-[28px] lg:text-[30px] font-bold tracking-[-0.025em] leading-tight truncate"
              style={{color: 'var(--pw-text)'}}
            >
              {copy.title}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13.5px] sm:text-[14px]">
              <span style={{color: 'var(--pw-text-secondary)'}}>{copy.subtitle}</span>
              <span aria-hidden="true" style={{color: 'var(--pw-text-muted)'}}>
                ·
              </span>
              <span style={{color: 'var(--pw-text-muted)'}}>{currentDate}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="w-10 h-10 rounded-[10px] border flex items-center justify-center transition-colors cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--pw-surface)',
              borderColor: 'var(--pw-border)',
              color: 'var(--pw-text-secondary)',
            }}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          <button
            type="button"
            onClick={onAddTransaction}
            className="pw-btn-primary h-10 px-4 flex items-center justify-center gap-2 text-[14px] font-semibold whitespace-nowrap shrink-0 cursor-pointer flex-1 sm:flex-initial"
          >
            <Plus size={18} strokeWidth={2.2} aria-hidden="true" />
            <span>Add Transaction</span>
          </button>

          <UserProfileMenu
            profile={profile}
            theme={theme}
            placement="header"
            hasSampleData={hasSampleData}
            onEditProfile={onEditProfile}
            onToggleTheme={onToggleTheme}
            onRequestLoadSample={onRequestLoadSample}
            onRequestClearSample={onRequestClearSample}
            onGoHome={onGoHome}
            onSignOut={onSignOut}
          />
        </div>
      </div>
    </header>
  );
}
