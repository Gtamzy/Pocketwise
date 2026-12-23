import {useEffect} from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  PiggyBank,
  X,
} from 'lucide-react';
import type {NavPage, ThemeMode, UserProfile} from '../types/finance';
import {PocketwiseLogo} from './PocketwiseLogo';
import {UserProfileMenu} from './UserProfileMenu';

interface SidebarProps {
  activePage: NavPage;
  theme: ThemeMode;
  profile: UserProfile;
  onNavigate: (page: NavPage) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  hasSampleData: boolean;
  onEditProfile: () => void;
  onToggleTheme: () => void;
  onRequestLoadSample: () => void;
  onRequestClearSample: () => void;
  onGoHome?: () => void;
  onSignOut?: () => void;
}

const NAV_ITEMS: Array<{id: NavPage; label: string; icon: typeof LayoutDashboard}> = [
  {id: 'overview', label: 'Overview', icon: LayoutDashboard},
  {id: 'transactions', label: 'Transactions', icon: ArrowLeftRight},
  {id: 'budgets', label: 'Budgets', icon: PiggyBank},
  {id: 'analytics', label: 'Analytics', icon: BarChart3},
];

export function Sidebar({
  activePage,
  theme,
  profile,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  hasSampleData,
  onEditProfile,
  onToggleTheme,
  onRequestLoadSample,
  onRequestClearSample,
  onGoHome,
  onSignOut,
}: SidebarProps) {
  useEffect(() => {
    if (!mobileOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const handleNavClick = (page: NavPage) => {
    onNavigate(page);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="h-[72px] px-5 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={() => handleNavClick('overview')}
          className="cursor-pointer rounded-lg py-1"
          aria-label="Pocketwise Overview"
        >
          <PocketwiseLogo size={34} />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-lg transition-colors cursor-pointer"
          style={{color: 'var(--pw-text-secondary)'}}
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 flex flex-col gap-1" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const isActive = activePage === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-[14.5px] transition-colors cursor-pointer whitespace-nowrap border"
              style={{
                backgroundColor: isActive ? 'var(--pw-primary-soft)' : 'transparent',
                borderColor: isActive ? 'rgba(139, 92, 246, 0.22)' : 'transparent',
                color: isActive ? 'var(--pw-primary)' : 'var(--pw-text-secondary)',
                fontWeight: isActive ? 600 : 500,
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'var(--pw-surface-secondary)';
                  e.currentTarget.style.color = 'var(--pw-text)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--pw-text-secondary)';
                }
              }}
            >
              <Icon size={20} strokeWidth={isActive ? 2.2 : 1.9} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div
        className="px-3 py-3.5 border-t flex flex-col gap-2.5"
        style={{borderColor: 'var(--pw-border)'}}
      >
        <UserProfileMenu
          profile={profile}
          theme={theme}
          placement="sidebar"
          hasSampleData={hasSampleData}
          onEditProfile={onEditProfile}
          onToggleTheme={onToggleTheme}
          onRequestLoadSample={onRequestLoadSample}
          onRequestClearSample={onRequestClearSample}
          onGoHome={onGoHome}
          onSignOut={onSignOut}
          onMenuAction={onCloseMobile}
        />
        <p
          className="text-[11.5px] leading-relaxed px-2"
          style={{color: 'var(--pw-text-muted)'}}
        >
          Synced privately to your account.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className="hidden lg:flex lg:flex-col lg:w-[252px] lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh border-r transition-colors"
        style={{
          backgroundColor: 'var(--pw-surface)',
          borderColor: 'var(--pw-border)',
        }}
      >
        {sidebarContent}
      </aside>

      {/* Mobile offcanvas drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="pw-animate-fade fixed inset-0 backdrop-blur-[3px]"
            style={{backgroundColor: 'var(--pw-modal-backdrop)'}}
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            className="pw-animate-modal relative z-10 w-[272px] max-w-[82vw] h-full border-r flex flex-col"
            style={{
              backgroundColor: 'var(--pw-surface)',
              borderColor: 'var(--pw-border)',
            }}
          >
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
