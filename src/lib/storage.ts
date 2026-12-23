import type {Budget, ThemeMode, Transaction, UserProfile} from '../types/finance';
import {isValidLocalDate} from './format';

export const STORAGE_KEYS = {
  transactions: 'pocketwise_transactions',
  budgets: 'pocketwise_budgets',
  theme: 'pocketwise_theme',
  profile: 'pocketwise_profile',
  version: 'pocketwise_version',
} as const;

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Korede Ajao',
  subtitle: 'Personal Workspace',
};

const CURRENT_SCHEMA_VERSION = '1';

export interface StorageResult<T> {
  data: T;
  error?: string;
}

function isStorageAvailable(): boolean {
  try {
    const key = '__pw_check__';
    window.localStorage.setItem(key, '1');
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function validateTransaction(raw: unknown): Transaction | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : null;
  const title = typeof obj.title === 'string' && obj.title.trim() ? obj.title.trim() : null;
  const amount = typeof obj.amount === 'number' && Number.isFinite(obj.amount) && obj.amount > 0
    ? Math.round(obj.amount * 100) / 100
    : null;
  const type = obj.type === 'income' || obj.type === 'expense' ? obj.type : null;
  const category = typeof obj.category === 'string' && obj.category.trim() ? obj.category.trim() : null;
  const date = typeof obj.date === 'string' && isValidLocalDate(obj.date) ? obj.date : null;
  const createdAt =
    typeof obj.createdAt === 'string' && obj.createdAt.trim()
      ? obj.createdAt
      : new Date().toISOString();

  if (!id || !title || amount === null || !type || !category || !date) {
    return null;
  }

  return {
    id,
    title,
    amount,
    type,
    category,
    date,
    description: typeof obj.description === 'string' ? obj.description.trim() : '',
    createdAt,
    isSample: obj.isSample === true,
  };
}

export function validateBudget(raw: unknown): Budget | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : null;
  const category = typeof obj.category === 'string' && obj.category.trim() ? obj.category.trim() : null;
  const limit = typeof obj.limit === 'number' && Number.isFinite(obj.limit) && obj.limit > 0
    ? Math.round(obj.limit * 100) / 100
    : null;
  const month = typeof obj.month === 'number' && Number.isInteger(obj.month) && obj.month >= 1 && obj.month <= 12
    ? obj.month
    : null;
  const year = typeof obj.year === 'number' && Number.isInteger(obj.year) && obj.year >= 2000 && obj.year <= 2100
    ? obj.year
    : null;

  if (!id || !category || limit === null || month === null || year === null) {
    return null;
  }

  return {
    id,
    category,
    limit,
    month,
    year,
    isSample: obj.isSample === true,
  };
}

export function loadTransactions(): StorageResult<Transaction[]> {
  if (!isStorageAvailable()) {
    return {data: [], error: 'Browser storage is unavailable. Changes will apply only for this session.'};
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.transactions);
    if (!raw) {
      return {data: []};
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {data: [], error: 'Saved transactions were malformed and ignored.'};
    }
    const valid = parsed.map(validateTransaction).filter((item): item is Transaction => item !== null);
    return {data: valid};
  } catch {
    return {data: [], error: 'Could not read saved transactions from browser storage.'};
  }
}

export function saveTransactions(transactions: Transaction[]): {ok: boolean; error?: string} {
  if (!isStorageAvailable()) {
    return {ok: false, error: 'Unable to save your changes.'};
  }
  try {
    window.localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
    window.localStorage.setItem(STORAGE_KEYS.version, CURRENT_SCHEMA_VERSION);
    return {ok: true};
  } catch {
    return {ok: false, error: 'Unable to save your changes.'};
  }
}

export function loadBudgets(): StorageResult<Budget[]> {
  if (!isStorageAvailable()) {
    return {data: [], error: 'Browser storage is unavailable. Changes will apply only for this session.'};
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.budgets);
    if (!raw) {
      return {data: []};
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {data: [], error: 'Saved budgets were malformed and ignored.'};
    }
    const valid = parsed.map(validateBudget).filter((item): item is Budget => item !== null);
    return {data: valid};
  } catch {
    return {data: [], error: 'Could not read saved budgets from browser storage.'};
  }
}

export function saveBudgets(budgets: Budget[]): {ok: boolean; error?: string} {
  if (!isStorageAvailable()) {
    return {ok: false, error: 'Unable to save your changes.'};
  }
  try {
    window.localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(budgets));
    window.localStorage.setItem(STORAGE_KEYS.version, CURRENT_SCHEMA_VERSION);
    return {ok: true};
  } catch {
    return {ok: false, error: 'Unable to save your changes.'};
  }
}

export function loadTheme(): ThemeMode {
  const getSystemTheme = (): ThemeMode => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  };
  if (!isStorageAvailable()) {
    return getSystemTheme();
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
    return getSystemTheme();
  } catch {
    return getSystemTheme();
  }
}

export function saveTheme(theme: ThemeMode): void {
  if (!isStorageAvailable()) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEYS.theme, theme);
  } catch {
    // Ignore storage quota errors for theme preference
  }
}

export function applyThemeToDocument(theme: ThemeMode): void {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function loadProfile(): UserProfile {
  if (!isStorageAvailable()) {
    return DEFAULT_PROFILE;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.profile);
    if (!raw) {
      return DEFAULT_PROFILE;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return DEFAULT_PROFILE;
    }
    const obj = parsed as Record<string, unknown>;
    const name =
      typeof obj.name === 'string' && obj.name.trim()
        ? obj.name.trim()
        : DEFAULT_PROFILE.name;
    const subtitle =
      typeof obj.subtitle === 'string' ? obj.subtitle.trim() : DEFAULT_PROFILE.subtitle;
    const avatarDataUrl =
      typeof obj.avatarDataUrl === 'string' && obj.avatarDataUrl.startsWith('data:image/')
        ? obj.avatarDataUrl
        : undefined;
    return {name, subtitle, avatarDataUrl};
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: UserProfile): {ok: boolean; error?: string} {
  if (!isStorageAvailable()) {
    return {ok: false, error: 'Unable to save your changes.'};
  }
  try {
    window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    return {ok: true};
  } catch {
    return {ok: false, error: 'Unable to save profile (image may be too large).'};
  }
}

