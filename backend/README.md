# TransitOps Backend API

Node.js + Express + PostgreSQL + **Prisma 7** (with `@prisma/adapter-pg`).

## Setup (Ubuntu / Linux)

```bash
cd backend
cp .env.example .env

# From repo root
docker compose up -d

npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

## Prisma 7 notes

- Database URL is configured in `prisma.config.ts` (not in `schema.prisma`).
- Prisma Client uses the PostgreSQL driver adapter via `src/config/db.js`.
- Run all Prisma CLI commands from this `backend/` directory.

## Environment variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | JWT signing secret |
| `JWT_EXPIRES_IN` | Token expiry (default `8h`) |
| `PORT` | Server port (default `3000`) |
| `CORS_ORIGIN` | Frontend origin (default `http://localhost:5173`) |

## Seed users

Password: `Password123!`

| Role | Email |
|------|-------|
| Fleet Manager | fleet@transitops.com |
| Driver | driver@transitops.com |
| Safety Officer | safety@transitops.com |
| Financial Analyst | analyst@transitops.com |

## API routes

### Auth (public)
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register user with role |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Current user profile |

### Vehicles
| Method | Route | Roles | Description |
|--------|-------|-------|-------------|
| GET | `/api/vehicles` | All | List (filters: status, type, region) |
| GET | `/api/vehicles/available` | All | Available only |
| GET | `/api/vehicles/:id` | All | Get vehicle |
| GET | `/api/vehicles/:id/cost-summary` | Fleet Manager, Financial Analyst | Cost summary |
| POST | `/api/vehicles` | Fleet Manager | Create |
| PATCH | `/api/vehicles/:id` | Fleet Manager | Update |
| DELETE | `/api/vehicles/:id` | Fleet Manager | Delete |

### Drivers
| Method | Route | Roles | Description |
|--------|-------|-------|-------------|
| GET | `/api/drivers` | All | List drivers |
| GET | `/api/drivers/available` | All | Available + valid license |
| GET | `/api/drivers/:id` | All | Get driver |
| POST | `/api/drivers` | Fleet Manager | Create |
| PATCH | `/api/drivers/:id` | Fleet Manager | Update |
| PATCH | `/api/drivers/:id/status` | Safety Officer | Update status/safety score |
| DELETE | `/api/drivers/:id` | Fleet Manager | Delete |

### Trips
| Method | Route | Roles | Description |
|--------|-------|-------|-------------|
| GET | `/api/trips` | All | List trips |
| GET | `/api/trips/:id` | All | Get trip |
| POST | `/api/trips` | Driver, Fleet Manager | Create DRAFT |
| POST | `/api/trips/:id/dispatch` | Driver, Fleet Manager | Dispatch |
| POST | `/api/trips/:id/complete` | Driver, Fleet Manager | Complete |
| POST | `/api/trips/:id/cancel` | Driver, Fleet Manager | Cancel |

### Maintenance
| Method | Route | Roles | Description |
|--------|-------|-------|-------------|
| GET | `/api/maintenance` | All | List logs |
| GET | `/api/maintenance/:id` | All | Get log |
| POST | `/api/maintenance` | Fleet Manager | Create (vehicle → IN_SHOP) |
| PATCH | `/api/maintenance/:id/close` | Fleet Manager | Close log |

### Fuel & Expenses
| Method | Route | Roles | Description |
|--------|-------|-------|-------------|
| GET/POST/PATCH/DELETE | `/api/fuel` | Write: Financial Analyst, Fleet Manager | Fuel logs |
| GET/POST/PATCH/DELETE | `/api/expenses` | Write: Financial Analyst, Fleet Manager | Expenses |

### Dashboard & Reports
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/dashboard/kpis` | Fleet KPIs |
| GET | `/api/reports/fuel-efficiency` | Fuel efficiency per vehicle |
| GET | `/api/reports/utilization` | Fleet utilization |
| GET | `/api/reports/operational-cost` | Operational cost per vehicle |
| GET | `/api/reports/roi` | ROI per vehicle |
| GET | `/api/reports/export/csv?type=` | CSV export |

## Architecture

```
routes → controller → service → prisma (via src/config/db.js)
```

Constants: `src/utils/constants.js`  
Errors: `src/utils/ApiError.js`
