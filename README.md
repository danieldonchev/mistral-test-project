# Task Manager

A small full-stack task manager with a strict TypeScript backend and frontend. It includes JWT authentication, per-user task ownership, SQLite persistence, Zod validation, responsive accessible UI, optimistic updates, tests, and Docker deployment files.

## Stack

- Backend: Node.js 22, Express, TypeScript, better-sqlite3, JWT, bcrypt, Zod, Pino
- Frontend: React, Vite, TypeScript, Tailwind CSS, React Router, Zod
- Tests: Vitest, Supertest, React Testing Library

## Local development

Requirements: Node.js 22 and npm 10 or newer.

```bash
cd mistral-test-2
cp server/.env.example server/.env
npm install
npm --prefix server install
npm --prefix client install
npm run dev
```

Open http://localhost:5173. The API listens on http://localhost:3001 and Vite proxies `/api` requests to it. Replace the example `JWT_SECRET` with a random secret of at least 32 characters before using the app outside local development.

Useful commands:

```bash
npm run typecheck
npm test
npm run build
```

The SQLite database is created at `server/data/tasks.db` by default. Set `DATABASE_PATH` to change it. `CLIENT_URL` controls the allowed CORS origin, and `LOG_LEVEL` controls structured Pino logs.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Register with `email` and `password`; returns `201` with `user` and `token` |
| POST | `/api/auth/login` | Log in; returns `user` and `token` |
| GET | `/health` | Check API and database health |
| POST | `/api/tasks` | Create a task; returns `201` with `task` |
| GET | `/api/tasks` | List tasks with `status`, `page`, and `limit` query parameters |
| GET | `/api/tasks/:id` | Fetch one owned task |
| PUT | `/api/tasks/:id` | Replace task fields |
| DELETE | `/api/tasks/:id` | Delete an owned task; returns `204` |

Task status values are `pending`, `in_progress`, and `completed`. List responses contain `data` and `pagination`. Errors contain `error.code`, `error.message`, and optionally `error.details`.

## Docker

Create the environment file first, then build and start both services:

```bash
cp server/.env.example server/.env
docker compose up --build
```

Open http://localhost:8080. Nginx serves the frontend and proxies `/api` and `/health` to the backend. SQLite data is stored in the `task-data` Docker volume. The backend port is also published on http://localhost:3001 for local API access.

## Tests

- Backend service tests cover registration, login, token verification, filtering, pagination, updates, deletion, and ownership.
- Backend route tests cover authentication, health, validation, conflicts, and the complete task CRUD flow.
- Frontend component tests cover authentication validation, task form validation/submission, task loading, and error states.

## Known weaknesses and improvements

1. **SQLite and synchronous queries limit scaling.** A single Node process is appropriate for this small app, but multiple writers or high concurrency need a server database. Improve by moving to PostgreSQL with an async connection pool and repository transactions.
2. **JWTs in local storage are exposed to XSS.** Improve by using `HttpOnly`, `Secure`, `SameSite` cookies, short-lived access tokens, and rotating refresh tokens.
3. **Optimistic mutations reload the whole list and have no request cancellation.** Improve with `AbortController` for stale requests, a mutation queue, and server-reconciled rollback/toast feedback.
