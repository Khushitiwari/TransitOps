# TransitOps

Smart Transport Operations Platform.

## Project structure

```
TransitOps/
├── backend/          # Node.js + Express API (Prisma 7 + PostgreSQL)
├── docker-compose.yml
└── README.md
```

## Backend quick start

```bash
cd backend
cp .env.example .env

# From repo root — start Postgres
docker compose up -d

npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

API: `http://localhost:3000`

## Seed users

Password for all: `Password123!`

| Role | Email |
|------|-------|
| Fleet Manager | fleet@transitops.com |
| Driver | driver@transitops.com |
| Safety Officer | safety@transitops.com |
| Financial Analyst | analyst@transitops.com |

See [backend/README.md](./backend/README.md) for the full API route list.
