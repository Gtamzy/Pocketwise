import type {ReactNode} from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  secondaryAction?: ReactNode;
  compact?: boolean;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${
        compact ? 'py-8 px-4' : 'py-12 px-6'
      }`}
    >
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
        style={{
          backgroundColor: 'var(--pw-surface-secondary)',
          color: 'var(--pw-primary)',
        }}
      >
        {icon}
      </div>
      <h3
        className="text-[16px] font-semibold mb-1.5"
        style={{color: 'var(--pw-text)'}}
      >
        {title}
      </h3>
      <p
        className="text-[14px] leading-relaxed max-w-sm"
        style={{color: 'var(--pw-text-secondary)'}}
      >
        {description}
      </p>
      {(action || secondaryAction) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
