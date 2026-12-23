import {useEffect, useRef, useState} from 'react';
import {ChevronDown, Database, Home, LogOut, Moon, Sun, Trash2, UserPen} from 'lucide-react';
import type {ThemeMode, UserProfile} from '../types/finance';

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) {
    return 'PW';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface UserAvatarProps {
  profile: UserProfile;
  size?: number;
}

export function UserAvatar({profile, size = 34}: UserAvatarProps) {
  const initials = getInitials(profile.name);

  if (profile.avatarDataUrl) {
    return (
      <img
        src={profile.avatarDataUrl}
        alt={profile.name}
        referrerPolicy="no-referrer"
        className="rounded-full object-cover shrink-0 border"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderColor: 'var(--pw-border)',
        }}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="rounded-full flex items-center justify-center font-bold text-white shrink-0 select-none"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        fontSize: `${Math.max(11, Math.round(size * 0.36))}px`,
        background: 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25)',
      }}
    >
      {initials}
    </div>
  );
}

interface UserProfileMenuProps {
  profile: UserProfile;
  theme: ThemeMode;
  placement: 'header' | 'sidebar';
  hasSampleData: boolean;
  onEditProfile: () => void;
  onToggleTheme: () => void;
  onRequestLoadSample: () => void;
  onRequestClearSample: () => void;
  onGoHome?: () => void;
  onSignOut?: () => void;
  onMenuAction?: () => void;
}

export function UserProfileMenu({
  profile,
  theme,
  placement,
  hasSampleData,
  onEditProfile,
  onToggleTheme,
  onRequestLoadSample,
  onRequestClearSample,
  onGoHome,
  onSignOut,
  onMenuAction,
}: UserProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleAction = (fn: () => void) => {
    setOpen(false);
    onMenuAction?.();
    fn();
  };

  const isSidebar = placement === 'sidebar';

  return (
    <div ref={containerRef} className={`relative ${isSidebar ? 'w-full' : 'shrink-0'}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${profile.name} account menu`}
        className={`flex items-center gap-2.5 transition-colors cursor-pointer border ${
          isSidebar
            ? 'w-full px-2.5 py-2 rounded-[12px]'
            : 'h-10 pl-1.5 pr-2.5 rounded-[10px]'
        }`}
        style={{
          backgroundColor: open ? 'var(--pw-surface-secondary)' : 'var(--pw-surface)',
          borderColor: open ? 'var(--pw-balance-border)' : 'var(--pw-border)',
          color: 'var(--pw-text)',
        }}
      >
        <UserAvatar profile={profile} size={isSidebar ? 36 : 28} />
        <div
          className={`min-w-0 text-left ${isSidebar ? 'flex-1' : 'hidden sm:block max-w-[128px]'}`}
        >
          <p className="text-[13.5px] font-semibold truncate leading-tight" style={{color: 'var(--pw-text)'}}>
            {profile.name}
          </p>
          {isSidebar && (
            <p className="text-[12px] truncate leading-tight mt-0.5" style={{color: 'var(--pw-text-muted)'}}>
              {profile.subtitle || 'Local workspace'}
            </p>
          )}
        </div>
        <ChevronDown
          size={15}
          aria-hidden="true"
          className={`shrink-0 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          style={{color: 'var(--pw-text-muted)'}}
        />
      </button>

      {open && (
        <div
          role="menu"
          className={`pw-animate-modal absolute z-40 w-[232px] rounded-xl border p-1.5 ${
            isSidebar ? 'bottom-full left-0 mb-2' : 'top-full right-0 mt-2'
          }`}
          style={{
            backgroundColor: 'var(--pw-surface)',
            borderColor: 'var(--pw-border)',
            boxShadow: '0 16px 40px -16px rgba(15, 13, 26, 0.3)',
          }}
        >
          <div
            className="px-3 py-2.5 mb-1 border-b"
            style={{borderColor: 'var(--pw-border)'}}
          >
            <p className="text-[13.5px] font-semibold truncate" style={{color: 'var(--pw-text)'}}>
              {profile.name}
            </p>
            <p className="text-[12px] truncate mt-0.5" style={{color: 'var(--pw-text-muted)'}}>
              {profile.subtitle || 'Saved locally in this browser'}
            </p>
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={() => handleAction(onEditProfile)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer"
            style={{color: 'var(--pw-text)'}}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--pw-surface-secondary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <UserPen size={16} style={{color: 'var(--pw-primary)'}} aria-hidden="true" />
            <span>Edit Profile</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => handleAction(onToggleTheme)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer"
            style={{color: 'var(--pw-text)'}}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--pw-surface-secondary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            {theme === 'light' ? (
              <Moon size={16} style={{color: 'var(--pw-text-secondary)'}} aria-hidden="true" />
            ) : (
              <Sun size={16} style={{color: 'var(--pw-warning)'}} aria-hidden="true" />
            )}
            <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
          </button>

          <div className="my-1 border-t" style={{borderColor: 'var(--pw-border)'}} />

          {onGoHome && (
            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction(onGoHome)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer"
              style={{color: 'var(--pw-text-secondary)'}}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--pw-surface-secondary)';
                e.currentTarget.style.color = 'var(--pw-text)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = 'var(--pw-text-secondary)';
              }}
            >
              <Home size={16} aria-hidden="true" />
              <span>Landing Page</span>
            </button>
          )}

          {hasSampleData ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction(onRequestClearSample)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer"
              style={{color: 'var(--pw-danger)'}}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--pw-danger-bg)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <Trash2 size={16} aria-hidden="true" />
              <span>Remove Sample Data</span>
            </button>
          ) : (
            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction(onRequestLoadSample)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer"
              style={{color: 'var(--pw-text-secondary)'}}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--pw-surface-secondary)';
                e.currentTarget.style.color = 'var(--pw-text)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = 'var(--pw-text-secondary)';
              }}
            >
              <Database size={16} aria-hidden="true" />
              <span>Load Sample Data</span>
            </button>
          )}

          {onSignOut && (
            <>
              <div className="my-1 border-t" style={{borderColor: 'var(--pw-border)'}} />
              <button
                type="button"
                role="menuitem"
                onClick={() => handleAction(onSignOut)}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer"
                style={{color: 'var(--pw-danger)'}}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--pw-danger-bg)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <LogOut size={16} aria-hidden="true" />
                <span>Log Out</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
