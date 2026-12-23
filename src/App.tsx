import {useCallback, useEffect, useMemo, useState} from 'react';
import {BudgetModal} from './components/BudgetModal';
import type {BudgetFormPayload} from './components/BudgetModal';
import {ConfirmModal} from './components/ConfirmModal';
import {Header} from './components/Header';
import {ProfileModal} from './components/ProfileModal';
import {Sidebar} from './components/Sidebar';
import type {TransactionFilterPreset} from './components/SummaryCards';
import {ToastContainer} from './components/ToastContainer';
import {TransactionModal} from './components/TransactionModal';
import type {TransactionFormPayload} from './components/TransactionModal';
import {createSampleData} from './lib/calculations';
import {generateId} from './lib/format';
import {
  applyThemeToDocument,
  loadBudgets,
  loadProfile,
  loadTheme,
  loadTransactions,
  saveBudgets,
  saveProfile,
  saveTheme,
  saveTransactions,
} from './lib/storage';
import type {
  Budget,
  NavPage,
  ThemeMode,
  ToastMessage,
  ToastVariant,
  Transaction,
  UserProfile,
} from './types/finance';
import {AnalyticsView} from './views/AnalyticsView';
import {BudgetsView} from './views/BudgetsView';
import {OverviewView} from './views/OverviewView';
import {TransactionsView} from './views/TransactionsView';

const VALID_PAGES: NavPage[] = ['overview', 'transactions', 'budgets', 'analytics'];

function getInitialPage(): NavPage {
  const hash = window.location.hash.replace('#', '') as NavPage;
  return VALID_PAGES.includes(hash) ? hash : 'overview';
}

type ConfirmDialogState =
  | {kind: 'delete_transaction'; transaction: Transaction}
  | {kind: 'delete_budget'; budget: Budget}
  | {kind: 'load_sample'}
  | {kind: 'clear_sample'}
  | null;

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [activePage, setActivePage] = useState<NavPage>(() => getInitialPage());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [txFilterPreset, setTxFilterPreset] = useState<
    (TransactionFilterPreset & {nonce: number}) | null
  >(null);

  // Modals
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [budgetDefaults, setBudgetDefaults] = useState(() => {
    const now = new Date();
    return {month: now.getMonth() + 1, year: now.getFullYear()};
  });

  const [confirmState, setConfirmState] = useState<ConfirmDialogState>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-3), {id, message, variant}]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    [],
  );

  // Initial hydration from localStorage
  useEffect(() => {
    const txResult = loadTransactions();
    const budgetResult = loadBudgets();
    setTransactions(txResult.data);
    setBudgets(budgetResult.data);
    if (txResult.error) {
      showToast(txResult.error, 'warning');
    } else if (budgetResult.error) {
      showToast(budgetResult.error, 'warning');
    }
  }, [showToast]);

  // Keep theme synced on documentElement
  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  // Sync URL hash for back/forward navigation
  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(getInitialPage());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = useCallback((page: NavPage) => {
    setActivePage(page);
    if (page === 'transactions') {
      setTxFilterPreset({type: 'all', category: 'all', month: 'all', nonce: Date.now()});
    }
    if (window.location.hash !== `#${page}`) {
      window.history.replaceState(null, '', page === 'overview' ? '#overview' : `#${page}`);
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const handleNavigateWithFilter = useCallback(
    (page: NavPage, filter?: TransactionFilterPreset) => {
      if (page === 'transactions' && filter) {
        setTxFilterPreset({...filter, nonce: Date.now()});
      }
      setActivePage(page);
      if (window.location.hash !== `#${page}`) {
        window.history.replaceState(null, '', page === 'overview' ? '#overview' : `#${page}`);
      }
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    [],
  );

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      saveTheme(next);
      return next;
    });
    showToast('Theme preference saved.', 'success');
  }, [showToast]);

  const handleSaveProfile = useCallback(
    (nextProfile: UserProfile): boolean => {
      const result = saveProfile(nextProfile);
      if (!result.ok) {
        showToast(result.error ?? 'Unable to save your changes.', 'error');
        return false;
      }
      setProfile(nextProfile);
      showToast('Profile updated successfully.', 'success');
      return true;
    },
    [showToast],
  );

  // Transaction actions
  const openAddTransactionModal = useCallback(() => {
    setEditingTx(null);
    setTxModalOpen(true);
  }, []);

  const openEditTransactionModal = useCallback((tx: Transaction) => {
    setEditingTx(tx);
    setTxModalOpen(true);
  }, []);

  const handleSaveTransaction = useCallback(
    (payload: TransactionFormPayload): boolean => {
      let nextTransactions: Transaction[];
      let isEdit = false;

      if (payload.id) {
        isEdit = true;
        nextTransactions = transactions.map((tx) =>
          tx.id === payload.id
            ? {
                ...tx,
                type: payload.type,
                title: payload.title,
                amount: payload.amount,
                category: payload.category,
                date: payload.date,
                description: payload.description,
                isSample: false,
              }
            : tx,
        );
      } else {
        const created: Transaction = {
          id: generateId('tx'),
          type: payload.type,
          title: payload.title,
          amount: payload.amount,
          category: payload.category,
          date: payload.date,
          description: payload.description,
          createdAt: new Date().toISOString(),
        };
        nextTransactions = [created, ...transactions];
      }

      const result = saveTransactions(nextTransactions);
      if (!result.ok) {
        showToast(result.error ?? 'Unable to save your changes.', 'error');
        return false;
      }

      setTransactions(nextTransactions);
      showToast(
        isEdit ? 'Transaction updated successfully.' : 'Transaction added successfully.',
        'success',
      );
      return true;
    },
    [transactions, showToast],
  );

  // Budget actions
  const openCreateBudgetModal = useCallback((month?: number, year?: number) => {
    const now = new Date();
    setBudgetDefaults({
      month: month ?? now.getMonth() + 1,
      year: year ?? now.getFullYear(),
    });
    setEditingBudget(null);
    setBudgetModalOpen(true);
  }, []);

  const openEditBudgetModal = useCallback((budget: Budget) => {
    setBudgetDefaults({month: budget.month, year: budget.year});
    setEditingBudget(budget);
    setBudgetModalOpen(true);
  }, []);

  const handleSaveBudget = useCallback(
    (payload: BudgetFormPayload): boolean => {
      let nextBudgets: Budget[];
      let isEdit = false;

      if (payload.id) {
        isEdit = true;
        nextBudgets = budgets.map((b) =>
          b.id === payload.id
            ? {
                ...b,
                category: payload.category,
                limit: payload.limit,
                month: payload.month,
                year: payload.year,
                isSample: false,
              }
            : b,
        );
      } else {
        const created: Budget = {
          id: generateId('budget'),
          category: payload.category,
          limit: payload.limit,
          month: payload.month,
          year: payload.year,
        };
        nextBudgets = [...budgets, created];
      }

      const result = saveBudgets(nextBudgets);
      if (!result.ok) {
        showToast(result.error ?? 'Unable to save your changes.', 'error');
        return false;
      }

      setBudgets(nextBudgets);
      showToast(
        isEdit ? 'Budget updated successfully.' : 'Budget created successfully.',
        'success',
      );
      return true;
    },
    [budgets, showToast],
  );

  const hasSampleData = useMemo(
    () => transactions.some((tx) => tx.isSample) || budgets.some((b) => b.isSample),
    [transactions, budgets],
  );

  // Confirmation modal handler
  const handleConfirmAction = useCallback(() => {
    if (!confirmState) {
      return;
    }

    if (confirmState.kind === 'delete_transaction') {
      const next = transactions.filter((tx) => tx.id !== confirmState.transaction.id);
      const result = saveTransactions(next);
      if (!result.ok) {
        showToast(result.error ?? 'Unable to save your changes.', 'error');
      } else {
        setTransactions(next);
        showToast('Transaction deleted successfully.', 'success');
      }
    } else if (confirmState.kind === 'delete_budget') {
      const next = budgets.filter((b) => b.id !== confirmState.budget.id);
      const result = saveBudgets(next);
      if (!result.ok) {
        showToast(result.error ?? 'Unable to save your changes.', 'error');
      } else {
        setBudgets(next);
        showToast('Budget deleted successfully.', 'success');
      }
    } else if (confirmState.kind === 'load_sample') {
      const sample = createSampleData();
      const existingTxIds = new Set(transactions.map((tx) => tx.id));
      const newTx = sample.transactions.filter((tx) => !existingTxIds.has(tx.id));
      const nextTx = [...transactions, ...newTx];

      const existingBudgetKeys = new Set(
        budgets.map((b) => `${b.category}|${b.month}|${b.year}`),
      );
      const newBudgets = sample.budgets.filter(
        (b) => !existingBudgetKeys.has(`${b.category}|${b.month}|${b.year}`),
      );
      const nextBudgets = [...budgets, ...newBudgets];

      const txSaved = saveTransactions(nextTx);
      const budgetSaved = saveBudgets(nextBudgets);
      if (!txSaved.ok || !budgetSaved.ok) {
        showToast('Unable to save your changes.', 'error');
      } else {
        setTransactions(nextTx);
        setBudgets(nextBudgets);
        showToast('Sample data loaded. You can remove it anytime.', 'success');
      }
    } else if (confirmState.kind === 'clear_sample') {
      const nextTx = transactions.filter((tx) => !tx.isSample);
      const nextBudgets = budgets.filter((b) => !b.isSample);
      const txSaved = saveTransactions(nextTx);
      const budgetSaved = saveBudgets(nextBudgets);
      if (!txSaved.ok || !budgetSaved.ok) {
        showToast('Unable to save your changes.', 'error');
      } else {
        setTransactions(nextTx);
        setBudgets(nextBudgets);
        showToast('Sample data removed. Your own records were kept.', 'success');
      }
    }

    setConfirmState(null);
  }, [confirmState, transactions, budgets, showToast]);

  const confirmDialogConfig = useMemo(() => {
    if (!confirmState) {
      return null;
    }
    switch (confirmState.kind) {
      case 'delete_transaction':
        return {
          title: 'Delete Transaction?',
          message:
            'Are you sure you want to delete this transaction? This action cannot be undone.',
          confirmLabel: 'Delete Transaction',
          variant: 'danger' as const,
        };
      case 'delete_budget':
        return {
          title: 'Delete Budget?',
          message: `Remove the ${confirmState.budget.category} budget limit? Your recorded transactions will remain intact.`,
          confirmLabel: 'Delete Budget',
          variant: 'danger' as const,
        };
      case 'load_sample':
        return {
          title: 'Load Sample Data?',
          message:
            'This adds sample Nigerian Naira transactions and monthly budgets alongside your existing records so you can preview charts and budgets. You can remove all sample records anytime without losing your own entries.',
          confirmLabel: 'Load Sample Data',
          variant: 'primary' as const,
        };
      case 'clear_sample':
        return {
          title: 'Remove Sample Data?',
          message:
            'This removes all sample transactions and sample budgets while keeping every record you created yourself.',
          confirmLabel: 'Remove Sample Data',
          variant: 'danger' as const,
        };
    }
  }, [confirmState]);

  return (
    <div
      className="min-h-dvh flex w-full overflow-x-clip"
      style={{backgroundColor: 'var(--pw-bg)', color: 'var(--pw-text)'}}
    >
      <Sidebar
        activePage={activePage}
        theme={theme}
        profile={profile}
        onNavigate={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        hasSampleData={hasSampleData}
        onEditProfile={() => setProfileModalOpen(true)}
        onToggleTheme={handleToggleTheme}
        onRequestLoadSample={() => setConfirmState({kind: 'load_sample'})}
        onRequestClearSample={() => setConfirmState({kind: 'clear_sample'})}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activePage={activePage}
          theme={theme}
          profile={profile}
          hasSampleData={hasSampleData}
          onToggleTheme={handleToggleTheme}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onAddTransaction={openAddTransactionModal}
          onEditProfile={() => setProfileModalOpen(true)}
          onRequestLoadSample={() => setConfirmState({kind: 'load_sample'})}
          onRequestClearSample={() => setConfirmState({kind: 'clear_sample'})}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-10">
          <div className="max-w-[1280px] mx-auto">
            {activePage === 'overview' && (
              <OverviewView
                transactions={transactions}
                budgets={budgets}
                theme={theme}
                onAddTransaction={openAddTransactionModal}
                onEditTransaction={openEditTransactionModal}
                onDeleteTransaction={(tx) => setConfirmState({kind: 'delete_transaction', transaction: tx})}
                onCreateBudget={() => openCreateBudgetModal()}
                onNavigate={handleNavigate}
                onNavigateWithFilter={handleNavigateWithFilter}
              />
            )}

            {activePage === 'transactions' && (
              <TransactionsView
                transactions={transactions}
                filterPreset={txFilterPreset}
                onAddTransaction={openAddTransactionModal}
                onEditTransaction={openEditTransactionModal}
                onDeleteTransaction={(tx) => setConfirmState({kind: 'delete_transaction', transaction: tx})}
              />
            )}

            {activePage === 'budgets' && (
              <BudgetsView
                budgets={budgets}
                transactions={transactions}
                onCreateBudget={(month, year) => openCreateBudgetModal(month, year)}
                onEditBudget={openEditBudgetModal}
                onDeleteBudget={(budget) => setConfirmState({kind: 'delete_budget', budget})}
                onInspectBudget={(budget) =>
                  handleNavigateWithFilter('transactions', {
                    type: 'expense',
                    category: budget.category,
                    month: `${budget.year}-${String(budget.month).padStart(2, '0')}`,
                  })
                }
              />
            )}

            {activePage === 'analytics' && (
              <AnalyticsView
                transactions={transactions}
                theme={theme}
                onAddTransaction={openAddTransactionModal}
                onNavigateWithFilter={handleNavigateWithFilter}
              />
            )}
          </div>
        </main>
      </div>

      {/* Add / Edit Transaction Modal */}
      <TransactionModal
        isOpen={txModalOpen}
        editingTransaction={editingTx}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
        }}
        onSave={handleSaveTransaction}
      />

      {/* Create / Edit Budget Modal */}
      <BudgetModal
        isOpen={budgetModalOpen}
        editingBudget={editingBudget}
        existingBudgets={budgets}
        defaultMonth={budgetDefaults.month}
        defaultYear={budgetDefaults.year}
        onClose={() => {
          setBudgetModalOpen(false);
          setEditingBudget(null);
        }}
        onSave={handleSaveBudget}
      />

      {/* Edit Profile Modal */}
      <ProfileModal
        isOpen={profileModalOpen}
        profile={profile}
        onClose={() => setProfileModalOpen(false)}
        onSave={handleSaveProfile}
      />

      {/* Confirmation Dialog */}
      {confirmDialogConfig && (
        <ConfirmModal
          isOpen={Boolean(confirmState)}
          title={confirmDialogConfig.title}
          message={confirmDialogConfig.message}
          confirmLabel={confirmDialogConfig.confirmLabel}
          variant={confirmDialogConfig.variant}
          onConfirm={handleConfirmAction}
          onCancel={() => setConfirmState(null)}
        />
      )}

      {/* Non-blocking Toast Feedback */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
