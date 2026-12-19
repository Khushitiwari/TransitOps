# TransitOps

**Smart Transport Operations Platform** — a full-stack fleet management system for vehicles, drivers, trips, maintenance, fuel/expenses, compliance, and analytics. Built for multi-role teams with JWT auth, RBAC, and a modern React dashboard.

---
## 🎥 Demo Video :
https://drive.google.com/file/d/1EV1CGu4hALSJd3NoguZSdonPTa7OyHG_/view?usp=sharing

---
## Features

| Area | Highlights |
|------|------------|
| **Fleet** | Vehicle CRUD, status tracking (Available / On Trip / In Shop / Retired), document uploads, cost summaries |
| **Drivers** | License compliance, safety scores, compliance filters, status management |
| **Trips** | Draft → Dispatch → Complete/Cancel workflow, Kanban board, live cost estimator, map pins with geocoding fallback |
| **Maintenance** | Service records, calendar view, recurring-maintenance due alerts, vehicle status transitions |
| **Fuel & Expenses** | Fuel logs + expense tracking, per-vehicle cost summary widget |
| **Dashboard** | KPIs, sparklines, fleet utilization gauge, trips trend, compliance widget, driver leaderboard |
| **Reports** | Fuel efficiency, utilization, operational cost, ROI — date-range filters, CSV/PDF export |
| **Activity** | Audit log of create/update/dispatch/delete events |
| **Notifications** | In-app bell, compliance alerts, trip status events |
| **Settings** | App preferences + RBAC reference table (Fleet Manager only) |

---

## Tech stack

| Layer | Technologies |
|-------|----------------|
| **Frontend** | React 19, Vite 8, React Router 7, Tailwind CSS 4, Zustand, Axios, Recharts, Leaflet, Framer Motion |
| **Backend** | Node.js, Express 5, Prisma 7, PostgreSQL 15, JWT, Zod, PDFKit |
| **Infrastructure** | Docker Compose (PostgreSQL on port **5434**) |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Frontend (React)          http://localhost:5173              │
│  api/ → hooks → features → components/ui                    │
└──────────────────────────────┬──────────────────────────────┘
                               │ /api proxy (dev)
┌──────────────────────────────▼──────────────────────────────┐
│  Backend (Express)         http://localhost:3000            │
│  routes → controller → service → Prisma                     │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│  PostgreSQL (Docker)       localhost:5434                   │
└─────────────────────────────────────────────────────────────┘
```

**Backend layering:** every module follows `routes → controller → service → prisma`.  
**Frontend layering:** API modules in `src/api/`, business logic in feature hooks, UI in `components/ui/`.

---

## Prerequisites

- **Node.js** 20+
- **npm** 9+
- **Docker** & Docker Compose (for PostgreSQL)

---

## Quick start

### 1. Clone and start the database

```bash
git clone <repo-url>
cd TransitOps
docker compose up -d
```

PostgreSQL runs at `localhost:5434` (user/password/db: `postgres` / `postgres` / `transitops`).

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate deploy    # apply all migrations
npm run prisma:seed          # demo users + sample fleet data
npm run dev                  # API at http://localhost:3000
```

> `npm install` runs `prisma generate` automatically via `postinstall`. If you see Prisma field errors after pulling new schema changes, run `npx prisma generate` manually.

Health check: [http://localhost:3000/health](http://localhost:3000/health)

### 3. Frontend

```bash
cd frontend
cp .env.example .env   # optional — dev proxy works without it
npm install
npm run dev            # UI at http://localhost:5173
```

The Vite dev server proxies `/api` and `/uploads` to the backend, so CORS is handled automatically in development.

---

## Demo accounts

Password for all seeded users: **`Password123!`**

| Role | Email | Typical use |
|------|-------|-------------|
| Fleet Manager | `fleet@transitops.com` | Full fleet ops, maintenance, settings |
| Driver | `driver@transitops.com` | Create/edit draft trips, dispatch, complete |
| Safety Officer | `safety@transitops.com` | Driver compliance, safety scores, activity log |
| Financial Analyst | `analyst@transitops.com` | Fuel/expenses, reports, exports |

**Important:** On login, the selected role must match the account's role or login is rejected.

Register new accounts at `/register` — all four roles are supported.

---

## Roles at a glance

| Section | Fleet Manager | Driver | Safety Officer | Financial Analyst |
|---------|:-------------:|:------:|:--------------:|:-----------------:|
| Dashboard | View | View | View | View |
| Vehicles | Full CRUD | View | View | View + cost summary |
| Drivers | Full CRUD | View | Status / safety score | View |
| Trips | View | Create, edit, dispatch, complete, cancel | View | View |
| Maintenance | Full CRUD | View | View | View |
| Fuel & Expenses | Read + write | View | View | Read + write |
| Reports | View + export | View | View | View + export |
| Activity / Audit | View | — | View | — |
| Settings | View + edit | — | — | — |

Frontend permissions mirror backend `rbac()` guards — see `frontend/src/utils/permissions.js`.

---

## Project structure

```
TransitOps/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Data model
│   │   ├── migrations/        # SQL migrations
│   │   └── seed.js            # Demo data
│   ├── src/
│   │   ├── modules/           # Feature modules (auth, trips, vehicles, …)
│   │   ├── middlewares/         # auth, rbac, validate
│   │   ├── config/            # db, env, upload
│   │   └── utils/             # geocode, audit, notifications
│   └── uploads/               # Vehicle documents & avatars
├── frontend/
│   └── src/
│       ├── api/               # Axios API clients
│       ├── features/          # Page-level modules
│       ├── components/        # Shared UI + layout
│       ├── store/             # Auth & theme (Zustand)
│       └── utils/             # permissions, constants, formatters
├── docker-compose.yml
└── README.md
```

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | See `.env.example` |
| `JWT_SECRET` | JWT signing secret | *(change in production)* |
| `JWT_EXPIRES_IN` | Token lifetime | `8h` |
| `PORT` | API port | `3000` |
| `CORS_ORIGIN` | Allowed frontend origins (comma-separated) | `http://localhost:5173,…` |
| `NODE_ENV` | `development` or `production` | `development` |
| `EMAIL_MODE` | `console` (demo) or `smtp` | `console` |

### Frontend (`frontend/.env`) — optional in dev

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | API base URL (defaults to `/api` via Vite proxy) |

---

## Useful commands

### Backend

```bash
npm run dev              # Start with nodemon
npm start                # Production start
npm run prisma:generate  # Regenerate Prisma client after schema changes
npm run prisma:migrate   # Create/apply migrations (development)
npx prisma migrate deploy  # Apply migrations (CI / fresh setup)
npm run prisma:seed      # Reset & seed demo data
npm run prisma:studio    # Prisma database GUI
```

### Frontend

```bash
npm run dev      # Dev server (port 5173, or next free port)
npm run build    # Production build
npm run preview  # Preview production build
npm run lint     # Oxlint
```

---

## Key business rules

- **Vehicle registration numbers** must be unique.
- Only **Available** vehicles and drivers (valid license, not suspended) appear in the trip dispatch pool.
- **Retired** and **In Shop** vehicles are excluded from assignment.
- **Cargo weight** is validated client- and server-side against vehicle max load capacity.
- **Dispatch / Complete / Cancel** update vehicle + driver status inside a database transaction.
- **Maintenance** create/close/delete transitions vehicle status (delete of an active record restores Available).
- **Trip edits** are allowed only while status is **Draft** (Driver role).

---

## Troubleshooting

### Trip creation fails with Prisma `sourceLat` / unknown field errors

The Prisma client is out of date. From `backend/`:

```bash
npx prisma generate
npx prisma migrate deploy
npm run dev
```

### `500` on `/api/trips` or API won't start

1. Confirm PostgreSQL is running: `docker compose ps`
2. Confirm migrations are applied: `npx prisma migrate deploy`
3. Restart the backend after schema changes.

### `403` on `/api/vehicles/:id/cost-summary`

Expected for roles without cost-summary permission (e.g. Driver). Fleet Manager and Financial Analyst can access this endpoint.

### Frontend on port 5174 instead of 5173

Vite picks the next free port if 5173 is busy. Backend dev CORS accepts any `localhost` port in development.

### Geocoding / map pins

Trip locations are geocoded server-side (Nominatim + static city fallbacks). Failures leave coordinates null — trips still save; maps show a text fallback.

---

## API overview

Base URL: `http://localhost:3000/api`

| Prefix | Description |
|--------|-------------|
| `/auth` | Register, login, profile, password, avatar |
| `/vehicles` | Fleet CRUD, documents, cost summary |
| `/drivers` | Driver CRUD, availability, status |
| `/trips` | Trip lifecycle, cost estimate |
| `/maintenance` | Service records |
| `/fuel`, `/expenses` | Fuel logs and expenses |
| `/dashboard` | KPIs, analytics, leaderboard, compliance |
| `/reports` | Analytics + CSV/PDF export |
| `/notifications` | In-app notifications |
| `/audit-logs` | Activity audit trail |
| `/settings` | App settings (Fleet Manager) |

Detailed route tables: [backend/README.md](./backend/README.md)

---

## Further reading

- **[Architecture & codebase guide](./docs/ARCHITECTURE.md)** — how/what/why for every major system, Prisma setup, RBAC, and business logic
- [Backend setup & API reference](./backend/README.md)
- [Frontend structure & page checklist](./frontend/README.md)

---

## License

ISC
