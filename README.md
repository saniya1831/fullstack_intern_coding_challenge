# Store Rating Platform

A full-stack web application where users rate stores (1–5 stars). Supports three roles: System Administrator, Normal User, and Store Owner.

## Tech Stack

- **Backend:** Express.js, Prisma ORM, PostgreSQL
- **Frontend:** React.js (Vite), Tailwind CSS
- **Auth:** JWT-based single sign-on shared across all roles

## Project Structure

```
/backend   — Express API server
/frontend  — React client application
```

## Prerequisites

- Node.js 18+
- PostgreSQL 14+ (or Docker)
- npm

## Setup

### 1. Start PostgreSQL

Using Docker (recommended):

```bash
docker compose up -d
```

Or use your own PostgreSQL instance and update `DATABASE_URL` accordingly.

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env if needed (DATABASE_URL, JWT_SECRET, PORT)

npm install
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

The API runs at `http://localhost:5000`.

**Default admin credentials (from seed):**
- Email: `admin@store-rating.com`
- Password: `Admin@123456`

### 3. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend runs at `http://localhost:3000` and proxies API requests to the backend.

## Environment Variables

### Backend (`backend/.env`)

| Variable       | Description                          | Example                                              |
|----------------|--------------------------------------|------------------------------------------------------|
| DATABASE_URL   | PostgreSQL connection string         | `postgresql://postgres:postgres@localhost:5432/store_rating?schema=public` |
| JWT_SECRET     | Secret key for signing JWT tokens    | `your-super-secret-jwt-key`                          |
| PORT           | Server port                          | `5000`                                               |

### Frontend (`frontend/.env`)

| Variable       | Description                          | Example        |
|----------------|--------------------------------------|----------------|
| VITE_API_URL   | Backend API base URL                 | `/api/v1`      |

## API Overview

All endpoints are versioned under `/api/v1`.

### Auth
- `POST /api/v1/auth/signup` — Normal user registration
- `POST /api/v1/auth/login` — Login (all roles)
- `PUT /api/v1/auth/change-password` — Change password (authenticated)

### Admin (requires ADMIN role)
- `GET /api/v1/admin/stats` — Dashboard statistics
- `POST /api/v1/admin/stores` — Create store
- `POST /api/v1/admin/users` — Create user
- `GET /api/v1/admin/stores` — List stores (paginated, sortable, filterable)
- `GET /api/v1/admin/users` — List users (paginated, sortable, filterable)
- `GET /api/v1/admin/users/:id` — User detail
- `GET /api/v1/admin/store-owners` — List store owners (for dropdown)

### Normal User (requires NORMAL_USER role)
- `GET /api/v1/stores` — Browse stores with search
- `POST /api/v1/ratings` — Submit/update rating (upsert)

### Store Owner (requires STORE_OWNER role)
- `GET /api/v1/store-owner/dashboard` — Dashboard with raters and average

## Roles

| Role         | Capabilities                                              |
|--------------|-----------------------------------------------------------|
| ADMIN        | Dashboard, manage users/stores, view listings             |
| NORMAL_USER  | Signup, browse stores, submit/modify ratings              |
| STORE_OWNER  | View users who rated their store, see average rating      |

## Validation Rules

Enforced on both frontend and backend:

- **Name:** 20–60 characters
- **Address:** max 400 characters
- **Password:** 8–16 characters, at least one uppercase letter and one special character
- **Email:** standard email format

## Scripts

### Root (workspace-level)
- `npm run dev` — Start backend and frontend concurrently
- `npm test` — Run all tests (backend + frontend)
- `npm run lint` — Run linters (backend + frontend)
- `npm run build` — Production build of the frontend

### Backend
- `npm run dev` — Start dev server with nodemon
- `npm test` — Run backend unit tests (Node built-in test runner)
- `npm run lint` — Lint backend source and tests with ESLint
- `npm run db:migrate` — Run Prisma migrations (dev)
- `npm run db:seed` — Seed demo accounts and store data
- `npm run db:generate` — Generate Prisma client

### Frontend
- `npm run dev` — Start Vite dev server (port 3000)
- `npm test` — Run frontend unit tests with Vitest
- `npm run lint` — Lint frontend source with ESLint
- `npm run build` — Production build
