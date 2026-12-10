# Security Specification — Nhà Trọ Xanh Firestore Rules

## 1. Data Invariants
1. **Strict Tenant/Landlord Isolation:** Every operational document lives under `/users/{userId}/<collection>/{docId}` and carries an immutable `ownerId` equal to `request.auth.uid`. No user may read, list, create, update, or delete another user's documents.
2. **Verified Identity Required:** All reads and writes require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Master Gate Integrity:** Subcollection single-document writes and reads require the parent `/users/{userId}` document to exist (evaluated after authentication and static schema checks).
4. **Temporal Integrity:** Every document write sets `updatedAt == request.time` via Firestore `serverTimestamp()`.
5. **Bounded Payload & Anti-Shadow Fields:** Every collection enforces strict `hasAll`/`hasOnly` key allowlists, string length ceilings, enum allowlists, and bounded array sizes.

## 2. Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
1. **Cross-User Read:** User B attempts `get /users/userA/rooms/r1`.
2. **Cross-User List Scrape:** User B attempts `list /users/userA/tenants`.
3. **Identity Spoofing on Create:** User A attempts `create /users/userA/rooms/r1` with `ownerId: "userB"`.
4. **Owner Hijack on Update:** User A attempts `update /users/userA/rooms/r1` changing `ownerId` to `"userB"`.
5. **Unverified Email Bypass:** Authenticated user with `email_verified: false` attempts any read/write.
6. **Shadow / Ghost Field Injection:** User A attempts `create` or `update` on `invoices` with extra field `isAdmin: true`.
7. **ID Poisoning:** User A attempts `create /users/userA/rooms/../../admin` or a 200-char document ID.
8. **Denial of Wallet String Overflow:** User A sends a 10,000-character string in `Room.note` or `Invoice.note`.
9. **Array Exhaustion:** User A sends `amenities` with 100 items or `payments` with 100 items.
10. **Invalid Enum Poisoning:** User A creates an invoice with `status: "free_pass"` or room with `status: "hacked"`.
11. **Forged Client Timestamp:** User A sends `updatedAt: "2020-01-01"` instead of `request.time`.
12. **Orphan Subcollection Write:** User A writes to `/users/userA/rooms/r1` when parent `/users/userA` does not exist.
