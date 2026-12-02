# Freeze Restaurant Firestore Security Spec (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: All unmapped paths are denied for read and write.
2. **Admin-Only Catalog & Settings Mutation**: Only verified admins (`request.auth.token.email_verified == true` and bootstrapped owner email or `/admins/{uid}`) may create, update, or delete `/settings/{settingId}`, `/menuItems/{itemId}`, `/offers/{offerId}`, or `/admins/{uid}`.
3. **PII Isolation on Orders**: `/orders/{orderId}` stores customer phone numbers and delivery addresses. Only verified admins may `get`, `list`, `update`, or `delete` orders. Public customers may ONLY `create` a new order with `status == 'new'`, bounded item list (`1..30`), valid numeric totals, and server-verified timestamps (`request.time`).
4. **Strict Keys & No Ghost Fields**: Every create checks `hasAll` and `hasOnly`; every update enforces `isValid[Entity](incoming())` and `affectedKeys().hasOnly(...)`.
5. **Immutable Timestamps & Status Integrity**: `Order.createdAt` is immutable after creation. Terminal statuses (`delivered`, `cancelled`) cannot be mutated except by an admin override.
6. **Path ID Hardening**: All single-document operations validate `isValidId(...)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Ghost Field on Menu Item Create**: Admin attempts to create `/menuItems/item1` with extra key `isAdminOverride: true`.
2. **Unauthenticated Price Tampering**: Anonymous user attempts `update` on `/menuItems/pizza-margherita` setting price to `1`.
3. **Email Spoofing Attack**: User with matching admin email but `email_verified: false` attempts to update `/settings/restaurant`.
4. **PII Scraping on Orders (Get)**: Unauthenticated or regular signed-in non-admin user attempts `get` on `/orders/ord_123`.
5. **PII Scraping on Orders (List)**: Non-admin signed-in user attempts `list` on `/orders`.
6. **Order Status Forge on Create**: Customer submits new order with `status: 'delivered'` instead of `'new'`.
7. **Forged Client Timestamp on Order Create**: Customer submits `createdAt` 1 hour in the past instead of `request.time`.
8. **Empty or Oversized Order Items**: Customer submits `items: []` or `items.size() == 50` (exceeding max 30).
9. **ID Poisoning Attack**: Attacker creates `/orders/../../admin_poison_...` with invalid characters or >128 chars.
10. **Negative Price / Subtotal Attack**: Customer submits order with `subtotal: -500` or `total: -100`.
11. **Self-Assigned Admin Escalation**: Non-admin user attempts `create` on `/admins/{theirUid}` with `role: 'admin'`.
12. **Immutable `createdAt` Overwrite**: Admin attempts to update an order while altering `createdAt`.
