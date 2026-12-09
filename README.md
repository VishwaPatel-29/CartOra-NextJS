<div align="center">

# 🌿 Cartora — Curated Full-Stack E-Commerce

**Minimalist aesthetic commerce powered by Next.js App Router, Supabase PostgreSQL, Auth.js v5, and Zustand.**

[![Next.js](https://img.shields.io/badge/Next.js-16_App_Router-173F35?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-103B2C?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-173F35?style=for-the-badge&logo=supabase&logoColor=C49A52)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-103B2C?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Auth.js](https://img.shields.io/badge/Auth.js-v5_OAuth_%26_Credentials-C49A52?style=for-the-badge&logo=auth0&logoColor=17251C)](https://authjs.dev/)
[![Zustand](https://img.shields.io/badge/Zustand-Persisted_Cart-173F35?style=for-the-badge)](https://zustand-demo.pmnd.rs/)

*Warm Ivory • Deep Forest Green • Muted Gold — Built for real-world COD workflows & atomic inventory safety.*

</div>

---

## ✨ What is Cartora?

**Cartora** is a production-structured, dual-interface e-commerce platform combining a refined **Customer Storefront** and a role-protected **Admin Command Center**. Every checkout, stock update, status transition, and financial ledger entry runs atomically inside **Supabase PostgreSQL** via PL/pgSQL RPC functions and Zod-validated Server Actions & Route Handlers.

### 🎨 Design Palette
| Token | Hex | Role |
| :--- | :--- | :--- |
| 🌲 **Deep Forest Green** | `#173F35` | Primary actions, brand identity, headings |
| 🌿 **Dark Evergreen** | `#103B2C` | Hover states, showcase & admin accents |
| 🪵 **Warm Ivory** | `#FAF9F5` | Canvas backdrop |
| 🍃 **Soft Sage** | `#E8F0E9` | Badges, subtle highlights, active states |
| 🪙 **Muted Gold** | `#C49A52` | Accents, featured badges, editorial trim |

---

## 🧭 Key Capabilities

### 🛍️ Storefront & Customer Experience
- **🪶 Editorial Home (`/`)** — Hero showcase, featured categories, curated collections, and new arrivals cached with ISR.
- **🔍 Smart Catalog (`/products`)** — Shared filter sidebar (`ProductsFilterSidebar`) with debounced search (`useDebounce`), category/subcategory/brand/price filters, sorting, and pagination.
- **🗂️ Dynamic Categories (`/categories` & `/categories/[...slug]`)** — Nested category and subcategory browsing backed by live Supabase counts and starting prices.
- **💎 Product Showcase (`/products/[id]`)** — Multi-image gallery, variant & quantity controls, live stock status, wishlist heart toggle, Suspense-streamed related items, and verified buyer reviews.
- **🛒 Smart Cart (`/cart`)** — Guest persistence in `localStorage` via Zustand, automatic Supabase merge on sign-in, free shipping threshold (`₹999+`), and live badge sync.
- **🔖 Saved Wishlist (`/wishlist`)** — PostgreSQL-backed wishlist with one-click Move-to-Cart.
- **🧾 COD Checkout & Confirmation (`/checkout`, `/orders/[id]/success`)** — React Hook Form + Zod shipping validation, server-calculated totals, and atomic Cash on Delivery (`COD`) order placement.
- **📦 Order Timeline & Self-Service (`/orders`, `/orders/[id]`)** — Status tabs (`All`, `Active`, `Delivered`, `Cancelled`, `Returns`), live audit timeline, cancel (`PENDING` / `CONFIRMED`), and 7-day return requests (`DELIVERED`).
- **🔐 Seamless Auth (`/login`, `/register`)** — Split architectural auth screens with password strength meter, visibility toggles, Credentials (`bcryptjs`), and Google OAuth.

### 🛡️ Admin Command Center (`/admin`)
- **📊 Live Ledger Analytics (`/admin`)** — Revenue cards (*Total, Today, Yesterday, This Week, Last Week*), 7-day chart, order pipeline breakdown, recent orders, and low-stock alerts (`stock ≤ 5`).
- **🏷️ Catalog Studio (`/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`)** — Paginated catalog table, React Hook Form + Zod + Server Action editors, stock updates, and safe soft-delete deactivation.
- **🚚 Order Fulfillment (`/admin/orders`, `/admin/orders/[id]`)** — Defaults to `PENDING` orders for rapid triage, search & pagination, full timeline inspection, and server-validated status actions.
- **👥 Directory & Moderation (`/admin/users`, `/admin/reviews`)** — Customer order directory and review moderation with automatic product rating recalculation.

---

## 🗂️ Project Architecture

```text
cartora/
├── public/images/
│   └── cartora-logo.svg             # 🪪 Brand SVG emblem
├── scripts/
│   ├── seed.mjs                     # 🌱 Idempotent 12-product catalog seeder
│   ├── make-admin.mjs               # 👑 Promote registered user email to ADMIN
│   └── verify-backend.mjs           # 🧪 Supabase RPC, workflow & ledger verifier
├── supabase/migrations/
│   ├── 001_create_tables.sql        # 🗄️ 10 PostgreSQL tables + constraints + triggers
│   ├── 002_create_indexes.sql       # ⚡ Query performance indexes
│   ├── 003_create_security_policies.sql # 🔒 RLS policies & service_role grants
│   └── 004_create_rpc_functions.sql # ⚙️ Atomic order, workflow & rating RPCs
└── src/
    ├── actions/                     # ⚡ Server Actions (cart, order, product, review)
    ├── app/
    │   ├── (store)/                 # 🛍️ Public storefront + nested categories
    │   ├── (auth)/                  # 🔑 Login & Register split views
    │   ├── (account)/               # 👤 Protected account, checkout, orders, wishlist
    │   ├── admin/                   # 🛡️ Role-verified Admin Panel
    │   └── api/                     # 🔌 App Router REST handlers
    ├── components/                  # 🧩 Reusable UI, modals, forms & shells
    ├── hooks/                       # 🪝 Custom React hooks (useDebounce.ts)
    ├── lib/
    │   ├── services/                # 🧠 Business logic (product, cart, wishlist, order)
    │   ├── validations/             # ✅ Shared Zod schemas
    │   ├── supabase.js              # 🗄️ Cached server-side Supabase client
    │   ├── auth.js & auth-helpers.js # 🔐 Auth.js config + DB-verified role guards
    │   └── orderTransitions.ts      # 🔄 Single source of truth state machine
    ├── store/                       # 🐻 Zustand cart & wishlist stores
    └── proxy.ts                     # 🚦 Route protection proxy
```

---

## 🔄 Order Lifecycle & Revenue Rules

All transitions are guarded identically on the UI and inside PostgreSQL (`transition_order_status`), blocking invalid jumps with **HTTP `409 Conflict`**:

```mermaid
flowchart LR
    P[PENDING] -->|Admin| C[CONFIRMED]
    P -->|Admin + Reason| R[REJECTED]
    P -->|User/Admin + Reason| X[CANCELLED]
    C -->|Admin| S[SHIPPED]
    C -->|Admin + Reason| R
    C -->|User/Admin + Reason| X
    S -->|Admin| D[DELIVERED]
    D -->|User <= 7d + Reason| RR[RETURN_REQUESTED]
    RR -->|Admin + Reason| RT[RETURNED]
    RR -->|Admin + Reason| RX[RETURN_REJECTED]
```

| Event Trigger | Stock Effect | Revenue Ledger (`revenue_entries`) |
| :--- | :--- | :--- |
| 🛍️ **Order Placed (`PENDING`)** | Decrements stock atomically | None |
| ❌ **Cancelled / Rejected** | Restores stock atomically | None |
| 📬 **Marked `DELIVERED`** | — | Inserts `+total_amount` (`SALE`) |
| ↩️ **Approved `RETURNED`** | Restores stock atomically | Inserts `-total_amount` (`REFUND`) |

---

## 🐻 State Management & Cart Sync

- **Zustand + `persist`**: Stores only lightweight cart/wishlist IDs & quantities in `localStorage` without Provider wrappers.
- **Local UI State**: Filter inputs, modals, and toasts stay scoped cleanly inside component `useState`.
- **Database Source of Truth**: Server product prices, stock limits, and authenticated carts reside in Supabase PostgreSQL.
- **Sync Cycle**: On sign-in, `CartSyncManager` merges local guest items with the user's Supabase cart (`PUT /api/cart`), summing quantities up to active stock and pruning stale items. On logout, local cache clears while preserving the database cart.

---

## 🚀 Quick Start (Local Development)

### 1️⃣ Install Dependencies
```bash
cd cartora
npm install
```

### 2️⃣ Configure `.env.local`
Copy `.env.example` to `.env.local` (kept out of Git) and add your keys:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
AUTH_SECRET=your_random_auth_secret
AUTH_GOOGLE_ID=your_google_oauth_client_id
AUTH_GOOGLE_SECRET=your_google_oauth_client_secret
```
> 🔑 **Google OAuth Note**: Add `http://localhost:3000` to **Authorized JavaScript origins** and `http://localhost:3000/api/auth/callback/google` to **Authorized redirect URIs** in Google Cloud Console.

### 3️⃣ Run Supabase SQL Migrations
Execute all files inside `supabase/migrations/` **in exact order** inside **Supabase Dashboard → SQL Editor**:
1. `001_create_tables.sql`
2. `002_create_indexes.sql`
3. `003_create_security_policies.sql`
4. `004_create_rpc_functions.sql`

### 4️⃣ Seed Catalog & Create Admin
```bash
# Populate sample products safely (idempotent)
node --env-file=.env.local scripts/seed.mjs

# Register an account via /register first, then promote to ADMIN:
node --env-file=.env.local scripts/make-admin.mjs your-email@example.com
```

### 5️⃣ Verify & Launch
```bash
# Run Supabase integration tests (RPCs, stock, ledger, reviews)
node --env-file=.env.local scripts/verify-backend.mjs

# Type-check, lint, build & start dev server
npx tsc --noEmit
npm run lint
npm run build
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** 🎉

---

## ☁️ Production Deployment (Vercel)

1. Ensure all `4` SQL migrations are executed in your production Supabase project.
2. Add the `5` environment variables from `.env.example` in your hosting dashboard (**never** expose `SUPABASE_SERVICE_ROLE_KEY` via `NEXT_PUBLIC_`).
3. Register `https://your-domain.com/api/auth/callback/google` in Google Cloud Console Authorized Redirect URIs.
4. Deploy with `npm run build` and `npm run start`.

---

<div align="center">

Crafted with 🌿 for **Cartora** • Next.js App Router + Supabase PostgreSQL

</div>
