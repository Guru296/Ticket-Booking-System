# EventPulse — Event Ticket Booking System

A full-stack Event Ticket Booking System built with **Node.js, Express, TypeScript, PostgreSQL, Prisma, React, and Tailwind CSS**, following **Test-Driven Development (TDD)** and a clean layered backend architecture.

## Live Deployment
- **Frontend (Vercel)**: `https://frontend-ten-lac-97.vercel.app/`
- **Backend API (Render)**: `https://eventpulse-api-v2v5.onrender.com/api/health`
- **Database**: PostgreSQL (Neon)

> **Note:** The backend runs on Render's free tier, so the first request after inactivity may take ~30–50 seconds to wake up.

### Demo Credentials (Seeded)
- **User**: `user@eventbook.com` / `User@123`
- **Admin**: `admin@eventbook.com` / `Admin@123`

---

## Features & Business Rules

### Authentication & Account Security
- User registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) with **bcrypt** password hashing and **JWT** authentication.
- Password complexity enforcement (8+ characters, uppercase, lowercase, number, and symbol) with live missing-requirements feedback and visibility toggle.
- Role-based authorization (`USER` vs `ADMIN`).

### Event Management
- View all upcoming events (`GET /api/events`) and search/filter by name, venue, category, date range, and price range (`GET /api/events/search`).
- Admin-only event creation, editing (with delete confirmation modal), deletion, and seat allocation (`POST /api/events/:id/add-seats`).
- Unique `eventCode` enforced at both the service and PostgreSQL levels on create and update.

### Booking & Cancellation
- Atomic, concurrency-safe ticket booking (`POST /api/events/:id/book`) inside `prisma.$transaction` using conditional row updates (`availableSeats >= tickets`) to prevent overselling under simultaneous requests.
- Enforces whole-number ticket counts (`>= 1`), rejects past events, and snapshots `totalPrice` at the time of booking.
- View personal bookings (`GET /api/bookings/me`) and support both **full and partial ticket cancellation** (`POST /api/bookings/:id/cancel`) before the event starts, restoring cancelled seats atomically.

---

## Architecture

### Backend (`backend/`)
Layered architecture following Single Responsibility and Separation of Concerns:
- `src/routes/` — Express route definitions and auth/role middleware wiring.
- `src/middleware/` — JWT `authenticate`, `requireAdmin`, and centralized `errorHandler`.
- `src/controllers/` — Thin HTTP adapters parsing params/body and forwarding errors.
- `src/services/` — Core business logic and Prisma transactions.
- `src/lib/` — Prisma 7 PostgreSQL adapter (`prisma.ts`), `AppError`, and `validation.ts`.
- `prisma/` — `schema.prisma`, migrations, and idempotent `seed.ts`.
- `tests/` — Jest + Supertest integration test suites (`health`, `auth`, `events`, `bookings`).

### Frontend (`frontend/`)
- React + TypeScript + Vite + Tailwind CSS v4 SPA with React Router (`vercel.json` and `_redirects` for client-side routing).
- Reusable components (`GradientMeshHero`, `Button`, `StatusBadge`, `EventCard`, `BookModal`, `ConfirmModal`, `PasswordInput`, `Navbar`, `Footer`).

---

## Setup & Running Locally

### Prerequisites
- Node.js v20+
- PostgreSQL 15+

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Update `backend/.env` with your PostgreSQL `DATABASE_URL` and `JWT_SECRET`, then create dev & test databases and run migrations:
```bash
createdb event_booking_dev
createdb event_booking_test
npx prisma migrate dev
DATABASE_URL="postgresql://<user>@localhost:5432/event_booking_test?schema=public" npx prisma migrate deploy
npx prisma generate
npm run seed
npm run dev
```
The backend will run on `http://localhost:4000`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on `http://localhost:5173` (proxying `/api` to `http://localhost:4000`).

### 3. Running Tests
```bash
cd backend
npm test
npm run test:coverage
```

---

## Screenshots

> Add your screenshots to `screenshots/` and verify the filenames below match:

- **Login & Gradient Mesh**: `screenshots/login.png`
- **Events Discovery & Filters**: `screenshots/events.png`
- **Ticket Booking Modal**: `screenshots/booking-modal.png`
- **My Bookings & Partial Cancellation**: `screenshots/my-bookings.png`
- **Admin Event Management**: `screenshots/admin.png`

---

## Test Report

Executed via `npm run test:coverage` (`NODE_ENV=test jest --runInBand --coverage`):

- **Test Suites**: `4 passed, 4 total` (`health.test.ts`, `auth.test.ts`, `events.test.ts`, `bookings.test.ts`)
- **Tests**: `37 passed, 37 total`
- **Overall Coverage**: `89.34%` Statements · `77.96%` Branches · `97.43%` Functions · `89.34%` Lines

| Layer | % Stmts | % Branch | % Funcs | % Lines |
|---|---|---|---|---|
| `src/` (App entry) | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/routes/` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/controllers/` | 96.09 | 88.23 | 100.00 | 96.09 |
| `src/services/` | 90.76 | 76.31 | 100.00 | 90.76 |
| `src/middleware/` | 86.30 | 71.42 | 100.00 | 86.30 |
| `src/lib/` | 58.88 | 71.42 | 80.00 | 58.88 |
| **All files** | **89.34** | **77.96** | **97.43** | **89.34** |

---

## My AI Usage

### AI Tools Used
- **Antigravity (Google Deepmind AI Coding Assistant)** — used interactively inside the IDE throughout planning, TDD, backend/frontend implementation, debugging, and deployment.

### How I Used AI
- **Architecture & Database Design**: Discussed PostgreSQL schema design (`User`, `Event`, `Booking`, `PasswordResetOtp`), count-based seating vs. numbered seating trade-offs, and concurrency-safe seat deduction using `prisma.$transaction` with atomic conditional `updateMany`.
- **Test-Driven Development (TDD)**: Drafted failing Jest + Supertest integration tests (`Red`) before implementing services, controllers, and routes (`Green`), followed by refactoring shared helpers (`parseIdParam`, `validatePasswordComplexity`) and writing an idempotent seed script.
- **Frontend & Design System Adaptation**: Adapted the visual tokens in `frontend/DESIGN.md` into reusable React + Tailwind components (SVG gradient mesh hero, tabular-figure pricing, pill buttons, confirmation modals, and password visibility/complexity feedback).
- **Debugging & Deployment**: Diagnosed macOS AirPlay Receiver conflict on port `5000`, Vite `import.meta.env` TypeScript configuration, Render production `tsconfig` build failure, and SPA client-side routing rewrites for Vercel.

### Reflection on AI Impact
Using AI accelerated boilerplate setup, test-case brainstorming, and UI iteration while keeping me in control of architectural decisions and verification. Reviewing every generated file, running tests and manual browser checks myself, and questioning trade-offs (such as OTP registration vs. OTP password reset and race-condition handling) ensured I understand every component and can explain the codebase confidently.
