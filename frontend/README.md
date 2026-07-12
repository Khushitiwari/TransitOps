# TransitOps Frontend

React + Vite dashboard for the TransitOps fleet management platform.

## Stack

- React (Vite, JavaScript only)
- React Router v6
- TailwindCSS
- Framer Motion
- Axios
- react-hook-form + Zod
- Recharts
- react-hot-toast
- Zustand (auth only)

## Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Ensure the backend is running at `http://localhost:3000`.

## Folder structure

```
src/
  api/           # Axios resource modules
  components/
    ui/          # Reusable dumb components
    layout/      # Sidebar, Topbar, ProtectedRoute
  features/      # One folder per page/feature
  store/         # Auth state (Zustand)
  utils/         # Constants, formatters
```

## Verify each page

1. **Login** — `/login` with `fleet@transitops.com` / `Password123!`
2. **Dashboard** — KPI cards + charts, filter bar
3. **Vehicles** — table, filters, add/edit modal, cost summary
4. **Drivers** — expired/suspended row highlighting
5. **Trips** — Kanban board, new trip with cargo validation, dispatch/complete/cancel
6. **Maintenance** — create/close records, On Trip vehicles disabled
7. **Fuel & Expenses** — tabs, cost summary widget
8. **Reports** — charts + CSV export
