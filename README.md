# KASAMA: Smart AI-Based Security Web System for Detecting Suspicious Delivery Requests in Logistics

Modern, clean, responsive **logistics security web system** with:
- **JWT authentication** (register/login/logout)
- **Role-based access** (Customer/User, Admin)
- **Full CRUD** for delivery requests
- **Rule-based “AI-like” suspicious detection** (risk score + reasons)
- **Admin dashboard** (stats, request review, suspicious queue, user management)

---

## Features

### Authentication
- Register + Login (JWT)
- Password hashing (bcrypt)
- Role-based access control (USER/ADMIN)

### Customer/User
- Dashboard with stats (total/pending/suspicious/completed)
- Create delivery request
- View own requests
- View request details
- Edit/Delete **only when status is PENDING**

### Admin
- Admin dashboard statistics
- View all delivery requests
- Search/filter by keyword + status
- Suspicious requests view (shows reasons)
- Update request status
- Manage users (toggle role, delete)
- Delete delivery requests if necessary

---

## Tech stack
- **Frontend**: React + Vite + Tailwind CSS + React Router
- **Backend**: Node.js + Express + TypeScript
- **Database**: MySQL
- **ORM**: Prisma
- **Auth**: JWT

---

## Project structure

```
KASAMA/
  backend/                 # Express API + Prisma
  frontend/                # React + Vite + Tailwind UI
  docs/                    # ERD + defense docs
```

### Key backend files
- `backend/src/index.ts`: Express app bootstrap + routes
- `backend/src/middleware/auth.ts`: JWT auth + admin guard
- `backend/src/services/riskService.ts`: suspicious detection (risk scoring)
- `backend/prisma/schema.prisma`: DB schema (MySQL)
- `backend/prisma/seed.ts`: seed admin/user + sample requests

### Key frontend files
- `frontend/src/state/auth.tsx`: auth context (token + user)
- `frontend/src/lib/api.ts`: API client
- `frontend/src/components/DashboardShell.tsx`: sidebar dashboard layout
- `frontend/src/pages/*`: pages (public, user, admin)

---

## Database design

Implemented in Prisma (`backend/prisma/schema.prisma`):
- `users`
- `delivery_requests`
- `suspicious_logs`
- `activity_logs` (optional audit trail)

See `docs/ERD.txt` for a text ERD.

---

## Suspicious detection (rule-based “AI-like” logic)

Implemented in `backend/src/services/riskService.ts`.

Each request gets:
- **riskScore**: 0–100
- **isSuspicious**: boolean
- **suspiciousReasons**: string[]

Signals included:
- very high declared value
- invalid/obviously fake contact details
- suspicious keywords in description/instructions
- duplicate requests in a short time
- unusual/vague address patterns
- too many requests from one user in a short period
- inconsistent sender and receiver info (same name/contact)


---

## Setup (Local)

### Prerequisites
- Node.js 18+ (recommended)
- MySQL 8+

### 1) Create MySQL database

Create a database:

```sql
CREATE DATABASE kasama_db;
```

### 2) Backend setup

From the project root:

```bash
cd backend
npm install
copy .env.example .env
```

Edit `backend/.env` and set:
- `DATABASE_URL` (MySQL username/password/db)
- `JWT_SECRET` (long random string)

Run Prisma migration and seed:

```bash
npx prisma migrate dev --name init
npm run db:seed
```

Start backend:

```bash
npm run dev
```

Backend will run on `http://localhost:5000`.

### 3) Frontend setup

In a second terminal:

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend will run on `http://localhost:5173`.

---

## Sample accounts (seeded)

### Admin
- **email**: `admin@kasama.local`
- **password**: `Admin123!`

### User
- **email**: `user@kasama.local`
- **password**: `User123!`

---

## Request status workflow
- PENDING
- UNDER_REVIEW
- APPROVED
- REJECTED
- IN_PROCESS
- COMPLETED

---

## API overview (quick)

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`

### User
- `GET /api/me`
- `POST /api/requests`
- `GET /api/requests`
- `GET /api/requests/:id`
- `PATCH /api/requests/:id`
- `DELETE /api/requests/:id`

### Admin (admin-only)
- `GET /api/admin/stats`
- `GET /api/admin/requests?q=&status=&suspicious=`
- `PATCH /api/admin/requests/:id/status`
- `DELETE /api/admin/requests/:id`
- `GET /api/admin/users`
- `PATCH /api/admin/users/:id/role`
- `DELETE /api/admin/users/:id`

---

## Defense-ready documentation
- `docs/ERD.txt`
- `docs/use-cases.md`
- `docs/acceptance-criteria.md`
- `docs/dummy-data.md`

---

## Future improvements (nice for Chapter 5)
- Add email verification / password reset
- Add request attachments (photos, invoices)
- Add delivery rider/dispatcher role
- Add geocoding + distance estimation
- Add more audit logs and admin notes
- Replace rule-based scoring with ML model once dataset is available

