import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import type {User} from 'firebase/auth';
import {Loader2} from 'lucide-react';
import {BudgetModal} from './components/BudgetModal';
import type {BudgetFormPayload} from './components/BudgetModal';
import {ConfirmModal} from './components/ConfirmModal';
import {EmailVerificationBanner} from './components/EmailVerificationBanner';
import {Header} from './components/Header';
import {PocketwiseLogo} from './components/PocketwiseLogo';
import {ProfileModal} from './components/ProfileModal';
import {Sidebar} from './components/Sidebar';
import type {TransactionFilterPreset} from './components/SummaryCards';
import {ToastContainer} from './components/ToastContainer';
import {TransactionModal} from './components/TransactionModal';
import type {TransactionFormPayload} from './components/TransactionModal';
import {createSampleData} from './lib/calculations';
import {auth, googleProvider} from './lib/firebase';
import {
  batchDeleteSampleData,
  batchSeedSampleData,
  createCloudBudget,
  createCloudTransaction,
  deleteCloudBudget,
  deleteCloudTransaction,
  loadOrCreateUserProfile,
  subscribeBudgets,
  subscribeTransactions,
  updateCloudBudget,
  updateCloudTransaction,
  updateCloudUserProfile,
} from './lib/firestoreRepo';
import {generateId} from './lib/format';
import {applyThemeToDocument, loadTheme, saveTheme} from './lib/storage';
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
import {AuthView} from './views/AuthView';
import type {AuthMode} from './views/AuthView';
import {BudgetsView} from './views/BudgetsView';
import {LandingView} from './views/LandingView';
import {OverviewView} from './views/OverviewView';
import {TransactionsView} from './views/TransactionsView';

const VALID_PAGES: NavPage[] = ['overview', 'transactions', 'budgets', 'analytics'];

type AppRoute =
  | {view: 'landing'}
  | {view: 'auth'; mode: AuthMode}
  | {view: 'dashboard'; page: NavPage};

function parseHash(hash: string): AppRoute {
  const clean = hash.replace('#', '').toLowerCase();
  if (clean === 'login') {
    return {view: 'auth', mode: 'login'};
  }
  if (clean === 'signup') {
    return {view: 'auth', mode: 'signup'};
  }
  if (VALID_PAGES.includes(clean as NavPage)) {
    return {view: 'dashboard', page: clean as NavPage};
  }
  return {view: 'landing'};
}

type ConfirmDialogState =
  | {kind: 'delete_transaction'; transaction: Transaction}
  | {kind: 'delete_budget'; budget: Budget}
  | {kind: 'load_sample'}
  | {kind: 'clear_sample'}
  | null;

const EMPTY_PROFILE: UserProfile = {
  name: 'Pocketwise User',
  subtitle: 'Personal Workspace',
};

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseHash(window.location.hash));
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());

  // Auth state
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [verificationTick, setVerificationTick] = useState(0);
  const [dismissedBannerUid, setDismissedBannerUid] = useState<string | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const pendingSignupNameRef = useRef<string | undefined>(undefined);
  const autoVerifyInFlightRef = useRef(false);
  const lastAutoVerifyAtRef = useRef(0);

  // User-scoped cloud state
  const [profile, setProfile] = useState<UserProfile>(EMPTY_PROFILE);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);

  // Dashboard UI state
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

  const showToast = useCallback((message: string, variant: ToastVariant = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-3), {id, message, variant}]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  // Keep theme synced on documentElement
  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const isAuthenticated = Boolean(currentUser);
  const isEmailVerified = Boolean(currentUser?.emailVerified);

  // Hydrate profile + subscribe to owner-scoped Firestore collections for signed-in users
  useEffect(() => {
    if (!authReady || !currentUser) {
      setTransactions([]);
      setBudgets([]);
      setProfile(EMPTY_PROFILE);
      setDataLoading(false);
      return;
    }

    const uid = currentUser.uid;
    let cancelled = false;
    setDataLoading(true);

    const preferredName = pendingSignupNameRef.current;
    if (currentUser.emailVerified) {
      pendingSignupNameRef.current = undefined;
    }

    loadOrCreateUserProfile(currentUser, preferredName, currentUser.emailVerified)
      .then((loadedProfile) => {
        if (!cancelled) {
          setProfile(loadedProfile);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProfile({
            name: currentUser.displayName?.trim() || currentUser.email?.split('@')[0] || 'Pocketwise User',
            subtitle: 'Personal Workspace',
            avatarDataUrl: currentUser.photoURL || undefined,
          });
          showToast('Could not load your profile settings.', 'warning');
        }
      });

    let txReady = false;
    let budgetReady = false;
    const maybeFinishLoading = () => {
      if (!cancelled && txReady && budgetReady) {
        setDataLoading(false);
      }
    };

    const unsubTx = subscribeTransactions(
      uid,
      (items) => {
        if (!cancelled) {
          setTransactions(items);
          txReady = true;
          maybeFinishLoading();
        }
      },
      () => {
        if (!cancelled) {
          txReady = true;
          maybeFinishLoading();
          showToast('Unable to sync transactions right now.', 'error');
        }
      },
    );

    const unsubBudgets = subscribeBudgets(
      uid,
      (items) => {
        if (!cancelled) {
          setBudgets(items);
          budgetReady = true;
          maybeFinishLoading();
        }
      },
      () => {
        if (!cancelled) {
          budgetReady = true;
          maybeFinishLoading();
          showToast('Unable to sync budgets right now.', 'error');
        }
      },
    );

    return () => {
      cancelled = true;
      unsubTx();
      unsubBudgets();
    };
  }, [authReady, currentUser, verificationTick, showToast]);

  // Silently detect email verification when the user returns to this tab
  useEffect(() => {
    if (!authReady || !currentUser || currentUser.emailVerified) {
      return;
    }

    const checkVerificationSilently = async () => {
      const user = auth.currentUser;
      if (!user || user.emailVerified || autoVerifyInFlightRef.current) {
        return;
      }
      const now = Date.now();
      if (now - lastAutoVerifyAtRef.current < 10_000) {
        return;
      }
      lastAutoVerifyAtRef.current = now;
      autoVerifyInFlightRef.current = true;
      try {
        await reload(user);
        if (user.emailVerified) {
          await user.getIdToken(true);
          setCurrentUser(user);
          setDismissedBannerUid(null);
          setVerificationTick((n) => n + 1);
          showToast('Email verified! Full cloud saving is now active.', 'success');
        }
      } catch {
        // Ignore transient offline or rate-limit errors during background checks
      } finally {
        autoVerifyInFlightRef.current = false;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void checkVerificationSilently();
      }
    };

    window.addEventListener('focus', checkVerificationSilently);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('focus', checkVerificationSilently);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [authReady, currentUser, verificationTick, showToast]);

  // Sync URL hash for browser back/forward navigation
  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHash(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateRoute = useCallback((next: AppRoute) => {
    setRoute(next);
    setMobileMenuOpen(false);
    const hash =
      next.view === 'landing'
        ? '#landing'
        : next.view === 'auth'
          ? `#${next.mode}`
          : `#${next.page}`;
    if (window.location.hash !== hash) {
      window.history.replaceState(null, '', hash);
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const handleOpenLogin = useCallback(() => {
    navigateRoute({view: 'auth', mode: 'login'});
  }, [navigateRoute]);

  const handleOpenSignUp = useCallback(() => {
    navigateRoute({view: 'auth', mode: 'signup'});
  }, [navigateRoute]);

  const handleGoToDashboard = useCallback(() => {
    if (isAuthenticated) {
      navigateRoute({view: 'dashboard', page: 'overview'});
    } else {
      navigateRoute({view: 'auth', mode: 'login'});
    }
  }, [isAuthenticated, navigateRoute]);

  const handleGoHome = useCallback(() => {
    navigateRoute({view: 'landing'});
  }, [navigateRoute]);

  const handleNavigate = useCallback(
    (page: NavPage) => {
      if (page === 'transactions') {
        setTxFilterPreset({type: 'all', category: 'all', month: 'all', nonce: Date.now()});
      }
      navigateRoute({view: 'dashboard', page});
    },
    [navigateRoute],
  );

  const handleNavigateWithFilter = useCallback(
    (page: NavPage, filter?: TransactionFilterPreset) => {
      if (page === 'transactions' && filter) {
        setTxFilterPreset({...filter, nonce: Date.now()});
      }
      navigateRoute({view: 'dashboard', page});
    },
    [navigateRoute],
  );

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      saveTheme(next);
      return next;
    });
    showToast('Theme preference saved.', 'success');
  }, [showToast]);

  // Auth handlers
  const handleGoogleAuth = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
    navigateRoute({view: 'dashboard', page: 'overview'});
    showToast('Signed in successfully.', 'success');
  }, [navigateRoute, showToast]);

  const handleEmailLogin = useCallback(
    async (email: string, password: string) => {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      navigateRoute({view: 'dashboard', page: 'overview'});
      if (cred.user.emailVerified) {
        showToast('Welcome back!', 'success');
      } else {
        showToast('Welcome back! Verify your email anytime to enable cloud saving.', 'success');
      }
    },
    [navigateRoute, showToast],
  );

  const handleEmailSignup = useCallback(
    async (firstName: string, lastName: string, email: string, password: string) => {
      const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();
      pendingSignupNameRef.current = fullName || firstName;
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (fullName) {
        await updateProfile(cred.user, {displayName: fullName});
      }
      let verificationSent = false;
      if (!cred.user.emailVerified) {
        try {
          await sendEmailVerification(cred.user);
          verificationSent = true;
        } catch {
          // Account creation already succeeded; user can resend verification from the banner
        }
      }
      navigateRoute({view: 'dashboard', page: 'overview'});
      if (cred.user.emailVerified) {
        showToast('Account created successfully.', 'success');
      } else if (verificationSent) {
        showToast('Account created! We sent a verification link to your email.', 'success');
      } else {
        showToast(
          'Account created! You can send a verification email anytime from the banner.',
          'warning',
        );
      }
    },
    [navigateRoute, showToast],
  );

  const handleResetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  }, []);

  const handleResendVerification = useCallback(async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
  }, []);

  const handleRefreshVerification = useCallback(async () => {
    if (!auth.currentUser) return;
    await reload(auth.currentUser);
    if (auth.currentUser.emailVerified) {
      await auth.currentUser.getIdToken(true);
      setCurrentUser(auth.currentUser);
      setDismissedBannerUid(null);
      setVerificationTick((n) => n + 1);
      navigateRoute({view: 'dashboard', page: 'overview'});
      showToast('Email verified! Full cloud saving is now active.', 'success');
    } else {
      showToast('Your email is not verified yet. Please click the link in your inbox.', 'warning');
    }
  }, [navigateRoute, showToast]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut(auth);
      setConfirmState(null);
      setProfileModalOpen(false);
      setTxModalOpen(false);
      setBudgetModalOpen(false);
      navigateRoute({view: 'landing'});
      showToast('You have been logged out.', 'success');
    } catch {
      showToast('Could not log out. Please try again.', 'error');
    }
  }, [navigateRoute, showToast]);

  const handleSaveProfile = useCallback(
    async (nextProfile: UserProfile): Promise<boolean> => {
      if (!currentUser) {
        return false;
      }
      if (!currentUser.emailVerified) {
        showToast('Please verify your email to save profile changes.', 'warning');
        return false;
      }
      try {
        await updateCloudUserProfile(currentUser.uid, nextProfile);
        setProfile(nextProfile);
        showToast('Profile updated successfully.', 'success');
        return true;
      } catch {
        showToast('Unable to save profile changes.', 'error');
        return false;
      }
    },
    [currentUser, showToast],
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
      if (!currentUser) {
        showToast('Please log in to save transactions.', 'error');
        return false;
      }
      if (!currentUser.emailVerified) {
        showToast('Please verify your email to save transactions.', 'warning');
        return false;
      }
      const uid = currentUser.uid;
      if (payload.id) {
        const id = payload.id;
        void updateCloudTransaction(uid, {
          id,
          type: payload.type,
          title: payload.title,
          amount: payload.amount,
          category: payload.category,
          date: payload.date,
          description: payload.description,
          isSample: false,
        })
          .then(() => showToast('Transaction updated successfully.', 'success'))
          .catch(() => showToast('Unable to update transaction.', 'error'));
      } else {
        const newId = generateId('tx');
        void createCloudTransaction(uid, {
          id: newId,
          type: payload.type,
          title: payload.title,
          amount: payload.amount,
          category: payload.category,
          date: payload.date,
          description: payload.description,
          isSample: false,
        })
          .then(() => showToast('Transaction added successfully.', 'success'))
          .catch(() => showToast('Unable to save transaction.', 'error'));
      }
      return true;
    },
    [currentUser, showToast],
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
      if (!currentUser) {
        showToast('Please log in to save budgets.', 'error');
        return false;
      }
      if (!currentUser.emailVerified) {
        showToast('Please verify your email to save budgets.', 'warning');
        return false;
      }
      const uid = currentUser.uid;
      if (payload.id) {
        void updateCloudBudget(uid, {
          id: payload.id,
          category: payload.category,
          limit: payload.limit,
          month: payload.month,
          year: payload.year,
          isSample: false,
        })
          .then(() => showToast('Budget updated successfully.', 'success'))
          .catch(() => showToast('Unable to update budget.', 'error'));
      } else {
        const newId = generateId('budget');
        void createCloudBudget(uid, {
          id: newId,
          category: payload.category,
          limit: payload.limit,
          month: payload.month,
          year: payload.year,
          isSample: false,
        })
          .then(() => showToast('Budget created successfully.', 'success'))
          .catch(() => showToast('Unable to save budget.', 'error'));
      }
      return true;
    },
    [currentUser, showToast],
  );

  const hasSampleData = useMemo(
    () => transactions.some((tx) => tx.isSample) || budgets.some((b) => b.isSample),
    [transactions, budgets],
  );

  // Confirmation modal handler
  const handleConfirmAction = useCallback(() => {
    if (!confirmState || !currentUser) {
      setConfirmState(null);
      return;
    }
    if (!currentUser.emailVerified) {
      showToast('Please verify your email to make changes to your records.', 'warning');
      setConfirmState(null);
      return;
    }
    const uid = currentUser.uid;

    if (confirmState.kind === 'delete_transaction') {
      void deleteCloudTransaction(uid, confirmState.transaction.id)
        .then(() => showToast('Transaction deleted successfully.', 'success'))
        .catch(() => showToast('Unable to delete transaction.', 'error'));
    } else if (confirmState.kind === 'delete_budget') {
      void deleteCloudBudget(uid, confirmState.budget.id)
        .then(() => showToast('Budget deleted successfully.', 'success'))
        .catch(() => showToast('Unable to delete budget.', 'error'));
    } else if (confirmState.kind === 'load_sample') {
      const sample = createSampleData();
      const existingTxIds = new Set(transactions.map((tx) => tx.id));
      const newTx = sample.transactions.filter((tx) => !existingTxIds.has(tx.id));
      const existingBudgetKeys = new Set(
        budgets.map((b) => `${b.category}|${b.month}|${b.year}`),
      );
      const newBudgets = sample.budgets.filter(
        (b) => !existingBudgetKeys.has(`${b.category}|${b.month}|${b.year}`),
      );
      void batchSeedSampleData(uid, newTx, newBudgets)
        .then(() => showToast('Sample data loaded. You can remove it anytime.', 'success'))
        .catch(() => showToast('Unable to load sample data.', 'error'));
    } else if (confirmState.kind === 'clear_sample') {
      const sampleTxIds = transactions.filter((tx) => tx.isSample).map((tx) => tx.id);
      const sampleBudgetIds = budgets.filter((b) => b.isSample).map((b) => b.id);
      void batchDeleteSampleData(uid, sampleTxIds, sampleBudgetIds)
        .then(() => showToast('Sample data removed. Your own records were kept.', 'success'))
        .catch(() => showToast('Unable to remove sample data.', 'error'));
    }

    setConfirmState(null);
  }, [confirmState, currentUser, transactions, budgets, showToast]);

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

  // Brief splash while Firebase Auth resolves initial session
  if (!authReady) {
    return (
      <div
        className="min-h-dvh flex flex-col items-center justify-center gap-4"
        style={{backgroundColor: 'var(--pw-bg)', color: 'var(--pw-text)'}}
      >
        <PocketwiseLogo size={36} />
        <Loader2 size={20} className="animate-spin" style={{color: 'var(--pw-primary)'}} />
      </div>
    );
  }

  // Landing page (public entry)
  if (route.view === 'landing') {
    return (
      <>
        <LandingView
          theme={theme}
          isAuthenticated={isAuthenticated}
          onToggleTheme={handleToggleTheme}
          onLogin={handleOpenLogin}
          onSignUp={handleOpenSignUp}
          onGoToDashboard={handleGoToDashboard}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // Gate dashboard: unauthenticated users always land on Login / Sign Up
  if (route.view === 'auth' || !isAuthenticated) {
    return (
      <>
        <AuthView
          mode={route.view === 'auth' ? route.mode : 'login'}
          theme={theme}
          onModeChange={(mode) => navigateRoute({view: 'auth', mode})}
          onToggleTheme={handleToggleTheme}
          onBackHome={handleGoHome}
          onGoogleAuth={handleGoogleAuth}
          onEmailLogin={handleEmailLogin}
          onEmailSignup={handleEmailSignup}
          onResetPassword={handleResetPassword}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const activePage = route.page;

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
        onGoHome={handleGoHome}
        onSignOut={handleSignOut}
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
          onGoHome={handleGoHome}
          onSignOut={handleSignOut}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-10">
          <div className="max-w-[1280px] mx-auto">
            {currentUser &&
              !isEmailVerified &&
              dismissedBannerUid !== currentUser.uid && (
                <EmailVerificationBanner
                  email={currentUser.email ?? 'your email address'}
                  onResend={handleResendVerification}
                  onRefresh={handleRefreshVerification}
                  onDismiss={() => setDismissedBannerUid(currentUser.uid)}
                />
              )}
            {dataLoading ? (
              <div className="py-24 flex flex-col items-center justify-center gap-3">
                <Loader2
                  size={24}
                  className="animate-spin"
                  style={{color: 'var(--pw-primary)'}}
                />
                <p className="text-[14px]" style={{color: 'var(--pw-text-secondary)'}}>
                  Loading your financial workspace...
                </p>
              </div>
            ) : (
              <div key={activePage} className="pw-view-enter">
                {activePage === 'overview' && (
                  <OverviewView
                    transactions={transactions}
                    budgets={budgets}
                    theme={theme}
                    onAddTransaction={openAddTransactionModal}
                    onEditTransaction={openEditTransactionModal}
                    onDeleteTransaction={(tx) =>
                      setConfirmState({kind: 'delete_transaction', transaction: tx})
                    }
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
                    onDeleteTransaction={(tx) =>
                      setConfirmState({kind: 'delete_transaction', transaction: tx})
                    }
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
