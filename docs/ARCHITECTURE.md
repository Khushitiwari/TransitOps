# TransitOps — Architecture & Codebase Guide

This document explains **what** TransitOps is built from, **how** each part works, and **why** design decisions were made. Use it for onboarding, demos, or technical Q&A.

---

## Table of contents

1. [Platform overview](#1-platform-overview)
2. [Tech stack](#2-tech-stack)
3. [System architecture](#3-system-architecture)
4. [Database & Prisma setup](#4-database--prisma-setup)
5. [Backend architecture](#5-backend-architecture)
6. [Authentication & authorization](#6-authentication--authorization)
7. [Domain logic — how, what, why](#7-domain-logic--how-what-why)
8. [Frontend architecture](#8-frontend-architecture)
9. [Cross-cutting systems](#9-cross-cutting-systems)
10. [Request lifecycle examples](#10-request-lifecycle-examples)
11. [Configuration & environment](#11-configuration--environment)
12. [Key file index](#12-key-file-index)
13. [Global HTTP pipeline](#13-global-http-pipeline)
14. [Complete backend API flows (every route)](#14-complete-backend-api-flows-every-route)
15. [Complete frontend page flows](#15-complete-frontend-page-flows)
16. [State & side-effect map](#16-state--side-effect-map)

---

## 1. Platform overview

TransitOps is a **Smart Transport Operations Platform** for managing:

- Fleet vehicles and their lifecycle status
- Drivers, licenses, and compliance
- Trips from draft through dispatch to completion
- Maintenance records and recurring service alerts
- Fuel logs and operational expenses
- Dashboard KPIs, reports, and audit trails

The app serves **four roles** with different permissions:

| Role | Primary responsibility |
|------|------------------------|
| **Fleet Manager** | Owns fleet, maintenance, settings; views everything |
| **Driver** | Creates and runs trips (draft → dispatch → complete) |
| **Safety Officer** | Driver compliance, safety scores, license monitoring |
| **Financial Analyst** | Fuel, expenses, reports, cost analysis |

The codebase is a **monorepo** with two apps:

```
TransitOps/
├── backend/     Express API + Prisma + PostgreSQL
├── frontend/    React SPA (Vite)
├── docker-compose.yml   PostgreSQL only (dev)
└── docs/        This guide
```

---

## 2. Tech stack

### Backend

| Technology | Version | Why it was chosen |
|------------|---------|-------------------|
| **Node.js** | 20+ | JavaScript ecosystem, async I/O for API workloads |
| **Express** | 5.x | Mature routing/middleware; team familiarity |
| **Prisma** | 7.x | Type-safe ORM, migrations, schema-as-code |
| **PostgreSQL** | 15 | Relational data (trips, vehicles, FK constraints), JSON for audit details |
| **@prisma/adapter-pg** | 7.x | Prisma 7 driver adapter pattern over `pg` connection pool |
| **JWT** | jsonwebtoken | Stateless auth; frontend stores token in localStorage |
| **bcrypt** | 6.x | Password hashing (cost factor 10) |
| **Zod** | 4.x | Request validation at route boundary |
| **Multer** | 2.x | Multipart uploads (avatars, vehicle documents) |
| **PDFKit** | 0.19 | Server-side PDF report export |
| **node-cron** | 4.x | Daily license-expiry check (8:00 AM) |

### Frontend

| Technology | Version | Why it was chosen |
|------------|---------|-------------------|
| **React** | 19.x | Component model, ecosystem |
| **Vite** | 8.x | Fast dev server, HMR, production builds |
| **React Router** | 7.x | Client-side routing, nested layouts |
| **Tailwind CSS** | 4.x | Utility-first styling, dark mode via class |
| **Zustand** | 5.x | Lightweight global state (auth + theme only) |
| **Axios** | 1.x | HTTP client with interceptors |
| **react-hook-form + Zod** | — | Form state + schema validation |
| **Recharts** | 3.x | Dashboard and report charts |
| **Leaflet / react-leaflet** | — | Trip route map pins |
| **@hello-pangea/dnd** | — | Trip Kanban drag-and-drop |
| **react-big-calendar** | — | Maintenance calendar view |
| **Framer Motion** | — | Page/card animations |
| **react-hot-toast** | — | Success/error feedback |

### Infrastructure (development)

| Component | Setup |
|-----------|--------|
| **Database** | Docker Compose → Postgres on `localhost:5434` |
| **API** | `npm run dev` → port 3000 |
| **UI** | `npm run dev` → port 5173 (Vite proxies `/api` to backend) |

---

## 3. System architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                         Browser (SPA)                            │
│  React → Zustand (auth/theme) → Axios → /api/*                 │
└────────────────────────────┬─────────────────────────────────────┘
                             │ HTTP (JSON + JWT Bearer)
                             │ Dev: Vite proxy  /api → :3000
┌────────────────────────────▼─────────────────────────────────────┐
│                    Express Application (app.js)                    │
│  CORS → JSON body → Static /uploads → Route modules → Errors   │
└────────────────────────────┬─────────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
        ▼                    ▼                    ▼
   authMiddleware        rbac()              validate(Zod)
        │                    │                    │
        └────────────────────┼────────────────────┘
                             ▼
                    Controller (thin)
                             ▼
                    Service (business logic)
                             ▼
                    Prisma Client → PostgreSQL
```

### Layering rules

**Backend** — every feature module follows:

```
*.routes.js  →  HTTP paths, middleware order
*.controller.js  →  Parse req, call service, send response
*.service.js  →  Business rules, transactions, Prisma calls
*.validation.js  →  Zod schemas for body/query
```

**Why:** Controllers stay thin; services are testable; validation is centralized; Prisma never appears in controllers.

**Frontend** — feature-sliced design:

```
api/*.js  →  HTTP only (no React)
features/<name>/hooks/*.js  →  Data fetching, mutations, toasts
features/<name>/*Page.jsx  →  Page composition
features/<name>/components/  →  Feature-specific UI
components/ui/  →  Dumb reusable widgets (Button, Table, Modal)
components/layout/  →  Shell, guards, sidebar
utils/permissions.js  →  RBAC mirror of backend
```

**Why:** API layer is reusable; hooks encapsulate async logic; UI components stay presentational.

---

## 4. Database & Prisma setup

### 4.1 PostgreSQL

- **Development:** Docker Compose (`docker-compose.yml`) runs Postgres 15 Alpine.
- **Port:** Host `5434` → container `5432` (avoids conflict with local Postgres).
- **Credentials:** `postgres` / `postgres`, database `transitops`.
- **Connection string** (in `backend/.env`):

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5434/transitops?schema=public"
```

### 4.2 Prisma 7 configuration

Prisma 7 splits configuration across three files:

| File | Purpose |
|------|---------|
| `backend/prisma/schema.prisma` | Models, enums, relations — **no URL here** |
| `backend/prisma.config.ts` | Datasource URL, migrations path, seed command |
| `backend/src/config/db.js` | Runtime client with PostgreSQL adapter |

#### `schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  // URL lives in prisma.config.ts (Prisma 7 style)
}
```

#### `prisma.config.ts`

```typescript
import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node prisma/seed.js',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
});
```

**Why separate config:** Prisma 7 moves environment-specific settings out of the schema file so the same schema can target different databases without edits.

#### `src/config/db.js` — Driver adapter pattern

```javascript
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: env.databaseUrl });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
```

**What this does:**

1. Creates a **`pg` connection pool** (efficient reuse of DB connections).
2. Wraps it with **`PrismaPg` adapter** — Prisma 7’s way of talking to Postgres.
3. Instantiates **`PrismaClient`** with that adapter.

**Why not the default Prisma engine:** Prisma 7 recommends explicit driver adapters for better control in serverless and long-running Node apps.

**Lifecycle:** `server.js` calls `prisma.$connect()` on boot and `$disconnect()` on SIGINT/SIGTERM.

### 4.3 Migrations

Migrations live in `backend/prisma/migrations/` and are applied with:

```bash
npx prisma migrate deploy   # production / CI
npm run prisma:migrate      # development (migrate dev)
```

| Migration | What it added |
|-----------|---------------|
| `20260712032747_init` | Core tables: User, Vehicle, Driver, Trip, Maintenance, Fuel, Expense |
| `20260712053118_bonus_features` | Extended fleet/financial features |
| `20260712055504_user_profile` | User avatar, contact fields |
| `20260712130000_notifications_and_settings` | Notification, NotificationLog, OrgSettings |
| `20260712140000_audit_and_maintenance_schedule` | AuditLog, vehicle maintenance interval fields |
| `20260712160000_trip_geocode` | Trip lat/lng columns, GeocodeCache table |

**After schema changes:** always run `npx prisma generate` (also runs on `npm install` via `postinstall`).

### 4.4 Entity-relationship overview

```
User ──────────< Trip (createdBy)
User ──────────< Notification
User ──────────< AuditLog

Vehicle ───────< Trip
Vehicle ───────< MaintenanceLog
Vehicle ───────< FuelLog
Vehicle ───────< Expense
Vehicle ───────< VehicleDocument

Driver ────────< Trip
Driver ────────< NotificationLog

Trip ──────────< FuelLog (optional)

GeocodeCache     (standalone address → lat/lng cache)
OrgSettings      (singleton row id="default")
```

### 4.5 Key enums (domain vocabulary)

| Enum | Values | Used for |
|------|--------|----------|
| `VehicleStatus` | AVAILABLE, ON_TRIP, IN_SHOP, RETIRED | Dispatch pool filtering |
| `DriverStatus` | AVAILABLE, ON_TRIP, OFF_DUTY, SUSPENDED | Assignment eligibility |
| `TripStatus` | DRAFT, DISPATCHED, COMPLETED, CANCELLED | Kanban columns, edit guards |
| `MaintenanceStatus` | ACTIVE, CLOSED | Vehicle IN_SHOP transitions |
| `UserRole` | 4 roles | JWT + RBAC |

### 4.6 Seed data

`backend/prisma/seed.js` wipes and recreates demo data:

- 4 users (one per role), password `Password123!`
- Sample vehicles, drivers, trips, fuel/expense/maintenance records
- Pre-geocoded trip coordinates via static city lookup

**Why wipe on seed:** Ensures repeatable demo state for judges/development.

---

## 5. Backend architecture

### 5.1 Entry points

| File | Role |
|------|------|
| `src/server.js` | Boot server, connect DB, start cron, graceful shutdown |
| `src/app.js` | Express app: middleware, route mounting, 404, error handler |

### 5.2 Route map

All API routes are prefixed with `/api`:

| Mount | Module | Responsibility |
|-------|--------|----------------|
| `/api/auth` | auth | Register, login, profile, avatar, password |
| `/api/vehicles` | vehicles | Fleet CRUD, documents, cost summary, available list |
| `/api/drivers` | drivers | Driver CRUD, status, available list |
| `/api/trips` | trips | Trip lifecycle, cost estimate |
| `/api/maintenance` | maintenance | Service records, close, delete |
| `/api/fuel` | fuel | Fuel log CRUD |
| `/api/expenses` | expenses | Expense CRUD |
| `/api/dashboard` | dashboard | KPIs, analytics, leaderboard, compliance |
| `/api/reports` | reports | Analytics + CSV/PDF export |
| `/api/notifications` | notifications | In-app notifications, license check trigger |
| `/api/settings` | settings | Org settings (Fleet Manager) |
| `/api/audit-logs` | audit-logs | Read-only audit trail |

Health check (no auth): `GET /health`

### 5.3 Middleware chain

Typical protected write route:

```
authMiddleware → rbac(ROLES...) → validate(schema) → asyncHandler(controller)
```

| Middleware | File | Behavior |
|------------|------|----------|
| **authMiddleware** | `middlewares/auth.js` | Extract Bearer JWT → verify → load user → `req.user` |
| **rbac** | `middlewares/rbac.js` | Compare `req.user.role` to allowed roles; 403 if denied |
| **validate** | `middlewares/validate.js` | Zod parse body/query; strip empty strings; replace `req.body`/`req.query` |
| **asyncHandler** | `utils/asyncHandler.js` | Forward async errors to error handler |
| **errorHandler** | `middlewares/errorHandler.js` | Map ApiError, Prisma P2002/P2025 to HTTP responses |

**Why JWT + DB user lookup:** Token carries `userId` and `role`, but user is re-fetched to catch deleted accounts and keep role authoritative in DB.

### 5.4 Standard response shape

```json
{ "success": true, "data": { ... }, "message": "Optional" }
{ "success": false, "message": "Error text", "errors": [ ... ] }
```

Helper: `utils/response.js` → `sendSuccess(res, data, message, statusCode)`

Errors: `utils/ApiError.js` → `throw new ApiError(statusCode, message, errors?)`

---

## 6. Authentication & authorization

### 6.1 Registration

**Flow:** `POST /api/auth/register` → validate body → hash password → create User → return JWT + user.

**Why role at registration:** Each account is permanently one role; UI role selector on login confirms intent.

### 6.2 Login

**Flow:** `POST /api/auth/login` with `{ email, password, role }`

1. Find user by email.
2. `bcrypt.compare` password.
3. **Role mismatch check:** if `role` in body ≠ `user.role` → **403** with message like *"This account is registered as Fleet Manager"*.
4. Sign JWT: `{ userId, role }`, expiry from `JWT_EXPIRES_IN`.
5. Return `{ token, user }`.

**Why role on login:** Prevents a driver from accidentally using fleet-manager UI with the same email; supports demo accounts where email implies role but user must confirm.

### 6.3 JWT usage

- **Header:** `Authorization: Bearer <token>`
- **Payload:** `{ userId, role, iat, exp }`
- **Secret:** `JWT_SECRET` from env
- **Frontend storage:** Zustand persist → `localStorage` key `transitops-auth`

**Why localStorage:** Simple SPA persistence across refresh; acceptable for demo/internal tools (use httpOnly cookies for stricter production).

### 6.4 RBAC model

**Backend:** `rbac(...allowedRoles)` on mutating routes. Read routes often auth-only (any logged-in user).

**Frontend:** `utils/permissions.js` mirrors backend rules in `ROLE_PERMISSIONS` map.

**Source of truth:** Backend. Frontend hides buttons/routes; backend enforces on API.

#### Permission matrix (summary)

| Action | Fleet Manager | Driver | Safety Officer | Financial Analyst |
|--------|:-------------:|:------:|:--------------:|:-----------------:|
| Manage vehicles | ✓ | — | — | — |
| Manage drivers | ✓ | — | — | — |
| Edit driver status/score | — | — | ✓ | — |
| Create/edit/dispatch trips | view | ✓ | view | view |
| Manage maintenance | ✓ | — | — | — |
| Fuel/expense write | ✓ | — | — | ✓ |
| Reports export | ✓ | — | — | ✓ |
| Settings | ✓ | — | — | — |
| Audit log | ✓ | — | ✓ | — |

Full map: `frontend/src/utils/permissions.js`  
Settings UI table: `frontend/src/utils/rbacTable.js`

---

## 7. Domain logic — how, what, why

### 7.1 Vehicles

**What:** CRUD for fleet units with status, capacity, odometer, region, documents.

**Key rules:**

| Rule | How | Why |
|------|-----|-----|
| Unique registration | Prisma `@unique` + P2002 → 409 | Legal/regulatory identity |
| Available for trips | `status === AVAILABLE` in `getAvailableVehicles` | Retired/In Shop/On Trip excluded from dispatch pool |
| Cost summary | Aggregate fuel + maintenance + expenses | Financial visibility per vehicle |
| Documents | Multer → `uploads/vehicles/` | Compliance (insurance, permits) |

**Files:** `modules/vehicles/vehicles.service.js`, `vehicles.documents.service.js`

### 7.2 Drivers

**What:** CRUD, license tracking, safety score, compliance filters.

**Key rules:**

| Rule | How | Why |
|------|-----|-----|
| Unique license number | DB unique constraint | One record per license |
| Available for trips | `AVAILABLE` + license not expired | Safety/compliance |
| Suspended excluded | Must not be `SUSPENDED` (not in AVAILABLE pool) | Block unsafe assignments |
| Safety score edit | `PATCH /drivers/:id/status` (Safety Officer) | Separation of duties from FM |
| Compliance filters | `compliance` query param on list | Expiring/expired/suspended/low score views |

**Files:** `modules/drivers/drivers.service.js`

### 7.3 Trips (core workflow)

**State machine:**

```
DRAFT ──dispatch──► DISPATCHED ──complete──► COMPLETED
  │                    │
  └──── cancel ────────┴──── cancel ───────► CANCELLED
```

**Create trip (DRAFT)**

| Step | What | Why |
|------|------|-----|
| Validate vehicle | Must exist + `AVAILABLE` | Can't assign busy/retired vehicle |
| Validate driver | Must exist + `AVAILABLE` + valid license | Compliance |
| Validate cargo | `cargoWeight ≤ vehicle.maxLoadCapacity` | Load safety (server + client) |
| Geocode | Nominatim + cache + city fallback | Map pins on detail view |
| Persist | Explicit fields only (no null geocode spread) | Prisma/client compatibility |
| Audit | `logAudit(CREATE)` | Activity trail |

**Edit trip**

- **Only DRAFT** status.
- **Driver role only** on `PATCH /api/trips/:id`.
- Re-validates vehicle/driver/cargo if changed.

**Why draft-only edit:** Dispatched trips have committed resources; changes would break fleet state.

**Dispatch (transaction)**

1. Re-check vehicle + driver availability inside `$transaction`.
2. Set vehicle + driver → `ON_TRIP`.
3. Trip → `DISPATCHED`, set `dispatchedAt`.
4. Notify fleet managers.
5. Audit `DISPATCH`.

**Why transaction:** Prevents double-booking if two dispatches race.

**Complete (transaction)**

1. Validate trip is `DISPATCHED`.
2. Validate `finalOdometer ≥ vehicle.odometer`.
3. Compute `actualDistance`.
4. Set vehicle + driver → `AVAILABLE`; update odometer.
5. Optionally create `FuelLog` if `fuelConsumed > 0`.
6. Check recurring maintenance (`notifyMaintenanceDueIfNeeded`).
7. Audit `COMPLETE`.

**Cancel**

- Allowed from `DRAFT` or `DISPATCHED`.
- If dispatched: restore vehicle + driver to `AVAILABLE`.
- Audit `CANCEL`.

**Cost estimate:** `GET /api/trips/estimate-cost` — uses vehicle fuel history, falls back to fleet average.

**Files:** `modules/trips/trips.service.js`, `utils/geocode.js`

### 7.4 Maintenance

**What:** Service records linked to vehicles.

| Event | Vehicle status change | Why |
|-------|----------------------|-----|
| Create ACTIVE log | → `IN_SHOP` | Vehicle unavailable for trips |
| Close log | → `AVAILABLE` (unless RETIRED) | Return to dispatch pool |
| Delete ACTIVE log | → `AVAILABLE` | Undo mistaken entry |
| Trip complete | Check odometer vs `maintenanceIntervalKm` | Proactive service alerts |

**Files:** `modules/maintenance/maintenance.service.js`, `utils/maintenanceSchedule.js`

### 7.5 Fuel & expenses

**Fuel logs:** liters, cost, optional `tripId` link (auto-created on trip complete).

**Expenses:** TOLL, MAINTENANCE, OTHER — tied to vehicle.

**Write access:** Fleet Manager + Financial Analyst (backend `rbac`).

**Why separate modules:** Different validation shapes; combined in UI under Fuel & Expenses.

### 7.6 Dashboard

**Endpoints:**

| Route | Data |
|-------|------|
| `GET /dashboard/kpis` | Counts, fleet utilization %, fleet status breakdown |
| `GET /dashboard/analytics` | Sparklines (7d), trips trend (30d), compliance breakdown |
| `GET /dashboard/leaderboard` | Top drivers by safety score + completed trips |
| `GET /dashboard/compliance` | Driver license compliance stats |

**Why split KPIs vs analytics:** KPIs are point-in-time; analytics are time-series for charts.

### 7.7 Reports

Four report types with shared date-range filter:

- Fuel efficiency (km/L per vehicle)
- Fleet utilization over time
- Operational cost breakdown (fuel + maintenance + expenses)
- Vehicle ROI

Export: CSV and PDF via `utils/csvBuilder.js`, `utils/pdfBuilder.js`.

**Access:** Fleet Manager + Financial Analyst (`router.use(rbac(...))` on entire reports router).

### 7.8 Notifications

**In-app only** (no email sent despite `EMAIL_MODE` in env — nodemailer is a future hook).

**Triggers:**

| Event | Target |
|-------|--------|
| Trip dispatch/complete/cancel | Fleet Manager (role broadcast) |
| Maintenance created | Fleet Manager |
| Maintenance due (odometer) | Fleet Manager |
| License expiring/expired | Safety Officer + Fleet Manager (cron daily 8 AM) |

**Dedup:** License alerts use `NotificationLog` + 24h window to avoid spam.

**Files:** `utils/notifications.js`, `modules/notifications/notifications.service.js`

### 7.9 Audit log

**What:** Append-only record of significant actions.

**Logged actions:** CREATE, UPDATE, DELETE, DISPATCH, COMPLETE, CANCEL (trips, vehicles, drivers, maintenance).

**Why Json `details`:** Flexible payload without schema migration per action type.

**Access:** Fleet Manager + Safety Officer.

**File:** `utils/audit.js` — fire-and-forget; failures logged to console, don't block main flow.

### 7.10 Settings

Singleton `OrgSettings` row (`id = "default"`): depot name, currency, distance unit.

**Fleet Manager only** for PATCH.

---

## 8. Frontend architecture

### 8.1 Routing

File: `frontend/src/App.jsx`

| Path | Page | Guard |
|------|------|-------|
| `/` | Landing | Public |
| `/login`, `/register` | Auth | Redirect if already logged in |
| `/app/*` | App shell | JWT required (`ProtectedRoute`) |
| `/app/activity` | Activity | + section RBAC |
| `/app/settings` | Settings | + section RBAC |

**Why `/app` prefix:** Separates marketing site from authenticated app; clean public routes.

### 8.2 Auth state

**Store:** `store/authStore.js` (Zustand + persist)

```javascript
{ token, user }  // persisted to localStorage
setAuth(token, user)
updateUser(partial)
logout()
```

**API client:** `api/client.js`

- Request interceptor: attach `Authorization: Bearer`
- Response interceptor: 401 → logout + redirect to login

**Role fallback:** If cached `user` lacks role, decode JWT payload in `permissions.js`.

### 8.3 Feature modules

Each feature under `frontend/src/features/<name>/`:

| Feature | Page | Key UI |
|---------|------|--------|
| **dashboard** | KPI cards, charts, leaderboard, compliance widget |
| **vehicles** | Table, filters, CRUD modals, documents, cost summary |
| **drivers** | Table, compliance chips, safety score modal |
| **trips** | Kanban + list, new/edit trip, complete modal, map |
| **maintenance** | Table + calendar, create/edit/close/delete |
| **fuel-expenses** | Tabs, cost summary widget, entry modals |
| **reports** | Four chart sections, date range, export |
| **activity** | Audit feed with filters |
| **settings** | Org prefs + RBAC reference table |
| **profile** | Avatar, details, password |

### 8.4 Shared patterns

**List pages:** `hooks/useTableControls.js`

- Debounced search (350ms)
- Sort toggle
- `loading` vs `refetching` states
- Strips empty filter params before API call

**Permissions in UI:**

```javascript
const canCreate = useCan('trips', 'create');
const viewOnly = useIsViewOnly('trips');
```

**Toasts:** `react-hot-toast` on every mutation success/failure via hooks.

**Loading:** Buttons use `loading` prop; tables show skeletons.

### 8.5 Dark mode

- **Store:** `store/themeStore.js` → `'light' | 'dark'`, persisted
- **DOM:** `ThemeSync.jsx` toggles `dark` class on `<html>`
- **CSS:** Tailwind v4 `@custom-variant dark`
- **Charts:** `hooks/useChartTheme.js` reads semantic colors from `utils/theme.js`

### 8.6 API layer

One file per backend resource in `frontend/src/api/`:

```javascript
export const getTrips = (params) =>
  api.get('/trips', { params }).then((r) => r.data.data);
```

**Why `.data.data`:** Backend wraps payloads in `{ success, data }`.

**Dev proxy:** Vite forwards `/api` and `/uploads` to `localhost:3000` — no CORS setup needed locally.

**Production:** Set `VITE_API_URL=https://api.example.com/api` at build time, or serve SPA behind Nginx with `/api` proxy.

---

## 9. Cross-cutting systems

### 9.1 Geocoding

**File:** `backend/src/utils/geocode.js`

**Flow:**

1. Normalize address → check `GeocodeCache` table.
2. Fallback to static Indian city coordinates (`INDIA_CITY_COORDS`).
3. Call OpenStreetMap Nominatim (rate-limited 1.1s between requests).
4. Cache successful results.

**Why server-side:** Single source of truth; avoids CORS; cache reduces API calls.

**Failure mode:** Coords stay `null`; trip still saves; map shows text fallback.

### 9.2 File uploads

| Type | Path | Limit |
|------|------|-------|
| Vehicle documents | `uploads/vehicles/` | 5 MB |
| User avatars | `uploads/avatars/` | 2 MB, JPG/PNG only |

Served statically at `/uploads/*` from Express.

**Production note:** Local disk is ephemeral on PaaS — use persistent volume or S3 for production.

### 9.3 Pagination & sorting

- `utils/pagination.js` — `page`, `limit`, `skip`, meta `{ total, page, pages }`
- `utils/sorting.js` — whitelist `sortBy` fields per module

**Why whitelist:** Prevents SQL injection via orderBy field names.

### 9.4 Cron

**File:** `server.js`

```javascript
cron.schedule('0 8 * * *', checkLicenseExpiry);
```

Daily license scan — creates notifications for expiring/expired drivers.

Manual trigger: `POST /api/notifications/check-license-expiry`.

---

## 10. Request lifecycle examples

### 10.1 Driver creates a trip

```
1. User fills NewTripModal → client validates cargo vs capacity
2. POST /api/trips { source, destination, vehicleId, driverId, cargoWeight, plannedDistance }
3. authMiddleware → rbac(DRIVER) → validate(createTripSchema)
4. trips.service.createTrip:
   - validate vehicle AVAILABLE, driver AVAILABLE + license
   - geocodeTripLocations (async, non-blocking on failure)
   - prisma.trip.create (DRAFT)
   - logAudit CREATE
5. 201 { success, data: trip }
6. Frontend toast + refetch Kanban
```

### 10.2 Fleet Manager views dashboard

```
1. GET /api/dashboard/kpis + /analytics + /leaderboard (parallel)
2. authMiddleware only (no rbac — all roles can view dashboard)
3. dashboard.service aggregates Prisma counts + time-series
4. DashboardPage renders StatCards + Recharts from analytics
```

### 10.3 Safety Officer updates safety score

```
1. PATCH /api/drivers/:id/status { status, safetyScore }
2. authMiddleware → rbac(SAFETY_OFFICER)
3. drivers.service.updateDriverStatus
4. Frontend refetches driver table; compliance widgets update
```

---

## 11. Configuration & environment

### Backend (`backend/.env`)

| Variable | Required | Purpose |
|----------|----------|---------|
| `DATABASE_URL` | Yes | PostgreSQL connection |
| `JWT_SECRET` | Yes | Token signing (use strong secret in prod) |
| `JWT_EXPIRES_IN` | No | Default `8h` |
| `PORT` | No | Default `3000` |
| `CORS_ORIGIN` | Prod | Comma-separated frontend URLs |
| `NODE_ENV` | No | `development` enables localhost CORS wildcard |
| `EMAIL_MODE` | No | `console` (placeholder for SMTP) |

### Frontend (`frontend/.env`)

| Variable | Required | Purpose |
|----------|----------|---------|
| `VITE_API_URL` | No in dev | API base; defaults to `/api` (Vite proxy) |

---

## 12. Key file index

### Backend

| Path | Purpose |
|------|---------|
| `src/server.js` | Boot, cron, shutdown |
| `src/app.js` | Express app, routes |
| `src/config/db.js` | Prisma + pg adapter |
| `src/config/env.js` | Environment loader |
| `src/middlewares/auth.js` | JWT auth |
| `src/middlewares/rbac.js` | Role guard |
| `src/middlewares/validate.js` | Zod validation |
| `src/middlewares/errorHandler.js` | Global errors |
| `src/utils/constants.js` | Domain enums (mirror of Prisma) |
| `src/utils/geocode.js` | Trip geocoding |
| `src/utils/audit.js` | Audit log helper |
| `src/utils/notifications.js` | In-app notification helpers |
| `prisma/schema.prisma` | Data model |
| `prisma.config.ts` | Prisma 7 config |
| `prisma/seed.js` | Demo data |

### Frontend

| Path | Purpose |
|------|---------|
| `src/App.jsx` | Router |
| `src/main.jsx` | Entry + ThemeSync |
| `src/api/client.js` | Axios instance |
| `src/store/authStore.js` | Auth persistence |
| `src/store/themeStore.js` | Theme persistence |
| `src/utils/permissions.js` | RBAC map + hooks |
| `src/utils/constants.js` | Routes, labels, nav items |
| `src/utils/theme.js` | Tailwind semantic tokens |
| `src/components/layout/ProtectedRoute.jsx` | Auth gate |
| `src/components/layout/SectionRoute.jsx` | Section RBAC gate |
| `src/components/layout/Sidebar.jsx` | RBAC-filtered nav |

---

## 13. Global HTTP pipeline

Every API request (except `GET /health` and public auth routes) follows this path:

```
HTTP Request
  → CORS (app.js)
  → express.json()
  → Route module router
      → authMiddleware (most routes)
      → rbac(...) (mutating / restricted routes)
      → validate(Zod schema) (where defined)
      → asyncHandler(controller.fn)
          → controller: parsePagination / read req
          → service: business logic + prisma
          → sendSuccess(res, data) OR throw ApiError
  → errorHandler (ApiError / Prisma codes → JSON)
```

**Legend used in Section 14:**

| Symbol | Meaning |
|--------|---------|
| 🔓 | Public — no auth |
| 🔐 | Auth only — any logged-in role |
| 🛡️ | Auth + RBAC — specific roles listed |
| 📋 | Zod validation on body or query |
| 💾 | Prisma DB write |
| 📝 | Audit log written |
| 🔔 | Notification created |
| 🌍 | Geocoding (Nominatim / cache) |

---

## 14. Complete backend API flows (every route)

### 14.0 App-level routes (`src/app.js`)

| Method | Path | Flow | Why |
|--------|------|------|-----|
| GET | `/health` | Direct handler → `{ success, message }` | Load balancer / uptime probe |
| GET | `/uploads/*` | `express.static` → file from disk | Serve avatars & vehicle documents |
| * | `/api/*` | Mounted routers (below) | REST API namespace |

---

### 14.1 Auth module (`/api/auth`)

**Files:** `auth.routes.js` → `auth.controller.js` → `auth.service.js`

#### POST `/register` 🔓 📋

```
Route:     validate(registerSchema)
Controller: register → authService.registerUser(body)
Service:
  1. prisma.user.findUnique(email) → 409 if exists
  2. bcrypt.hash(password, 10)
  3. prisma.user.create({ name, email, passwordHash, role, contactNumber })
  4. jwt.sign({ userId, role })
  5. return { token, user }
Response:  201 { token, user }
Why:       Self-service signup; immediate JWT so user lands in app
```

#### POST `/login` 🔓 📋

```
Route:     validate(loginSchema)
Controller: login → authService.loginUser(body)
Service:
  1. Find user by email → 401 if missing/wrong password
  2. bcrypt.compare(password, passwordHash)
  3. If body.role ≠ user.role → 403 role mismatch
  4. jwt.sign → { token, user }
Response:  200 { token, user }
Why:       Role selector prevents wrong-dashboard confusion in demo
```

#### GET `/me` 🔐

```
Route:     authMiddleware
Controller: getMe → getCurrentUser(req.user.id)
Service:   prisma.user.findUnique → 404 if gone
Response:  200 user profile (no passwordHash)
Why:       Refresh profile after page load / token restore
```

#### PATCH `/me` 🔐 📋

```
Route:     authMiddleware → validate(updateProfileSchema)
Controller: updateMe → updateProfile(userId, { name, contactNumber })
Service:   prisma.user.update (partial fields)
Response:  200 updated user
Why:       Self-service profile edit on Profile page
```

#### POST `/me/avatar` 🔐

```
Route:     authMiddleware → multer(avatarUpload.single('avatar'))
Controller: uploadAvatar → updateAvatar(userId, file)
Service:   Save to uploads/avatars/ → set avatarUrl on User
Response:  200 user with new avatarUrl
Why:       Profile photo; URL served via /uploads
```

#### PATCH `/me/password` 🔐 📋

```
Route:     authMiddleware → validate(changePasswordSchema)
Controller: updatePassword → changePassword(userId, body)
Service:
  1. bcrypt.compare(currentPassword) → 401 if wrong
  2. bcrypt.hash(newPassword) → update passwordHash
Response:  200 message only
Why:       Security — verify current password before change
```

---

### 14.2 Vehicles module (`/api/vehicles`)

**Files:** `vehicles.routes.js` → `vehicles.controller.js` → `vehicles.service.js` + `vehicles.documents.service.js`

All routes: **router.use(authMiddleware)** first.

#### GET `/available` 🔐

```
Controller: getAvailableVehicles
Service:   prisma.vehicle.findMany({ status: AVAILABLE })
Why:       Trip form dropdown — only dispatchable vehicles
```

#### GET `/` 🔐 📋

```
Controller: getVehicles → parsePagination + getVehicles(query, pagination)
Service:
  1. buildVehicleFilters(status, type, region, search on registrationNumber)
  2. findMany + count with parseOrderBy(sortBy whitelist)
Response:  { vehicles, meta: { total, page, pages } }
Why:       Vehicle registry table with filters/sort/pagination
```

#### GET `/:id/cost-summary` 🔐 🛡️ FM, FA

```
Controller: getVehicleCostSummary(id)
Service:
  1. getVehicleById (404 guard)
  2. Parallel aggregate: fuelLog.cost, maintenanceLog.cost, expense.amount
  3. Sum → totalOperationalCost
Why:       Per-vehicle financial snapshot for FM/FA
```

#### GET `/:id/documents` 🔐

```
Controller: getVehicleDocuments → documentsService
Service:   findMany VehicleDocument for vehicleId
Why:       Compliance tab in vehicle detail modal
```

#### POST `/:id/documents` 🔐 🛡️ FM + multer

```
Controller: uploadVehicleDocument
Service:
  1. Verify vehicle exists
  2. multer saves file → uploads/vehicles/
  3. prisma.vehicleDocument.create({ name, type, fileUrl, expiryDate })
Why:       Insurance/registration/permit storage
```

#### DELETE `/:id/documents/:docId` 🔐 🛡️ FM

```
Service:   findFirst doc by id+vehicleId → delete
Why:       Remove obsolete documents
```

#### GET `/:id` 🔐

```
Service:   getVehicleById → findUnique or 404
Why:       Single vehicle detail
```

#### POST `/` 🔐 🛡️ FM 📋

```
Service:
  1. prisma.vehicle.create 💾
  2. logAudit CREATE 📝
  3. P2002 → 409 duplicate registration
Why:       Fleet Manager registers new vehicle
```

#### PATCH `/:id` 🔐 🛡️ FM 📋

```
Service:   getVehicleById → update → logAudit UPDATE 📝
Why:       Edit vehicle attributes (not status via trip/maintenance)
```

#### DELETE `/:id` 🔐 🛡️ FM

```
Service:   getVehicleById → delete → logAudit DELETE 📝
           P2003 → 409 if trips/logs reference vehicle
Why:       Remove vehicle from fleet
```

---

### 14.3 Drivers module (`/api/drivers`)

**Files:** `drivers.routes.js` → `drivers.controller.js` → `drivers.service.js`

#### GET `/available` 🔐

```
Service:   findMany { status: AVAILABLE, licenseExpiryDate > now }
           attach isLicenseExpired flag
Why:       Trip assignment dropdown — compliant drivers only
```

#### GET `/` 🔐 📋

```
Service:
  1. buildDriverFilters(status, search, compliance chip)
     - expired / expiring_soon / valid / suspended / low_safety_score
  2. findMany + count + sort whitelist
  3. Map attachLicenseFlag on each row
Why:       Driver table + compliance filter chips on UI
```

#### GET `/:id` 🔐

```
Service:   findUnique + attachLicenseFlag
Why:       Single driver lookup
```

#### POST `/` 🔐 🛡️ FM 📋

```
Service:   $transaction: create Driver 💾 + logAudit CREATE 📝
           P2002 → 409 duplicate license
Why:       Fleet Manager onboard new driver
```

#### PATCH `/:id` 🔐 🛡️ FM 📋

```
Service:   update driver fields + logAudit UPDATE 📝
Why:       FM edits license info, contact, etc.
```

#### PATCH `/:id/status` 🔐 🛡️ Safety Officer 📋

```
Service:   update { status, safetyScore? } on Driver
Why:       SO manages suspension and safety score without full FM edit access
```

#### DELETE `/:id` 🔐 🛡️ FM

```
Service:   delete + logAudit DELETE 📝; P2003 if referenced
Why:       Remove driver record
```

---

### 14.4 Trips module (`/api/trips`) — core workflow

**Files:** `trips.routes.js` → `trips.controller.js` → `trips.service.js`

```mermaid
stateDiagram-v2
  [*] --> DRAFT: POST /trips
  DRAFT --> DISPATCHED: POST /:id/dispatch
  DRAFT --> CANCELLED: POST /:id/cancel
  DISPATCHED --> COMPLETED: POST /:id/complete
  DISPATCHED --> CANCELLED: POST /:id/cancel
  DRAFT --> DRAFT: PATCH /:id (Driver only)
```

#### GET `/` 🔐 📋

```
Service: buildTripFilters(status, vehicleId, driverId, dates, search)
         findMany + include vehicle, driver, createdBy + pagination
Why:     Kanban board + trip list
```

#### GET `/estimate-cost` 🔐 📋

```
Service:
  1. Load vehicle fuel logs with trip actualDistance
  2. Compute avg km/L and avg ₹/L (vehicle history, else fleet)
  3. estimatedCost = (distance / efficiency) × costPerLiter
Why:     Live cost box in NewTripModal (debounced on frontend)
```

#### GET `/:id` 🔐

```
Service: findUnique + full vehicle/driver + ensureTripCoordinates
         (backfill geocode if lat/lng missing) 🌍
Why:     Trip detail modal + map pins
```

#### POST `/` 🔐 🛡️ Driver, FM 📋

```
Service:
  1. Load vehicle + driver
  2. validateVehicleForTrip (must AVAILABLE)
  3. validateDriverForTrip (AVAILABLE + license valid)
  4. validateCargoWeight ≤ maxLoadCapacity
  5. geocodeTripLocations(source, dest) 🌍
  6. prisma.trip.create DRAFT 💾 (buildTripWriteData — no null geocode spread)
  7. logAudit CREATE 📝
Why:     Create draft trip; resources NOT yet ON_TRIP until dispatch
```

#### PATCH `/:id` 🔐 🛡️ Driver only 📋

```
Service:
  1. Trip must exist + status === DRAFT else 422
  2. Re-validate vehicle/driver/cargo if changed
  3. Re-geocode if source/destination changed 🌍
  4. prisma.trip.update + logAudit UPDATE 📝
Why:     Edit trip before commitment; FM cannot edit (view only on trips)
```

#### POST `/:id/dispatch` 🔐 🛡️ Driver, FM

```
Service: $transaction:
  1. Trip must be DRAFT
  2. Re-validate vehicle + driver inside tx (race-safe)
  3. vehicle → ON_TRIP, driver → ON_TRIP 💾
  4. trip → DISPATCHED, dispatchedAt 💾
  5. notifyFleetManagers TRIP_STATUS 🔔
  6. logAudit DISPATCH 📝
Why:     Atomic lock of vehicle+driver; prevents double booking
```

#### POST `/:id/complete` 🔐 🛡️ Driver, FM 📋

```
Body: { finalOdometer, fuelConsumed }
Service: $transaction:
  1. Trip must be DISPATCHED
  2. finalOdometer ≥ vehicle.odometer else 422
  3. actualDistance = finalOdometer - previousOdometer
  4. vehicle → AVAILABLE, odometer updated 💾
  5. driver → AVAILABLE 💾
  6. trip → COMPLETED, completedAt, actualDistance, fuelConsumed 💾
  7. If fuelConsumed > 0 → create FuelLog linked to trip 💾
  8. notifyMaintenanceDueIfNeeded (odometer vs interval) 🔔
  9. notifyFleetManagers 🔔 + logAudit COMPLETE 📝
Why:     Close loop; update fleet state; feed fuel history + maintenance alerts
```

#### POST `/:id/cancel` 🔐 🛡️ Driver, FM

```
Service: $transaction:
  1. Status must be DRAFT or DISPATCHED
  2. If DISPATCHED → restore vehicle + driver to AVAILABLE 💾
  3. trip → CANCELLED, cancelledAt 💾
  4. notifyFleetManagers 🔔 + logAudit CANCEL 📝
Why:     Release resources if trip aborted
```

---

### 14.5 Maintenance module (`/api/maintenance`)

**Files:** `maintenance.routes.js` → `maintenance.controller.js` → `maintenance.service.js`

All writes: **🛡️ Fleet Manager only**

#### GET `/` 🔐 📋

```
Service: filter by vehicleId, status → findMany + vehicle include + pagination
Why:     Maintenance table + calendar events
```

#### GET `/:id` 🔐

```
Service: findUnique + vehicle include
Why:     Detail modal
```

#### POST `/` 🔐 🛡️ FM 📋

```
Service: $transaction:
  1. Vehicle exists; reject ON_TRIP or RETIRED
  2. vehicle → IN_SHOP 💾
  3. maintenanceLog.create ACTIVE 💾
  4. notifyFleetManagers MAINTENANCE 🔔
  5. logAudit CREATE 📝
Why:     Vehicle unavailable for trips while in shop
```

#### PATCH `/:id` 🔐 🛡️ FM 📋

```
Service: $transaction:
  1. Log must be ACTIVE (not CLOSED)
  2. Update fields (type, cost, description, dates)
  3. logAudit UPDATE 📝
Why:     Correct active service record
```

#### PATCH `/:id/close` 🔐 🛡️ FM

```
Service: $transaction:
  1. Log must be ACTIVE
  2. If vehicle not RETIRED → vehicle AVAILABLE + lastServiceOdometer = odometer 💾
  3. log → CLOSED, endDate 💾
  4. logAudit CLOSE 📝
Why:     Return vehicle to dispatch pool; reset maintenance baseline
```

#### DELETE `/:id` 🔐 🛡️ FM

```
Service: $transaction:
  1. If ACTIVE log → restore vehicle AVAILABLE (unless RETIRED) 💾
  2. Delete log 💾
  3. logAudit DELETE 📝
Why:     Undo mistaken entry
```

---

### 14.6 Fuel module (`/api/fuel`)

**Files:** `fuel.routes.js` → `fuel.controller.js` → `fuel.service.js`

**Router:** `authMiddleware` on all routes. Writes: **🛡️ Financial Analyst, Fleet Manager**.

#### GET `/` 🔐 📋

```
Controller: parsePagination + getFuelLogs(query, pagination)
Service:   Filter vehicleId, tripId → findMany orderBy date desc
           Include vehicle (name, registration) + trip (source, destination)
Response:  { logs, meta }
Why:       Fuel table on Fuel & Expenses page
```

#### GET `/:id` 🔐

```
Service: findUnique + include vehicle, trip → 404 if missing
Why:     Row detail / edit form prefill
```

#### POST `/` 🔐 🛡️ FA, FM 📋

```
Service:
  1. Verify vehicle exists → 404
  2. If tripId provided → verify trip exists → 404
  3. fuelLog.create { vehicleId, tripId?, liters, cost, date, notes? } 💾
Why:     Manual fuel entry (complements auto-log on trip complete)
```

#### PATCH `/:id` 🔐 🛡️ FA, FM 📋

```
Service: getFuelLogById → update fields
Why:     Correct liters/cost/date on existing log
```

#### DELETE `/:id` 🔐 🛡️ FA, FM

```
Service: getFuelLogById → delete
Why:     Remove erroneous fuel record
```

---

### 14.7 Expenses module (`/api/expenses`)

**Files:** `expenses.routes.js` → `expenses.controller.js` → `expenses.service.js`

**Router:** Same auth/RBAC pattern as fuel. Expense types: `TOLL`, `MAINTENANCE`, `OTHER`.

#### GET `/` 🔐 📋

```
Controller: parsePagination + getExpenses(query, pagination)
Service:   Filter vehicleId, type → findMany orderBy date desc + vehicle include
Response:  { expenses, meta }
Why:       Expenses tab on Fuel & Expenses page
```

#### GET `/:id` 🔐

```
Service: findUnique + vehicle include → 404 if missing
Why:     Edit form prefill
```

#### POST `/` 🔐 🛡️ FA, FM 📋

```
Service: Verify vehicle → expense.create { vehicleId, type, amount, date, description? } 💾
Why:     Track tolls, misc costs for operational-cost reports
```

#### PATCH `/:id` 🔐 🛡️ FA, FM 📋

```
Service: getExpenseById → update
Why:     Correct amount/type/date
```

#### DELETE `/:id` 🔐 🛡️ FA, FM

```
Service: getExpenseById → delete
Why:     Remove erroneous expense
```

---

### 14.8 Dashboard module (`/api/dashboard`)

**Files:** `dashboard.routes.js` → `dashboard.controller.js` → `dashboard.service.js`

All routes: **🔐 auth only** (all roles can view dashboard).

#### GET `/kpis` 🔐 📋

```
Query filters: vehicle type, status, region (via buildVehicleFilters)
Service: Parallel counts:
  - vehicles by status (available, on trip, in shop, retired)
  - trips DRAFT / DISPATCHED
  - drivers ON_TRIP
  - fleetUtilization = onTrip / nonRetired × 100
  - fleetStatus object for pie chart
Why:   KPI stat cards on DashboardPage
```

#### GET `/analytics` 🔐 📋

```
Service:
  - sparklines (7d): dispatches, draft creates, maintenance starts (proxy metrics)
  - tripsTrend (30d): created vs completed per day
  - compliance: driver license breakdown for ComplianceChart
Why:   Charts + sparklines under KPI row
```

#### GET `/leaderboard` 🔐

```
Service:
  - All drivers with safetyScore
  - groupBy completed trips per driver
  - score = safetyScore + completedTrips × 2
  - top 5 sorted
Why:   Driver leaderboard widget
```

#### GET `/compliance` 🔐

```
Service: Count drivers: valid, expiringSoon (30d), expired, suspended
Why:   ComplianceDashboardWidget (FM + SO only on frontend)
```

---

### 14.9 Reports module (`/api/reports`)

**Files:** `reports.routes.js` → `reports.controller.js` → `reports.service.js`

**Router-level:** `authMiddleware` + `rbac(FM, FA)` on ALL routes.

| Route | Service function | Logic summary |
|-------|------------------|---------------|
| GET `/fuel-efficiency` | `getFuelEfficiencyReport` | Per vehicle: trip distance / fuel liters in date range → km/L ranking |
| GET `/utilization` | `getUtilizationReport` | Summary + daily trend of % fleet on active trips in range |
| GET `/operational-cost` | `getOperationalCostReport` | Per vehicle: fuel + maintenance + expenses in range |
| GET `/roi` | `getRoiReport` | (revenue - costs) / acquisitionCost × 100 per vehicle |
| GET `/export/csv?type=` | `exportCsv` | Fetch report by type → `csvBuilder` → file download |
| GET `/export/pdf?type=` | `exportPdf` | Fetch report → `pdfBuilder` (PDFKit) → file download |

**Why date range on all reports:** Single filter drives every chart on ReportsPage.

---

### 14.10 Notifications module (`/api/notifications`)

**Files:** `notifications.routes.js` → `notifications.controller.js` → `notifications.service.js`

All routes: **🔐 auth** (except role check on manual trigger).

| Route | Flow | Why |
|-------|------|-----|
| GET `/` | `userNotificationFilter(userId, role)` → paginated notifications | Bell dropdown list |
| GET `/unread-count` | Count where isRead=false for user/role | Badge number |
| PATCH `/:id/read` | Mark one read (must belong to user/role) | Dismiss single |
| PATCH `/read-all` | updateMany isRead=true | Mark all read |
| GET `/compliance-alerts` | Drivers with license ≤ 30 days | Compliance widget data |
| POST `/check-license-expiry` 🛡️ SO, FM | Run `checkLicenseExpiry()` manually | Same as cron, on demand |

**`checkLicenseExpiry` logic (also cron 8 AM daily):**

```
For each driver with license ≤ 30 days out:
  1. Skip if notification for same driver in last 24h
  2. notifySafetyAndFleet (roleTarget rows) 🔔
  3. notificationLog.create per driver 📝
Why: Alert SO + FM without spamming duplicates
```

**Role-targeted notifications:** Rows with `roleTarget=FLEET_MANAGER` visible to all FMs; `userId` for direct messages.

---

### 14.11 Settings module (`/api/settings`)

**Files:** `settings.routes.js` → `settings.controller.js` → `settings.service.js`

**Router-level:** `rbac(FLEET_MANAGER)` on ALL routes.

| Route | Flow | Why |
|-------|------|-----|
| GET `/` | `getOrCreateSettings()` — singleton `OrgSettings` id=`default` | Load depot name, currency, units |
| PATCH `/` | validate → update OrgSettings | Persist org preferences |

---

### 14.12 Audit logs module (`/api/audit-logs`)

**Files:** `audit-logs.routes.js` → `audit-logs.controller.js` → `audit-logs.service.js`

**Router-level:** `rbac(FM, Safety Officer)`

#### GET `/` 🔐 🛡️ FM, SO 📋

```
Service: Filter entityType, userId, search → findMany AuditLog + user include
Why:    Activity page — who did what, when
```

**Writers (not HTTP):** `logAudit()` called from trip/vehicle/driver/maintenance services on CREATE/UPDATE/DELETE/DISPATCH/COMPLETE/CANCEL/CLOSE.

---

### 14.13 Background jobs (`src/server.js`)

| Schedule | Function | Flow |
|----------|----------|------|
| `0 8 * * *` (daily 8 AM) | `checkLicenseExpiry()` | Same as POST `/notifications/check-license-expiry` |

**Why in server process:** Simple demo setup; production would use external scheduler if horizontally scaled.

---

## 15. Complete frontend page flows

### 15.1 Routing & guards

```
Browser URL
  → React Router (App.jsx)
      → PublicRoute (login/register) — redirect if token exists
      → ProtectedRoute — redirect /login if no token
      → AppLayout (Sidebar + Topbar + Outlet)
          → SectionRoute (activity, settings) — redirect /app if no section access
          → Feature Page
              → useXxx hook → api/*.js → Axios → Backend
              → useCan / useIsViewOnly — hide buttons, show ViewOnlyBadge
```

### 15.2 Landing & auth

| Page | Route | Flow | Why |
|------|-------|------|-----|
| **LandingPage** | `/` | Static marketing sections → links to login/register | Public product page |
| **LoginPage** | `/login` | Form + RoleSelector → `api/auth.login` → `authStore.setAuth` → `/app` | JWT + user persisted |
| **RegisterPage** | `/register` | Form + role → `api/auth.register` → auto-login → `/app` | Onboarding |
| **ProfilePage** | `/app/profile` | `getMe` on load; forms call updateProfile / uploadAvatar / changePassword | Self-service account |

### 15.3 Dashboard (`/app`)

**Hook:** `useDashboard.js`

```
Mount → parallel:
  GET /dashboard/kpis?filters
  GET /dashboard/analytics?filters
  GET /dashboard/leaderboard
Filter change (type/status/region) → refetch all
```

**UI logic:**

| Component | Data source | Why |
|-----------|-------------|-----|
| StatCards | kpis + analytics.sparklines | Animated KPIs with mini trends |
| FleetStatusChart | kpis.fleetStatus | Pie: available/on trip/in shop/retired |
| FleetUtilizationGauge | kpis.fleetUtilization | Semi-circle gauge |
| TripsTrendChart | analytics.tripsTrend | 30-day area chart |
| ComplianceChart | analytics.compliance | Driver license pie |
| ComplianceDashboardWidget | GET /dashboard/compliance | FM/SO only (`useCanViewComplianceWidget`) |
| DriverLeaderboard | leaderboard | Top 5 drivers |

### 15.4 Vehicles (`/app/vehicles`)

**Hook:** `useVehicles.js` → `useTableControls` → GET `/vehicles`

```
User action          → API                           → UI feedback
─────────────────────────────────────────────────────────────
Filter/search/sort   → GET /vehicles?params          → Table refetch
Add/Edit vehicle     → POST/PATCH /vehicles          → Toast + refetch (FM only)
Delete               → DELETE /vehicles/:id            → ConfirmModal
View detail          → GET documents (+ cost if FM/FA) → VehicleDetailModal
Cost summary btn     → GET /cost-summary             → CostSummaryModal (FM/FA)
Upload document      → POST /documents multipart     → FM only
Log maintenance      → navigate /maintenance?vehicleId → shortcut
```

### 15.5 Drivers (`/app/drivers`)

**Hook:** `useDrivers.js`

```
Compliance chip click → setFilters.compliance + URL ?compliance=
Table sort/search     → GET /drivers?...
Add/Edit (FM)         → POST/PATCH /drivers
Status modal (SO)     → PATCH /drivers/:id/status
Safety score (SO)     → PATCH /drivers/:id/status { safetyScore }
Delete (FM)           → DELETE /drivers/:id
ComplianceAlertsWidget → GET /notifications/compliance-alerts
```

### 15.6 Trips (`/app/trips`) — primary user journey

**Hook:** `useTrips.js`

```
Initial load     → GET /trips?limit=100
Open New Trip    → fetchAvailable → GET /vehicles/available + GET /drivers/available
Type distance    → debounced GET /trips/estimate-cost
Submit create    → POST /trips → toast → Kanban refetch
Edit (DRAFT)     → PATCH /trips/:id (Driver only, useCan edit)
Dispatch         → POST /trips/:id/dispatch (confirm modal)
Complete         → CompleteTripModal { finalOdometer, fuelConsumed } → POST /complete
Cancel           → POST /trips/:id/cancel
Kanban drag      → ALLOWED_MOVES validation → dispatch/complete/cancel API
View detail      → GET /trips/:id → TripMap (lat/lng or text fallback)
```

**Kanban drag rules (client):**

| From | Allowed to |
|------|------------|
| DRAFT | DISPATCHED, CANCELLED |
| DISPATCHED | COMPLETED (opens odometer modal), CANCELLED |
| COMPLETED / CANCELLED | (no drag) |

### 15.7 Maintenance (`/app/maintenance`)

**Hook:** `useMaintenance.js`

```
Load logs + vehicles → GET /maintenance + GET /vehicles
Create/Edit (FM)     → POST / PATCH /maintenance
Close (FM)           → PATCH /maintenance/:id/close
Delete (FM)          → DELETE /maintenance/:id
Calendar view        → MaintenanceCalendar maps logs + due vehicles
?vehicleId= URL      → auto-open create form (from Vehicles page)
```

### 15.8 Fuel & Expenses (`/app/fuel-expenses`)

**Hook:** `useFuelExpenses.js`

```
Parallel load → GET /fuel + GET /expenses + GET /vehicles
Select vehicle (FM/FA) → GET /vehicles/:id/cost-summary → CostSummaryWidget
Add fuel (FA/FM)  → POST /fuel
Add expense (FA/FM) → POST /expenses
Tabs switch fuel vs expenses tables
```

### 15.9 Reports (`/app/reports`)

```
useCanFetchReports → FM or FA only; others see message
Date preset/custom → refetch all four:
  GET /reports/fuel-efficiency?startDate&endDate
  GET /reports/utilization?...
  GET /reports/operational-cost?...
  GET /reports/roi?...
Export buttons → GET /reports/export/csv|pdf?type=&dates → browser download
Charts rendered via ChartFrame + Recharts (explicit heights for v3)
```

### 15.10 Activity (`/app/activity`)

```
SectionRoute → FM or SO only
useActivityLog → GET /audit-logs?filters
ActivityFeed renders user, action, entity, timestamp, details JSON
```

### 15.11 Settings (`/app/settings`)

```
SectionRoute → FM only
Load GET /settings → form
Save PATCH /settings
RBAC reference table from rbacTable.js (read-only mirror of permissions.js)
```

### 15.12 Global UI systems

| System | Files | Flow |
|--------|-------|------|
| **Notifications bell** | `NotificationBell.jsx` | Poll unread-count → list GET /notifications → mark read |
| **Dark mode** | `themeStore` + `ThemeSync` | Toggle → `dark` class on `<html>` → chart/theme tokens update |
| **Toasts** | `react-hot-toast` | Every hook mutation success/error |
| **Sidebar** | `Sidebar.jsx` | Filter NAV_ITEMS by `canAccess(role, section)` |

---

## 16. State & side-effect map

What changes **outside** the primary table when an action runs:

| Action | Trip | Vehicle | Driver | FuelLog | Notification | AuditLog |
|--------|------|---------|--------|---------|--------------|----------|
| Create trip (DRAFT) | CREATE | — | — | — | — | CREATE |
| Dispatch | DISPATCHED | ON_TRIP | ON_TRIP | — | TRIP_STATUS → FM | DISPATCH |
| Complete | COMPLETED | AVAILABLE + odometer | AVAILABLE | maybe CREATE | TRIP + maybe MAINTENANCE | COMPLETE |
| Cancel (dispatched) | CANCELLED | AVAILABLE | AVAILABLE | — | TRIP_STATUS | CANCEL |
| Maintenance create | — | IN_SHOP | — | — | MAINTENANCE | CREATE |
| Maintenance close | — | AVAILABLE | — | — | — | CLOSE |
| Maintenance delete (active) | — | AVAILABLE | — | — | — | DELETE |
| License cron | — | — | — | — | LICENSE_EXPIRY → SO+FM | NotificationLog |

**Vehicle status source of truth:** Always updated in **service layer transactions**, never inferred only on frontend.

---

## Design principles (summary)

1. **Backend is source of truth** for business rules and permissions.
2. **Transactions** for any operation that touches trip + vehicle + driver status together.
3. **Validate at the edge** (Zod on routes) and **again in services** for domain rules.
4. **Fail gracefully** on geocoding, audit logging — core flows still succeed.
5. **Explicit over magic** — no Prisma in controllers; no axios in feature components.
6. **Role separation** — drivers run trips; safety runs compliance; finance runs costs; fleet runs operations.

For setup and deployment, see the root [README.md](../README.md).
