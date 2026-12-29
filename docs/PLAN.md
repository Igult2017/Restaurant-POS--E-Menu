# Implementation Plan — Dala Restaurant Management POS System

## 1. Architecture Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Backend API | Node.js LTS + TypeScript + NestJS | REST API, Zod/class-validator validation, shared DTO types |
| Frontend | React + TypeScript + Tailwind CSS (Vite) | Customer web app + Admin dashboard SPA behind Nginx |
| Database | PostgreSQL (Prisma ORM) | ACID transactions, row-level locking for reservations & shifts |
| Queue / Jobs | Redis + BullMQ | Async WhatsApp broadcasts, webhook retries, reminders |
| Real-Time | Socket.io | Instant KDS order push, live menu availability sync |
| Auth | HTTP-Only Cookies + JWT + RBAC | Roles: ADMIN, MANAGER, CASHIER, KITCHEN |
| Payments | Pesapal API 3.0 (Sandbox → Live) | M-Pesa & card checkout via hosted redirect + IPN verification |
| WhatsApp | Meta WhatsApp Business Cloud API | Template-based promo campaigns with opt-in tracking |
| Deployment | Docker + VPS + Nginx + SSL | HTTPS required for Pesapal IPN and Meta webhooks |

**Target:** KES currency, Africa/Nairobi (UTC+3), 1000+ concurrent users

## 2. Concurrency & Scale Design

- PostgreSQL `SELECT ... FOR UPDATE` row-level locking on reservation slot checks, shift closes, order adjustments
- All order creation wrapped in Prisma `$transaction` (ACID)
- Server-side validation of all prices, totals, discounts (never trust client)
- Rate limiting on `/api/auth/login`, `/api/orders`, `/api/reservations`
- BullMQ workers for async WhatsApp sends, webhook retries (never blocks HTTP)
- Socket.io for real-time KDS and menu availability push

## 3. Database Schema (from plan)

Tables: users, customers, menu_categories, menu_items, menu_item_modifiers, offers, orders, order_items, order_adjustments, payments, sales_shifts, daily_sales_rollups, restaurant_tables, reservations, whatsapp_campaigns, whatsapp_messages, audit_logs, ingredients, menu_item_ingredients

## 4. Implementation Order (One module at a time, verified before next)

### Step 0 — Repo & Config (Prerequisite)
- server/package.json, tsconfig.json, nest-cli.json, .env, main.ts, app.module.ts
- client/package.json, vite.config.ts, tsconfig.json, tailwind.config.js, index.html, main.tsx, App.tsx, index.css
- docker-compose.yml, server/Dockerfile, client/Dockerfile, client/nginx.conf
- server/prisma/schema.prisma (all 18 tables)
- server/src/prisma/prisma.service.ts
- server/src/config/configuration.ts

**Verify:** `tsc --noEmit` passes on server; `npm run build` passes on client; Docker Compose files valid

### Step 1 — Auth Module (RBAC)
- server/src/modules/auth/auth.module.ts, auth.service.ts, auth.controller.ts
- server/src/modules/auth/strategies/jwt.strategy.ts
- server/src/common/guards/jwt-auth.guard.ts, roles.guard.ts
- server/src/common/decorators/public.decorator.ts, roles.decorator.ts
- server/src/common/filters/all-exceptions.filter.ts
- server/src/common/interceptors/timeout.interceptor.ts
- client/src/hooks/useAuth.ts, client/src/store/authStore.ts
- client/src/services/api.ts (axios instance with auth interceptor)
- client/src/pages/auth/Login.tsx, Register.tsx
- client/src/components/layout/Layout.tsx, AdminLayout.tsx

**Verify:** Register/Login endpoints return JWT; protected routes reject unauthenticated requests; RBAC guards block unauthorized roles; client login flow stores token and redirects

### Step 2 — Menu Module
- server/src/modules/menu/menu.module.ts, menu.service.ts, menu.controller.ts
- Zod validation schemas for menu item CRUD
- client/src/pages/Menu.tsx (customer), client/src/pages/admin/Menu.tsx (admin)
- Availability toggle (real-time via Socket.io)

**Verify:** GET /api/menu/categories and /api/menu/items return data; admin can create/edit/toggle/delete items; unavailable items hidden from customers; price changes logged in audit_logs

### Step 3 — Orders Module (with transactional locking)
- server/src/modules/orders/orders.module.ts, orders.service.ts, orders.controller.ts
- Order creation in `$transaction` with server-side price validation
- Order status transitions (PENDING_PAYMENT → PAID → PREPARING → READY → COMPLETED)
- Void/compensation adjustments with MANAGER approval

**Verify:** POST /api/orders creates order with correct totals; server rejects client-submitted prices; concurrent order creation doesn't double-charge; status transitions work; voids require MANAGER role

### Step 4 — Payments Module (Pesapal)
- server/src/modules/payments/payments.module.ts, payments.service.ts, payments.controller.ts
- server/src/modules/payments/pesapal.service.ts (token cache, SubmitOrder, GetTransactionStatus)
- IPN webhook handler (idempotent, verifies via GetTransactionStatus before marking PAID)
- client/src/pages/Cart.tsx, Checkout.tsx
- Socket.io integration for payment status push

**Verify:** Pesapal token cached and refreshed before expiry; IPN handler idempotent; orders only marked PAID after server-side GetTransactionStatus confirmation; browser redirect alone never marks PAID; Cash payment recording works

### Step 5 — Reservations Module (with row-level locking)
- server/src/modules/reservations/reservations.module.ts, reservations.service.ts, reservations.controller.ts
- Table slot locking engine (`SELECT FOR UPDATE`) to prevent double-booking
- Availability check by date/time/party size
- client/src/pages/Reservations.tsx, client/src/pages/admin/Reservations.tsx

**Verify:** Concurrent reservation requests for same table/time slot: only one succeeds; availability check accurate; party size vs table capacity enforced; walk-in overrides supported

### Step 6 — Offers / Promos Module (Special Offers Engine)
- server/src/modules/offers/offers.module.ts, offers.service.ts, offers.controller.ts
- Create percentage or fixed discounts, item bundles, happy-hour time windows, minimum-spend thresholds, usage caps
- Offer validation at order creation (applies discount_kes to order total)
- client/src/pages/admin/Offers.tsx (admin creates and runs promos)
- client integration: promo code validation at checkout (POST /api/offers/validate)

**Verify:** Admin can create/edit/deactivate offers; promo code applies correct discount at checkout; usage_limit enforced; min_order_kes enforced; happy-hour time windows respected

### Step 7 — KDS Module (Socket.io real-time)
- server/src/modules/kds/kds.module.ts, kds.service.ts, kds.controller.ts
- Socket.io namespace for kitchen tickets
- Ticket progression: PREPARING → READY (one-tap)
- client/src/pages/admin/KDS.tsx

**Verify:** New PAID orders appear on KDS screen instantly via Socket.io; status update reflects on all connected kitchen displays; timers work

### Step 8 — WhatsApp Module (BullMQ async)
- server/src/modules/whatsapp/whatsapp.module.ts, whatsapp.service.ts, whatsapp.controller.ts
- BullMQ queue for outbound messages (never in HTTP request loop)
- Meta webhook handler for sent/delivered/read/failed statuses
- STOP keyword opt-out handler
- client/src/pages/admin/Customers.tsx (opt-in management)

**Verify:** WhatsApp messages queued via BullMQ, not sent inline; webhook updates message status; STOP keyword sets marketing_opt_in = false; campaigns track delivery/read logs

### Step 9 — Analytics Module
- server/src/modules/analytics/analytics.service.ts, analytics.controller.ts
- Executive KPI (gross/net sales, AOV, order count, tax, channel mix)
- Item-level menu engineering matrix (volume vs margin)
- Hourly heatmap, shift cash reconciliation
- client/src/pages/admin/Analytics.tsx, Shifts.tsx

**Verify:** KPI calculations match database aggregates; time-series comparisons (Today vs Yesterday, WoW, MoM); shift variance calculated correctly

### Step 10 — Inventory Module (Phase 2 Optional)
- server/src/modules/inventory/inventory.module.ts, inventory.service.ts, inventory.controller.ts
- Ingredient stock tracking with min thresholds
- MenuItemIngredient linkage (dish → ingredients)
- Auto-flag SOLD OUT when ingredient depleted

**Verify:** Ingredient stock update flags dependent dishes; low-stock alerts; cost_kes used for margin calculations

### Step 11 — Z-Reports & Exports
- Z-Report endpoint (JSON/CSV/XLSX) per date
- Reason-coded voids/comps/refunds requiring MANAGER/ADMIN approval
- Audit log endpoint
- client/src/pages/admin/Shifts.tsx (Z-report button)

**Verify:** Z-Report generates correct totals; CSV/XLSX exports downloadable; all adjustments have reason codes and approver

### Step 12 — Hardening & Go-Live
- Webhook replay/load testing (1000 concurrent simulation)
- Pesapal Live cutover (sandbox → production URLs)
- Meta template approval flow
- Docker/VPS deployment with SSL
- Nginx config for API proxy + Socket.io

**Verify:** Load test passes at 1000 concurrent connections; all env vars configured; SSL termination working; health check endpoint responds

## 5. Verification Criteria Per Step

Each step is "done" only when:
1. TypeScript compiles with no errors (`tsc --noEmit` on server, `tsc && vite build` on client)
2. All new API endpoints tested (happy path + one failure/edge case)
3. Concurrency scenario tested where applicable (reservation locking, order creation)
4. No dead/orphaned files left behind
5. Code files under 350 lines (400 exceptional)

## 6. Assumptions

- Pesapal sandbox credentials provided for development
- Meta WhatsApp Business account with phone number ID available
- PostgreSQL and Redis available locally or via Docker
- Node.js 20+ installed

## 7. Files to Delete (if any from prior work)

The existing `index.html` will be replaced by the React Vite `index.html`. No other prior files exist in the workspace.

---

**Please review this plan and confirm approval before I begin building.** Once approved, I will build Step 0 first, verify it, then proceed one step at a time.
