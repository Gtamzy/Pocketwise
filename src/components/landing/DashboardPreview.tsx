import type {CSSProperties} from 'react';
import {ArrowDownLeft, ArrowUpRight, Briefcase, Car, Laptop, Utensils, Wallet, Zap} from 'lucide-react';
import {PocketwiseLogo} from '../PocketwiseLogo';

const PREVIEW_TRANSACTIONS = [
  {
    title: 'Monthly Salary',
    category: 'Income',
    amount: '+₦350,000',
    income: true,
    icon: Briefcase,
  },
  {
    title: 'Groceries',
    category: 'Food',
    amount: '-₦25,000',
    income: false,
    icon: Utensils,
  },
  {
    title: 'Transport',
    category: 'Transport',
    amount: '-₦8,000',
    income: false,
    icon: Car,
  },
  {
    title: 'Freelance Payment',
    category: 'Income',
    amount: '+₦30,000',
    income: true,
    icon: Laptop,
  },
  {
    title: 'Internet Subscription',
    category: 'Utilities',
    amount: '-₦15,000',
    income: false,
    icon: Zap,
  },
];

export function DashboardPreview() {
  return (
    <div className="relative w-full max-w-[980px] mx-auto">
      {/* Subtle ambient violet glow behind the preview frame */}
      <div
        aria-hidden="true"
        className="pw-glow-drift pointer-events-none absolute -inset-x-6 -top-8 bottom-4 rounded-[36px] opacity-85 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse 72% 62% at 50% 34%, rgba(139, 92, 246, 0.38), rgba(167, 139, 250, 0.14) 52%, transparent 78%)',
        }}
      />

      {/* Application Window */}
      <div
        className="pw-preview-window pw-float-gentle relative rounded-[20px] border overflow-hidden text-left"
        style={{
          backgroundColor: 'var(--pw-surface)',
          borderColor: 'var(--pw-border)',
        }}
      >
        {/* Window Top Bar */}
        <div
          className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b"
          style={{
            borderColor: 'var(--pw-border)',
            backgroundColor: 'var(--pw-surface-secondary)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <PocketwiseLogo size={24} showWordmark={false} />
            <span
              className="text-[13.5px] font-semibold truncate"
              style={{color: 'var(--pw-text)'}}
            >
              Pocketwise Overview
            </span>
          </div>
          <span
            className="text-[12px] font-medium whitespace-nowrap"
            style={{color: 'var(--pw-text-muted)'}}
          >
            Illustrative Preview
          </span>
        </div>

        {/* Preview Body */}
        <div className="p-4 sm:p-6 flex flex-col gap-4 sm:gap-5">
          {/* 3 KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="pw-balance-card p-3.5 sm:p-4 min-w-0">
              <div className="flex items-center justify-between gap-1">
                <span
                  className="text-[12px] font-medium truncate"
                  style={{color: 'var(--pw-text-secondary)'}}
                >
                  Total Balance
                </span>
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{backgroundColor: 'var(--pw-primary)', color: '#fff'}}
                >
                  <Wallet size={14} aria-hidden="true" />
                </div>
              </div>
              <p
                className="pw-tabular text-[20px] sm:text-[22px] font-bold tracking-[-0.025em] mt-2 truncate"
                style={{color: 'var(--pw-text)'}}
              >
                ₦245,000
              </p>
            </div>

            <div className="pw-card p-3.5 sm:p-4 min-w-0">
              <div className="flex items-center justify-between gap-1">
                <span
                  className="text-[12px] font-medium truncate"
                  style={{color: 'var(--pw-text-secondary)'}}
                >
                  Total Income
                </span>
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--pw-success-bg)',
                    color: 'var(--pw-success)',
                  }}
                >
                  <ArrowDownLeft size={14} aria-hidden="true" />
                </div>
              </div>
              <p
                className="pw-tabular text-[20px] sm:text-[22px] font-bold tracking-[-0.025em] mt-2 truncate"
                style={{color: 'var(--pw-success)'}}
              >
                ₦380,000
              </p>
            </div>

            <div className="pw-card p-3.5 sm:p-4 min-w-0">
              <div className="flex items-center justify-between gap-1">
                <span
                  className="text-[12px] font-medium truncate"
                  style={{color: 'var(--pw-text-secondary)'}}
                >
                  Total Expenses
                </span>
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--pw-danger-bg)',
                    color: 'var(--pw-danger)',
                  }}
                >
                  <ArrowUpRight size={14} aria-hidden="true" />
                </div>
              </div>
              <p
                className="pw-tabular text-[20px] sm:text-[22px] font-bold tracking-[-0.025em] mt-2 truncate"
                style={{color: 'var(--pw-danger)'}}
              >
                ₦135,000
              </p>
            </div>
          </div>

          {/* Chart + Recent Transactions side-by-side on desktop */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
            {/* Chart Card */}
            <div className="pw-card p-4 sm:p-5 lg:col-span-7 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[14px] font-semibold" style={{color: 'var(--pw-text)'}}>
                    Income vs Expenses
                  </p>
                  <p className="text-[12px]" style={{color: 'var(--pw-text-muted)'}}>
                    6-month cashflow overview
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[11.5px]" style={{color: 'var(--pw-text-secondary)'}}>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{backgroundColor: '#8B5CF6'}} aria-hidden="true" />
                    Income
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{backgroundColor: '#FB7185'}} aria-hidden="true" />
                    Expenses
                  </span>
                </div>
              </div>

              <div className="w-full h-[156px] sm:h-[180px]">
                <svg
                  viewBox="0 0 520 156"
                  className="w-full h-full overflow-visible"
                  role="img"
                  aria-label="Illustrative income and expenses trend chart"
                >
                  <defs>
                    <linearGradient id="pwPreviewAreaViolet" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="pwPreviewAreaRose" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FB7185" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {[22, 58, 94, 130].map((y) => (
                    <line
                      key={y}
                      x1="8"
                      y1={y}
                      x2="512"
                      y2={y}
                      stroke="currentColor"
                      strokeOpacity="0.08"
                      strokeDasharray="4 4"
                    />
                  ))}

                  <path
                    d="M16 96 C70 90, 95 68, 148 70 C205 72, 232 46, 286 50 C340 54, 368 34, 422 38 C458 40, 484 26, 504 22 L504 130 L16 130 Z"
                    fill="url(#pwPreviewAreaViolet)"
                    className="pw-draw-area"
                  />
                  <path
                    d="M16 96 C70 90, 95 68, 148 70 C205 72, 232 46, 286 50 C340 54, 368 34, 422 38 C458 40, 484 26, 504 22"
                    fill="none"
                    stroke="#8B5CF6"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    pathLength={1}
                    className="pw-draw-line"
                  />

                  <path
                    d="M16 114 C74 108, 102 102, 148 104 C206 106, 236 90, 286 94 C344 98, 372 86, 422 92 C460 96, 484 82, 504 84 L504 130 L16 130 Z"
                    fill="url(#pwPreviewAreaRose)"
                    className="pw-draw-area"
                    style={{'--pw-delay': '520ms'} as CSSProperties}
                  />
                  <path
                    d="M16 114 C74 108, 102 102, 148 104 C206 106, 236 90, 286 94 C344 98, 372 86, 422 92 C460 96, 484 82, 504 84"
                    fill="none"
                    stroke="#FB7185"
                    strokeWidth="2"
                    strokeLinecap="round"
                    pathLength={1}
                    className="pw-draw-line"
                    style={{'--pw-delay': '340ms'} as CSSProperties}
                  />

                  <circle cx="422" cy="38" r="6" fill="#8B5CF6" className="pw-pulse-ring" />
                  <circle cx="422" cy="38" r="5" fill="#8B5CF6" stroke="#FFFFFF" strokeWidth="2" />
                  <circle cx="504" cy="22" r="4.5" fill="#8B5CF6" stroke="#FFFFFF" strokeWidth="2" />

                  {['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, i) => (
                    <text
                      key={month}
                      x={16 + i * 97.6}
                      y="150"
                      textAnchor={i === 0 ? 'start' : i === 5 ? 'end' : 'middle'}
                      fontSize="11"
                      fill="var(--pw-text-muted)"
                      style={{fontFamily: 'Plus Jakarta Sans, sans-serif'}}
                    >
                      {month}
                    </text>
                  ))}
                </svg>
              </div>

              {/* Compact budget progress strip */}
              <div
                className="pt-3.5 border-t flex items-center justify-between gap-4"
                style={{borderColor: 'var(--pw-border)'}}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-[12px] mb-1.5">
                    <span className="font-semibold" style={{color: 'var(--pw-text)'}}>
                      Food Budget
                    </span>
                    <span className="pw-tabular" style={{color: 'var(--pw-text-muted)'}}>
                      ₦25,000 / ₦50,000
                    </span>
                  </div>
                  <div
                    className="h-1.5 w-full rounded-full overflow-hidden"
                    style={{backgroundColor: 'var(--pw-surface-secondary)'}}
                  >
                    <div
                      className="h-full rounded-full pw-bar-grow-now"
                      style={{width: '50%', backgroundColor: 'var(--pw-primary)'}}
                    />
                  </div>
                </div>
                <span
                  className="text-[12px] font-semibold shrink-0 pw-tabular"
                  style={{color: 'var(--pw-success)'}}
                >
                  50% used
                </span>
              </div>
            </div>

            {/* Recent Transactions Preview */}
            <div className="pw-card overflow-hidden lg:col-span-5 flex flex-col">
              <div
                className="px-4 py-3 border-b flex items-center justify-between"
                style={{
                  borderColor: 'var(--pw-border)',
                  backgroundColor: 'var(--pw-surface-secondary)',
                }}
              >
                <span className="text-[12.5px] font-semibold" style={{color: 'var(--pw-text)'}}>
                  Recent Transactions
                </span>
                <span className="text-[11.5px]" style={{color: 'var(--pw-text-muted)'}}>
                  5 entries
                </span>
              </div>
              <ul className="flex-1 divide-y" style={{borderColor: 'var(--pw-border)'}}>
                {PREVIEW_TRANSACTIONS.map((tx, idx) => {
                  const Icon = tx.icon;
                  return (
                    <li
                      key={tx.title}
                      className="pw-preview-tx-row px-4 py-2.5 flex items-center justify-between gap-3"
                      style={{
                        borderBottom:
                          idx === PREVIEW_TRANSACTIONS.length - 1
                            ? 'none'
                            : '1px solid var(--pw-border)',
                      }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: tx.income
                              ? 'var(--pw-success-bg)'
                              : 'var(--pw-surface-secondary)',
                            color: tx.income ? 'var(--pw-success)' : 'var(--pw-primary)',
                          }}
                        >
                          <Icon size={14} aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p
                            className="text-[12.5px] font-semibold truncate"
                            style={{color: 'var(--pw-text)'}}
                          >
                            {tx.title}
                          </p>
                          <p className="text-[11px]" style={{color: 'var(--pw-text-muted)'}}>
                            {tx.category}
                          </p>
                        </div>
                      </div>
                      <span
                        className="pw-tabular text-[12.5px] font-semibold whitespace-nowrap shrink-0"
                        style={{
                          color: tx.income ? 'var(--pw-success)' : 'var(--pw-danger)',
                        }}
                      >
                        {tx.amount}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
