# EduPulse School Management Platform

EduPulse is a multi-tenant school management MVP with JWT authentication, role-based access control, local file persistence, CRUD modules, and decision-support analytics.

## Stack

- Frontend: React 18, TypeScript, Vite, React Router, TanStack Query, Zustand, Tailwind CSS, Recharts
- Backend: Node.js, Express ES modules, JWT, bcrypt, Winston, Swagger
- Persistence: local JSON database for development, JSONB records in PostgreSQL on Render

## Local setup

### Backend

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run seed
npm run dev
```

The API starts at `http://localhost:5000`.

### Frontend

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

The UI starts at `http://localhost:5173`.

### Docker

```powershell
docker compose up --build
```

Docker runs the backend and persists the JSON database through `backend/data`.

## Demo credentials

Every seeded account uses `Demo@2026`.

| Role | Email |
|---|---|
| School Admin | `admin@demo-school.com` |
| Director | `director@demo-school.com` |
| Teacher | `teacher@demo-school.com` |
| Accountant | `accountant@demo-school.com` |
| Parent | `parent@demo-school.com` |
| Student | `student@demo-school.com` |

## API

The API base path is `/api/v1`.

- `GET /health`
- `POST /auth/login`
- `POST /auth/signup` — create a school workspace and its first School Admin account
- `GET /auth/me`
- `GET /analytics/overview`
- `GET /analytics/risks`
- CRUD resources: `/schools`, `/students`, `/teachers`, `/classes`, `/subjects`, `/attendance`, `/assessments`, `/payments`, `/messages`, `/notifications`, `/complaints`, `/alerts`
- Swagger UI: `/api-docs`

All tenant resources are filtered by the authenticated user's `schoolId`. Parent, student, and teacher access is additionally scoped to their own records or assigned classes.

New school signups create a separate tenant in the configured database with no students, teachers, or parent accounts. Dashboard totals are calculated from each school's saved records and update as records are added.

## Validation

```powershell
cd backend
npm run lint
npm test

cd ..\frontend
npm run lint
npm run build
```

## Deployment (Render)

The root `render.yaml` Blueprint creates the Docker-based API, the static frontend, and a PostgreSQL database. The API seeds fresh demo data once after its first successful deploy; it does not import your local `backend/data/database.json`.

The Render Blueprint restores the built-in demo accounts and their demo-school assignment at API startup. If the database contains only the demo school and demo accounts, it also restores the full sample dataset; existing audit logs, notifications, alerts, and calendar events are preserved. Other school data blocks the full seed, so those collections are preserved and only demo accounts are restored. Disable `RESTORE_DEMO_ACCOUNTS` before using the deployment for real school data.

1. Push the repository to GitHub.
2. In Render, choose **New + → Blueprint**, connect this repository, and apply `render.yaml`.
3. Wait for the API and frontend deploys to finish, then open the `edupulse-web` URL.
4. Sign in with one of the demo accounts above.

The Blueprint uses Render's free Postgres plan, which expires after 30 days. Upgrade the database to a paid plan before then if you need to keep its data. Free web services can also spin down when idle. Do not use the seeded demo accounts for a production deployment; they share a known password.

If you change the `edupulse-web` service name or use a custom frontend domain, update `FRONTEND_URL` on the API service to that exact origin so browser requests pass CORS checks.

For local development, the API continues to use `backend/data/database.json` unless `DATABASE_URL` is set. To seed a database manually, run `npm run seed` from `backend`; this replaces demo collections, including users, so only do this on an empty database.
