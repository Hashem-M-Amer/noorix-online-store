# متجر إلكتروني - E-Commerce Store

## Overview
Full-stack Arabic e-commerce store with Node.js/Express/MongoDB backend and React/Vite frontend.
Bilingual (Arabic RTL + English LTR), dark/light theme, fully responsive.

## Architecture

### Monorepo Structure (pnpm workspaces)
- `artifacts/api-server` — Express 5 + Mongoose 9 backend
- `artifacts/shop-frontend` — React + Vite + TailwindCSS frontend
- `lib/api-spec` — OpenAPI 3.0 spec (contract-first)
- `lib/api-client-react` — Generated React Query hooks (Orval)
- `lib/api-zod` — Generated Zod schemas

### Backend (`artifacts/api-server`)
- **MongoDB** via Mongoose (Atlas SRV connection, auto-retry on failure)
- **Auth**: JWT (`SESSION_SECRET` env var), bcryptjs password hashing
- **Models**: `Product`, `User` (admin/customer roles), `SiteSettings` (singleton)
- **Routes**: `/api/products`, `/api/auth`, `/api/settings`, `/api/healthz`
- **Middleware**: `requireAuth`, `requireAdmin`
- **Product endpoints**: GET/POST /products, GET/PUT/DELETE /products/:id
- **Settings endpoints**: GET/PUT /api/settings (admin-protected PUT)

### Frontend (`artifacts/shop-frontend`)
- **RTL Arabic UI** with Tajawal+Outfit fonts, teal/green theme
- **Bilingual**: AR/EN toggle (stored in `shop_lang` localStorage), sets `document.dir`
- **Dark/Light theme**: toggle (stored in `shop_theme` localStorage), Tailwind `dark` class
- **Pages**: Home, Products (search/filter), ProductDetail, Login, Register (no role), Admin, About, Contact, Settings
- **Admin features**: Add Product tab + Manage Products tab (edit via Dialog, delete via AlertDialog)
- **Settings page**: Admin-only, controls storeName, about/contact content shown on About & Contact pages
- **Auth**: JWT stored in localStorage, `setAuthTokenGetter` from api-client
- **Routing**: Wouter — routes: /, /products, /products/:id, /login, /register, /admin, /about, /contact, /settings
- **Contexts**: `LanguageContext` (T, lang, setLang, dir), `ThemeContext` (theme, toggleTheme)
- **Auto-refresh**: `staleTime: 0` + `refetchOnMount: true` in QueryClient

## Environment Secrets
- `MONGODB_URI` — MongoDB Atlas SRV connection string
- `SESSION_SECRET` — JWT signing secret

## Test Accounts
- Admin: `admin@store.com` / `admin123`
- Customer: `customer@store.com` / `customer123`

## Key Commands
```bash
# Run seed
cd artifacts/api-server && node build-seed.mjs && node dist-seed/seed.mjs

# Type check
pnpm run typecheck

# Regenerate API client
pnpm --filter @workspace/api-spec run codegen
```

## Notes
- `lib/api-zod/src/index.ts` must only export from `./generated/api`
- User pre-save hook uses async without `next` parameter (Mongoose 9 style)
- `build-seed.mjs` outputs to `dist-seed/` to avoid collision with main build
- SiteSettings model uses singleton pattern (findOneAndUpdate + upsert)
- `getGetCategoryCountsQueryKey` is exported from api-client-react for cache invalidation
