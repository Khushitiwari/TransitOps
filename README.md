# TransitOps

Smart Transport Operations Platform.

## Project structure

```
TransitOps/
├── backend/          # Node.js + Express API (Prisma 7 + PostgreSQL)
├── frontend/         # React + Vite UI
├── docker-compose.yml
└── README.md
```

## Quick start

### 1. Database

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

API: `http://localhost:3000`

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

UI: `http://localhost:5173`

## Demo login

| Role | Email | Password |
|------|-------|----------|
| Fleet Manager | fleet@transitops.com | Password123! |
| Driver | driver@transitops.com | Password123! |
| Safety Officer | safety@transitops.com | Password123! |
| Financial Analyst | analyst@transitops.com | Password123! |

See [backend/README.md](./backend/README.md) and [frontend/README.md](./frontend/README.md) for details.
