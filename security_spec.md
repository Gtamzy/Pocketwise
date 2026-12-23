# Pocketwise Security Specification

## 1. Data Invariants
1. Every document lives under `/users/{userId}/...` and belongs strictly to the authenticated user whose `request.auth.uid == userId`.
2. Every write (`create`, `update`, `delete`) requires an authenticated user with a verified email (`request.auth.token.email_verified == true`).
3. No user can read, list, create, update, or delete another user's profile, transactions, or budgets.
4. `ownerId` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time` on create, and `updatedAt` must equal `request.time` on update.
5. No shadow/ghost fields are allowed on create (`keys().hasOnly(...)`) or update (`affectedKeys().hasOnly(...)`).
6. All strings have explicit `.size()` limits, all document IDs match `^[a-zA-Z0-9_\-]+$` (<= 128 chars), numeric amounts/limits must be strictly positive and bounded (`<= 1,000,000,000`), months must be integers `1..12`, years must be integers `2000..2100`, and dates must match `YYYY-MM-DD`.
7. `photoUrl`, when provided, must be empty or an `https://` URL (<= 500 chars) — no base64 blobs stored in Firestore.
8. Default deny catch-all blocks all undeclared paths (including `/test/connection`).

## 2. The "Dirty Dozen" Attack Payloads (Must return PERMISSION_DENIED)
1. **Unauthenticated read**: `GET /users/alice/transactions/tx_1` with `auth = null`.
2. **Cross-user read**: `GET /users/alice/transactions/tx_1` with `auth.uid = 'bob'`, `email_verified = true`.
3. **Unverified email write**: `CREATE /users/alice/transactions/tx_1` with `auth.uid = 'alice'`, `email_verified = false`.
4. **Spoofed ownerId on create**: `CREATE /users/alice/transactions/tx_1` with `{ ownerId: 'bob', ... }` as `alice`.
5. **Shadow/ghost field on create**: `CREATE /users/alice/profile/info` with `{ ownerId: 'alice', displayName: 'Alice', subtitle: '', isAdmin: true, ... }`.
6. **Shadow/ghost field on update**: `UPDATE /users/alice/budgets/b_1` adding `{ role: 'admin' }`.
7. **Mutating immutable ownerId**: `UPDATE /users/alice/transactions/tx_1` changing `ownerId` to `'bob'`.
8. **Mutating immutable createdAt**: `UPDATE /users/alice/transactions/tx_1` changing `createdAt`.
9. **Client-forged timestamp**: `CREATE /users/alice/transactions/tx_2` with `createdAt = '2020-01-01T00:00:00Z'` instead of `request.time`.
10. **Negative or zero amount**: `CREATE /users/alice/transactions/tx_3` with `amount = -500`.
11. **Malformed document ID (ID poisoning)**: `CREATE /users/alice/transactions/bad$id/extra` or 200-char ID.
12. **Unscoped / cross-user list query**: `LIST /users/alice/transactions` as `bob` without matching `ownerId`.
