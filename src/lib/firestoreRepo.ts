import type {User} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type {Budget, Transaction, UserProfile} from '../types/finance';
import {OperationType, db, handleFirestoreError} from './firebase';

// Validation constants synced verbatim with firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  idMax: 128,
  idPattern: /^[a-zA-Z0-9_\-]+$/,
  nameMin: 1,
  nameMax: 60,
  subtitleMax: 60,
  photoUrlMax: 500,
  titleMin: 1,
  titleMax: 80,
  categoryMin: 1,
  categoryMax: 40,
  descriptionMax: 240,
  datePattern: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  amountMax: 1000000000,
} as const;

function sanitizePhotoUrl(url?: string | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.length > FIELD_LIMITS.photoUrlMax) return '';
  return /^https:\/\/.+/.test(trimmed) ? trimmed : '';
}

function toSafeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, FIELD_LIMITS.idMax);
  if (cleaned && FIELD_LIMITS.idPattern.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}_${Date.now()}`;
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' && value.trim()) {
    return value;
  }
  return new Date().toISOString();
}

export async function loadOrCreateUserProfile(
  user: User,
  preferredName?: string,
  allowCreate = true,
): Promise<UserProfile> {
  const uid = user.uid;
  const docPath = `users/${uid}/profile/info`;
  const ref = doc(db, 'users', uid, 'profile', 'info');

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      const displayName =
        typeof data.displayName === 'string' && data.displayName.trim()
          ? data.displayName.trim()
          : user.displayName?.trim() || 'Pocketwise User';
      const subtitle =
        typeof data.subtitle === 'string' ? data.subtitle.trim() : 'Personal Workspace';
      const photoUrl = sanitizePhotoUrl(typeof data.photoUrl === 'string' ? data.photoUrl : '');
      return {
        name: displayName,
        subtitle,
        avatarDataUrl: photoUrl || undefined,
      };
    }

    const fallbackName = (
      preferredName?.trim() ||
      user.displayName?.trim() ||
      user.email?.split('@')[0] ||
      'Pocketwise User'
    ).slice(0, FIELD_LIMITS.nameMax);
    const photoUrl = sanitizePhotoUrl(user.photoURL);

    if (allowCreate) {
      await setDoc(ref, {
        ownerId: uid,
        displayName: fallbackName,
        subtitle: 'Personal Workspace',
        photoUrl,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    return {
      name: fallbackName,
      subtitle: 'Personal Workspace',
      avatarDataUrl: photoUrl || undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function updateCloudUserProfile(
  uid: string,
  profile: UserProfile,
): Promise<void> {
  const docPath = `users/${uid}/profile/info`;
  const ref = doc(db, 'users', uid, 'profile', 'info');
  const displayName = profile.name.trim().slice(0, FIELD_LIMITS.nameMax) || 'Pocketwise User';
  const subtitle = profile.subtitle.trim().slice(0, FIELD_LIMITS.subtitleMax);
  const photoUrl = sanitizePhotoUrl(profile.avatarDataUrl);

  try {
    await updateDoc(ref, {
      displayName,
      subtitle,
      photoUrl,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export function subscribeTransactions(
  uid: string,
  onData: (items: Transaction[]) => void,
  onError: (err: Error) => void,
): () => void {
  const colPath = `users/${uid}/transactions`;
  const q = query(
    collection(db, 'users', uid, 'transactions'),
    where('ownerId', '==', uid),
    limit(500),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: Transaction[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ''),
          amount: Number(data.amount ?? 0),
          type: data.type === 'income' ? 'income' : 'expense',
          category: String(data.category ?? 'Other'),
          date: String(data.date ?? ''),
          description: typeof data.description === 'string' ? data.description : '',
          isSample: data.isSample === true,
          createdAt: timestampToIso(data.createdAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, colPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeBudgets(
  uid: string,
  onData: (items: Budget[]) => void,
  onError: (err: Error) => void,
): () => void {
  const colPath = `users/${uid}/budgets`;
  const q = query(
    collection(db, 'users', uid, 'budgets'),
    where('ownerId', '==', uid),
    limit(200),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: Budget[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          category: String(data.category ?? 'Other'),
          limit: Number(data.limit ?? 0),
          month: Number(data.month ?? 1),
          year: Number(data.year ?? new Date().getFullYear()),
          isSample: data.isSample === true,
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, colPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function createCloudTransaction(
  uid: string,
  tx: Omit<Transaction, 'createdAt'>,
): Promise<void> {
  const safeId = toSafeId(tx.id, 'tx');
  const docPath = `users/${uid}/transactions/${safeId}`;
  const ref = doc(db, 'users', uid, 'transactions', safeId);

  try {
    await setDoc(ref, {
      ownerId: uid,
      title: tx.title.trim().slice(0, FIELD_LIMITS.titleMax),
      amount: Math.min(FIELD_LIMITS.amountMax, Math.max(0.01, Math.round(tx.amount * 100) / 100)),
      type: tx.type,
      category: tx.category.trim().slice(0, FIELD_LIMITS.categoryMax),
      date: tx.date,
      description: (tx.description ?? '').trim().slice(0, FIELD_LIMITS.descriptionMax),
      isSample: tx.isSample === true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updateCloudTransaction(
  uid: string,
  tx: Omit<Transaction, 'createdAt'>,
): Promise<void> {
  const safeId = toSafeId(tx.id, 'tx');
  const docPath = `users/${uid}/transactions/${safeId}`;
  const ref = doc(db, 'users', uid, 'transactions', safeId);

  try {
    await updateDoc(ref, {
      title: tx.title.trim().slice(0, FIELD_LIMITS.titleMax),
      amount: Math.min(FIELD_LIMITS.amountMax, Math.max(0.01, Math.round(tx.amount * 100) / 100)),
      type: tx.type,
      category: tx.category.trim().slice(0, FIELD_LIMITS.categoryMax),
      date: tx.date,
      description: (tx.description ?? '').trim().slice(0, FIELD_LIMITS.descriptionMax),
      isSample: false,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteCloudTransaction(uid: string, id: string): Promise<void> {
  const safeId = toSafeId(id, 'tx');
  const docPath = `users/${uid}/transactions/${safeId}`;
  const ref = doc(db, 'users', uid, 'transactions', safeId);

  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function createCloudBudget(uid: string, budget: Budget): Promise<void> {
  const safeId = toSafeId(budget.id, 'budget');
  const docPath = `users/${uid}/budgets/${safeId}`;
  const ref = doc(db, 'users', uid, 'budgets', safeId);

  try {
    await setDoc(ref, {
      ownerId: uid,
      category: budget.category.trim().slice(0, FIELD_LIMITS.categoryMax),
      limit: Math.min(FIELD_LIMITS.amountMax, Math.max(0.01, Math.round(budget.limit * 100) / 100)),
      month: Math.min(12, Math.max(1, Math.round(budget.month))),
      year: Math.min(2100, Math.max(2000, Math.round(budget.year))),
      isSample: budget.isSample === true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updateCloudBudget(uid: string, budget: Budget): Promise<void> {
  const safeId = toSafeId(budget.id, 'budget');
  const docPath = `users/${uid}/budgets/${safeId}`;
  const ref = doc(db, 'users', uid, 'budgets', safeId);

  try {
    await updateDoc(ref, {
      category: budget.category.trim().slice(0, FIELD_LIMITS.categoryMax),
      limit: Math.min(FIELD_LIMITS.amountMax, Math.max(0.01, Math.round(budget.limit * 100) / 100)),
      month: Math.min(12, Math.max(1, Math.round(budget.month))),
      year: Math.min(2100, Math.max(2000, Math.round(budget.year))),
      isSample: false,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteCloudBudget(uid: string, id: string): Promise<void> {
  const safeId = toSafeId(id, 'budget');
  const docPath = `users/${uid}/budgets/${safeId}`;
  const ref = doc(db, 'users', uid, 'budgets', safeId);

  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function batchSeedSampleData(
  uid: string,
  newTransactions: Transaction[],
  newBudgets: Budget[],
): Promise<void> {
  const batch = writeBatch(db);
  for (const tx of newTransactions) {
    const safeId = toSafeId(tx.id, 'tx');
    const ref = doc(db, 'users', uid, 'transactions', safeId);
    batch.set(ref, {
      ownerId: uid,
      title: tx.title.trim().slice(0, FIELD_LIMITS.titleMax),
      amount: Math.min(FIELD_LIMITS.amountMax, Math.max(0.01, Math.round(tx.amount * 100) / 100)),
      type: tx.type,
      category: tx.category.trim().slice(0, FIELD_LIMITS.categoryMax),
      date: tx.date,
      description: (tx.description ?? '').trim().slice(0, FIELD_LIMITS.descriptionMax),
      isSample: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  for (const b of newBudgets) {
    const safeId = toSafeId(b.id, 'budget');
    const ref = doc(db, 'users', uid, 'budgets', safeId);
    batch.set(ref, {
      ownerId: uid,
      category: b.category.trim().slice(0, FIELD_LIMITS.categoryMax),
      limit: Math.min(FIELD_LIMITS.amountMax, Math.max(0.01, Math.round(b.limit * 100) / 100)),
      month: Math.min(12, Math.max(1, Math.round(b.month))),
      year: Math.min(2100, Math.max(2000, Math.round(b.year))),
      isSample: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/batch_sample_seed`);
  }
}

export async function batchDeleteSampleData(
  uid: string,
  sampleTxIds: string[],
  sampleBudgetIds: string[],
): Promise<void> {
  const batch = writeBatch(db);
  for (const id of sampleTxIds) {
    batch.delete(doc(db, 'users', uid, 'transactions', toSafeId(id, 'tx')));
  }
  for (const id of sampleBudgetIds) {
    batch.delete(doc(db, 'users', uid, 'budgets', toSafeId(id, 'budget')));
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/batch_sample_delete`);
  }
}
