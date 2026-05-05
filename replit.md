# متجر إلكتروني - E-Commerce Store

## Overview
Full-stack Arabic e-commerce store with Node.js/Express/MongoDB backend and React/Vite frontend.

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
- **Models**: `Product` (flexible specs), `User` (admin/customer roles)
- **Routes**: `/api/products`, `/api/auth`, `/api/healthz`
- **Middleware**: `requireAuth`, `requireAdmin`

### Frontend (`artifacts/shop-frontend`)
- **RTL Arabic UI** with Tajawal+Outfit fonts, teal/green theme
- **Pages**: Home, Products (filters), ProductDetail, Login, Register, Admin
- **Auth**: JWT stored in localStorage, `setAuthTokenGetter` from api-client
- **Routing**: Wouter

## Environment Secrets
- `MONGODB_URI` — MongoDB Atlas SRV connection string
- `SESSION_SECRET` — JWT signing secret

## Test Accounts
- Admin: `admin@store.com` / `admin123`
- Customer: `customer@store.com` / `customer123`

## Key Commands
```bash
# Run seed (rebuild first)
cd artifacts/api-server && node build-seed.mjs && node dist-seed/seed.mjs

# Type check frontend
cd artifacts/shop-frontend && pnpm tsc --noEmit

# Regenerate API client
pnpm --filter @workspace/api-spec run codegen
```

## Notes
- `lib/api-zod/src/index.ts` must only export from `./generated/api` (not `./generated/types`)
- User pre-save hook uses `async function()` without `next` parameter (Mongoose 9 style)
- `build-seed.mjs` outputs to `dist-seed/` to avoid collision with main build
