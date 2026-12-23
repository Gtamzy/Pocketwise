import {useEffect, useRef} from 'react';
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import {formatCompactNaira, formatNaira} from '../lib/format';
import type {CategoryBreakdownItem, MonthlyTrendPoint, ThemeMode} from '../types/finance';

Chart.register(
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  DoughnutController,
  ArcElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Filler,
);

function getChartThemeTokens(theme: ThemeMode) {
  const isDark = theme === 'dark';
  return {
    textColor: isDark ? '#A5A2B8' : '#666376',
    titleColor: isDark ? '#F5F3FF' : '#171525',
    gridColor: isDark ? 'rgba(255, 255, 255, 0.055)' : 'rgba(23, 21, 37, 0.055)',
    tooltipBg: isDark ? '#1A1E2E' : '#171525',
    tooltipBorder: isDark ? '#2D3347' : 'rgba(255, 255, 255, 0.08)',
    incomeColor: isDark ? '#34D399' : '#16A36A',
    expenseColor: isDark ? '#FB7185' : '#DC4C64',
    violetColor: '#8B5CF6',
    violetLight: '#A78BFA',
    surfaceBorder: isDark ? '#121520' : '#FFFFFF',
  };
}

interface IncomeExpensesBarChartProps {
  data: MonthlyTrendPoint[];
  theme: ThemeMode;
  height?: number;
}

export function IncomeExpensesBarChart({
  data,
  theme,
  height = 280,
}: IncomeExpensesBarChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const tokens = getChartThemeTokens(theme);

    chartRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: data.map((d) => d.shortLabel),
        datasets: [
          {
            label: 'Income',
            data: data.map((d) => d.income),
            backgroundColor: tokens.violetColor,
            hoverBackgroundColor: tokens.violetLight,
            borderRadius: 6,
            borderSkipped: false,
            maxBarThickness: 26,
          },
          {
            label: 'Expenses',
            data: data.map((d) => d.expenses),
            backgroundColor: tokens.expenseColor,
            borderRadius: 6,
            borderSkipped: false,
            maxBarThickness: 26,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              color: tokens.textColor,
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 7,
              boxHeight: 7,
              padding: 16,
              font: {
                family: 'Plus Jakarta Sans, sans-serif',
                size: 12.5,
                weight: 500,
              },
            },
          },
          tooltip: {
            backgroundColor: tokens.tooltipBg,
            borderColor: tokens.tooltipBorder,
            borderWidth: 1,
            titleColor: '#F5F3FF',
            bodyColor: '#E5E7EB',
            padding: 12,
            cornerRadius: 10,
            titleFont: {family: 'Plus Jakarta Sans, sans-serif', size: 13, weight: 600},
            bodyFont: {family: 'Plus Jakarta Sans, sans-serif', size: 12.5},
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${formatNaira(Number(ctx.raw ?? 0))}`,
            },
          },
        },
        scales: {
          x: {
            grid: {display: false},
            border: {display: false},
            ticks: {
              color: tokens.textColor,
              font: {family: 'Plus Jakarta Sans, sans-serif', size: 12},
            },
          },
          y: {
            beginAtZero: true,
            grid: {
              color: tokens.gridColor,
            },
            border: {display: false, dash: [4, 4]},
            ticks: {
              color: tokens.textColor,
              font: {family: 'Plus Jakarta Sans, sans-serif', size: 12},
              maxTicksLimit: 5,
              callback: (value) => formatCompactNaira(Number(value)),
            },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [data, theme]);

  return (
    <div style={{height: `${height}px`}} className="relative w-full">
      <canvas ref={canvasRef} aria-label="Income versus expenses bar chart" role="img" />
    </div>
  );
}

interface IncomeExpensesAreaChartProps {
  data: MonthlyTrendPoint[];
  theme: ThemeMode;
  height?: number;
}

export function IncomeExpensesAreaChart({
  data,
  theme,
  height = 280,
}: IncomeExpensesAreaChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) {
      return;
    }

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const tokens = getChartThemeTokens(theme);
    const isDark = theme === 'dark';

    const violetGradient = ctx2d.createLinearGradient(0, 0, 0, height);
    violetGradient.addColorStop(0, isDark ? 'rgba(139, 92, 246, 0.30)' : 'rgba(139, 92, 246, 0.22)');
    violetGradient.addColorStop(0.75, isDark ? 'rgba(139, 92, 246, 0.04)' : 'rgba(139, 92, 246, 0.03)');
    violetGradient.addColorStop(1, 'rgba(139, 92, 246, 0)');

    const expenseGradient = ctx2d.createLinearGradient(0, 0, 0, height);
    expenseGradient.addColorStop(0, isDark ? 'rgba(251, 113, 133, 0.16)' : 'rgba(220, 76, 100, 0.12)');
    expenseGradient.addColorStop(1, 'rgba(220, 76, 100, 0)');

    chartRef.current = new Chart(canvas, {
      type: 'line',
      data: {
        labels: data.map((d) => d.shortLabel),
        datasets: [
          {
            label: 'Income',
            data: data.map((d) => d.income),
            borderColor: tokens.violetColor,
            backgroundColor: violetGradient,
            borderWidth: 2.25,
            fill: true,
            tension: 0.4,
            pointRadius: 3,
            pointHoverRadius: 6,
            pointBackgroundColor: tokens.violetColor,
            pointBorderColor: tokens.surfaceBorder,
            pointBorderWidth: 2,
            pointHoverBorderWidth: 2.5,
          },
          {
            label: 'Expenses',
            data: data.map((d) => d.expenses),
            borderColor: tokens.expenseColor,
            backgroundColor: expenseGradient,
            borderWidth: 1.85,
            fill: true,
            tension: 0.4,
            pointRadius: 2.5,
            pointHoverRadius: 5.5,
            pointBackgroundColor: tokens.expenseColor,
            pointBorderColor: tokens.surfaceBorder,
            pointBorderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              color: tokens.textColor,
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 7,
              boxHeight: 7,
              padding: 16,
              font: {
                family: 'Plus Jakarta Sans, sans-serif',
                size: 12.5,
                weight: 500,
              },
            },
          },
          tooltip: {
            backgroundColor: tokens.tooltipBg,
            borderColor: tokens.tooltipBorder,
            borderWidth: 1,
            titleColor: '#F5F3FF',
            bodyColor: '#E5E7EB',
            padding: 12,
            cornerRadius: 10,
            displayColors: true,
            boxPadding: 5,
            titleFont: {family: 'Plus Jakarta Sans, sans-serif', size: 13, weight: 600},
            bodyFont: {family: 'Plus Jakarta Sans, sans-serif', size: 12.5},
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${formatNaira(Number(ctx.raw ?? 0))}`,
            },
          },
        },
        scales: {
          x: {
            grid: {display: false},
            border: {display: false},
            ticks: {
              color: tokens.textColor,
              font: {family: 'Plus Jakarta Sans, sans-serif', size: 12},
            },
          },
          y: {
            beginAtZero: true,
            grid: {
              color: tokens.gridColor,
            },
            border: {display: false, dash: [4, 4]},
            ticks: {
              color: tokens.textColor,
              font: {family: 'Plus Jakarta Sans, sans-serif', size: 12},
              maxTicksLimit: 5,
              callback: (value) => formatCompactNaira(Number(value)),
            },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [data, theme, height]);

  return (
    <div style={{height: `${height}px`}} className="relative w-full">
      <canvas ref={canvasRef} aria-label="Income versus expenses area chart" role="img" />
    </div>
  );
}

interface CategoryDoughnutChartProps {
  items: CategoryBreakdownItem[];
  totalExpenses: number;
  theme: ThemeMode;
  centerLabel?: string;
  onSelectCategory?: (category: string) => void;
}

export function CategoryDoughnutChart({
  items,
  totalExpenses,
  theme,
  centerLabel = 'Total Spent',
  onSelectCategory,
}: CategoryDoughnutChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const tokens = getChartThemeTokens(theme);

    chartRef.current = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: items.map((i) => i.category),
        datasets: [
          {
            data: items.map((i) => i.amount),
            backgroundColor: items.map((i) => i.color),
            borderColor: tokens.surfaceBorder,
            borderWidth: 2,
            borderRadius: 5,
            spacing: 2,
            hoverOffset: 5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '74%',
        plugins: {
          legend: {display: false},
          tooltip: {
            backgroundColor: tokens.tooltipBg,
            borderColor: tokens.tooltipBorder,
            borderWidth: 1,
            titleColor: '#F5F3FF',
            bodyColor: '#E5E7EB',
            padding: 12,
            cornerRadius: 10,
            titleFont: {family: 'Plus Jakarta Sans, sans-serif', size: 13, weight: 600},
            bodyFont: {family: 'Plus Jakarta Sans, sans-serif', size: 12.5},
            callbacks: {
              label: (ctx) => {
                const val = Number(ctx.raw ?? 0);
                const pct = totalExpenses > 0 ? ((val / totalExpenses) * 100).toFixed(1) : '0.0';
                return ` ${formatNaira(val)} (${pct}%)`;
              },
            },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [items, totalExpenses, theme]);

  return (
    <div className="flex flex-col gap-5">
      <div className="relative h-[196px] w-full flex items-center justify-center">
        <canvas ref={canvasRef} aria-label="Spending by category doughnut chart" role="img" />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
          <span className="text-[11.5px] font-medium" style={{color: 'var(--pw-text-muted)'}}>
            {centerLabel}
          </span>
          <span
            className="pw-tabular text-[18px] font-bold tracking-[-0.02em] leading-tight mt-0.5 max-w-[140px] truncate"
            style={{color: 'var(--pw-text)'}}
            title={formatNaira(totalExpenses)}
          >
            {formatCompactNaira(totalExpenses)}
          </span>
        </div>
      </div>

      <ul className="flex flex-col gap-1">
        {items.slice(0, 6).map((item) => {
          const inner = (
            <>
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{backgroundColor: item.color}}
                  aria-hidden="true"
                />
                <span className="truncate font-medium" style={{color: 'var(--pw-text)'}}>
                  {item.category}
                </span>
              </div>
              <div className="flex items-center gap-2.5 shrink-0 pw-tabular">
                <span style={{color: 'var(--pw-text-secondary)'}}>
                  {formatNaira(item.amount)}
                </span>
                <span className="text-[12px] w-9 text-right" style={{color: 'var(--pw-text-muted)'}}>
                  {item.percentage.toFixed(0)}%
                </span>
              </div>
            </>
          );

          return (
            <li key={item.category}>
              {onSelectCategory ? (
                <button
                  type="button"
                  onClick={() => onSelectCategory(item.category)}
                  className="w-full flex items-center justify-between gap-3 text-[13px] px-2 py-1.5 -mx-2 rounded-lg transition-colors cursor-pointer"
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--pw-surface-secondary)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  {inner}
                </button>
              ) : (
                <div className="flex items-center justify-between gap-3 text-[13px] py-1">
                  {inner}
                </div>
              )}
            </li>
          );
        })}
        {items.length > 6 && (
          <li className="text-[12px] pt-1" style={{color: 'var(--pw-text-muted)'}}>
            +{items.length - 6} more categories
          </li>
        )}
      </ul>
    </div>
  );
}

interface MonthlyTrendLineChartProps {
  data: MonthlyTrendPoint[];
  theme: ThemeMode;
  height?: number;
}

export function MonthlyTrendLineChart({
  data,
  theme,
  height = 280,
}: MonthlyTrendLineChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) {
      return;
    }

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const tokens = getChartThemeTokens(theme);
    const isDark = theme === 'dark';

    const violetGradient = ctx2d.createLinearGradient(0, 0, 0, height);
    violetGradient.addColorStop(0, isDark ? 'rgba(139, 92, 246, 0.28)' : 'rgba(139, 92, 246, 0.2)');
    violetGradient.addColorStop(1, 'rgba(139, 92, 246, 0)');

    chartRef.current = new Chart(canvas, {
      type: 'line',
      data: {
        labels: data.map((d) => d.label),
        datasets: [
          {
            label: 'Net Balance Flow',
            data: data.map((d) => d.net),
            borderColor: tokens.violetColor,
            backgroundColor: violetGradient,
            borderWidth: 2.2,
            fill: true,
            tension: 0.38,
            pointRadius: 3.5,
            pointHoverRadius: 6,
            pointBackgroundColor: tokens.violetColor,
            pointBorderColor: tokens.surfaceBorder,
            pointBorderWidth: 2,
          },
          {
            label: 'Expenses',
            data: data.map((d) => d.expenses),
            borderColor: tokens.expenseColor,
            backgroundColor: 'transparent',
            borderWidth: 1.75,
            borderDash: [4, 4],
            fill: false,
            tension: 0.38,
            pointRadius: 2.5,
            pointHoverRadius: 5,
            pointBackgroundColor: tokens.expenseColor,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              color: tokens.textColor,
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 7,
              boxHeight: 7,
              padding: 16,
              font: {
                family: 'Plus Jakarta Sans, sans-serif',
                size: 12.5,
                weight: 500,
              },
            },
          },
          tooltip: {
            backgroundColor: tokens.tooltipBg,
            borderColor: tokens.tooltipBorder,
            borderWidth: 1,
            titleColor: '#F5F3FF',
            bodyColor: '#E5E7EB',
            padding: 12,
            cornerRadius: 10,
            titleFont: {family: 'Plus Jakarta Sans, sans-serif', size: 13, weight: 600},
            bodyFont: {family: 'Plus Jakarta Sans, sans-serif', size: 12.5},
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${formatNaira(Number(ctx.raw ?? 0))}`,
            },
          },
        },
        scales: {
          x: {
            grid: {display: false},
            border: {display: false},
            ticks: {
              color: tokens.textColor,
              font: {family: 'Plus Jakarta Sans, sans-serif', size: 12},
            },
          },
          y: {
            grid: {color: tokens.gridColor},
            border: {display: false, dash: [4, 4]},
            ticks: {
              color: tokens.textColor,
              font: {family: 'Plus Jakarta Sans, sans-serif', size: 12},
              maxTicksLimit: 5,
              callback: (value) => formatCompactNaira(Number(value)),
            },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [data, theme, height]);

  return (
    <div style={{height: `${height}px`}} className="relative w-full">
      <canvas ref={canvasRef} aria-label="Monthly cashflow trend line chart" role="img" />
    </div>
  );
}
