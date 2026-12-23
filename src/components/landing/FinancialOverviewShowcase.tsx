import type {CSSProperties} from 'react';

const CATEGORY_ITEMS = [
  {label: 'Food', amount: '₦52,000', pct: 39, color: '#8B5CF6'},
  {label: 'Housing', amount: '₦42,000', pct: 31, color: '#6D28D9'},
  {label: 'Utilities', amount: '₦23,000', pct: 17, color: '#F59E0B'},
  {label: 'Transport', amount: '₦18,000', pct: 13, color: '#3B82F6'},
];

const BUDGET_ITEMS = [
  {label: 'Food', spent: '₦52,000', limit: '₦75,000', pct: 69, status: 'On Track', color: 'var(--pw-success)'},
  {label: 'Utilities', spent: '₦23,000', limit: '₦30,000', pct: 77, status: 'Approaching', color: 'var(--pw-warning)'},
  {label: 'Transport', spent: '₦18,000', limit: '₦35,000', pct: 51, status: 'On Track', color: 'var(--pw-success)'},
];

export function FinancialOverviewShowcase() {
  // SVG doughnut circumference for r=54
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let offsetAccumulator = 0;

  return (
    <div
      className="pw-preview-window rounded-[20px] border p-5 sm:p-6 flex flex-col gap-5"
      style={{
        backgroundColor: 'var(--pw-surface)',
        borderColor: 'var(--pw-border)',
      }}
    >
      {/* Top row: Category Doughnut + Legend */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
        <div className="sm:col-span-5 flex items-center justify-center">
          <div className="pw-donut-wrap relative w-[156px] h-[156px]">
            <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" role="img" aria-label="Illustrative spending breakdown doughnut chart">
              {CATEGORY_ITEMS.map((item) => {
                const dash = (item.pct / 100) * circumference;
                const currentOffset = offsetAccumulator;
                offsetAccumulator += dash;
                return (
                  <circle
                    key={item.label}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={item.color}
                    strokeWidth="16"
                    strokeDasharray={`${Math.max(0, dash - 4)} ${circumference}`}
                    strokeDashoffset={-currentOffset}
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[11px] font-medium" style={{color: 'var(--pw-text-muted)'}}>
                Total Spent
              </span>
              <span
                className="pw-tabular text-[17px] font-bold tracking-[-0.02em] mt-0.5"
                style={{color: 'var(--pw-text)'}}
              >
                ₦135,000
              </span>
            </div>
          </div>
        </div>

        <div className="sm:col-span-7 flex flex-col gap-2.5">
          <p className="text-[13.5px] font-semibold mb-0.5" style={{color: 'var(--pw-text)'}}>
            Spending by Category
          </p>
          {CATEGORY_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-3 text-[13px]">
              <span className="inline-flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{backgroundColor: item.color}}
                  aria-hidden="true"
                />
                <span className="font-medium truncate" style={{color: 'var(--pw-text)'}}>
                  {item.label}
                </span>
              </span>
              <span className="pw-tabular shrink-0 flex items-center gap-2">
                <span style={{color: 'var(--pw-text-secondary)'}}>{item.amount}</span>
                <span className="text-[11.5px] w-8 text-right" style={{color: 'var(--pw-text-muted)'}}>
                  {item.pct}%
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="border-t" style={{borderColor: 'var(--pw-border)'}} />

      {/* Middle: Budget Progress */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <p className="text-[13.5px] font-semibold" style={{color: 'var(--pw-text)'}}>
            Monthly Budget Progress
          </p>
          <span className="text-[12px]" style={{color: 'var(--pw-text-muted)'}}>
            3 active limits
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {BUDGET_ITEMS.map((item, idx) => (
            <div key={item.label}>
              <div className="flex items-center justify-between gap-2 text-[12.5px] mb-1.5">
                <span className="font-medium" style={{color: 'var(--pw-text)'}}>
                  {item.label}{' '}
                  <span className="font-normal" style={{color: item.color}}>
                    · {item.status}
                  </span>
                </span>
                <span className="pw-tabular" style={{color: 'var(--pw-text-muted)'}}>
                  {item.spent} / {item.limit}
                </span>
              </div>
              <div
                className="h-2 w-full rounded-full overflow-hidden"
                style={{backgroundColor: 'var(--pw-surface-secondary)'}}
              >
                <div
                  className="h-full rounded-full pw-bar-grow"
                  style={
                    {
                      width: `${item.pct}%`,
                      backgroundColor: item.color,
                      '--pw-delay': `${180 + idx * 120}ms`,
                    } as CSSProperties
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="border-t" style={{borderColor: 'var(--pw-border)'}} />

      {/* Bottom: Income vs Expenses Summary */}
      <div className="grid grid-cols-3 gap-3 text-left pw-tabular">
        <div>
          <p className="text-[11.5px]" style={{color: 'var(--pw-text-muted)'}}>
            Income
          </p>
          <p className="text-[15px] sm:text-[16px] font-bold mt-0.5" style={{color: 'var(--pw-success)'}}>
            ₦380,000
          </p>
        </div>
        <div>
          <p className="text-[11.5px]" style={{color: 'var(--pw-text-muted)'}}>
            Expenses
          </p>
          <p className="text-[15px] sm:text-[16px] font-bold mt-0.5" style={{color: 'var(--pw-danger)'}}>
            ₦135,000
          </p>
        </div>
        <div>
          <p className="text-[11.5px]" style={{color: 'var(--pw-text-muted)'}}>
            Remaining
          </p>
          <p className="text-[15px] sm:text-[16px] font-bold mt-0.5" style={{color: 'var(--pw-primary)'}}>
            ₦245,000
          </p>
        </div>
      </div>
    </div>
  );
}
