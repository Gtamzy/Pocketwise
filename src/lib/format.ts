const nairaFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactNairaFormatter = new Intl.NumberFormat('en-NG', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

/** Convert a Naira number safely to integer kobo to prevent floating-point drift. */
export function toKobo(amount: number): number {
  if (!Number.isFinite(amount)) {
    return 0;
  }
  return Math.round(amount * 100);
}

/** Convert integer kobo back to Naira. */
export function fromKobo(kobo: number): number {
  if (!Number.isFinite(kobo)) {
    return 0;
  }
  return kobo / 100;
}

/** Format an amount as Nigerian Naira (₦), guaranteeing the ₦ symbol across browsers. */
export function formatNaira(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = nairaFormatter.format(safe);
  return formatted.replace(/NGN\s?/, '₦');
}

export function formatSignedNaira(amount: number, type: 'income' | 'expense'): string {
  const abs = Math.abs(Number.isFinite(amount) ? amount : 0);
  const formatted = formatNaira(abs);
  return type === 'income' ? `+${formatted}` : `-${formatted}`;
}

export function formatCompactNaira(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (Math.abs(safe) < 1000) {
    return `₦${Math.round(safe)}`;
  }
  return `₦${compactNairaFormatter.format(safe)}`;
}

/** Return today's date in local YYYY-MM-DD format without UTC shift. */
export function getTodayLocalISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parse a YYYY-MM-DD string as a local calendar date tuple, avoiding UTC shift. */
export function parseLocalDateParts(dateStr: string): {year: number; month: number; day: number} | null {
  if (typeof dateStr !== 'string') {
    return null;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const check = new Date(year, month - 1, day);
  if (check.getFullYear() !== year || check.getMonth() !== month - 1 || check.getDate() !== day) {
    return null;
  }
  return {year, month, day};
}

export function isValidLocalDate(dateStr: string): boolean {
  return parseLocalDateParts(dateStr) !== null;
}

export function formatDisplayDate(dateStr: string): string {
  const parts = parseLocalDateParts(dateStr);
  if (!parts) {
    return '—';
  }
  const date = new Date(parts.year, parts.month - 1, parts.day);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatHeaderDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function getMonthName(month: number, style: 'long' | 'short' = 'long'): string {
  const date = new Date(2026, Math.max(0, Math.min(11, month - 1)), 1);
  return new Intl.DateTimeFormat('en-US', {month: style}).format(date);
}

export function formatMonthYear(month: number, year: number): string {
  return `${getMonthName(month, 'long')} ${year}`;
}

export function generateId(prefix = 'pw'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}
