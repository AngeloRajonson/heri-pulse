# HERi Pulse - Enterprise Call Center CRM & Operations Platform

Production-oriented monorepo for HERi Madagascar with modern SaaS UX, modular backend, KPI engine foundations, Microsoft/SharePoint sync pipeline, and enterprise security baseline.

## Delivered Scope
- Next.js 15 frontend (TypeScript, Tailwind, Framer Motion, Recharts, Zustand, React Query)
- NestJS backend (modular REST API, DTO validation, JWT auth, refresh rotation, RBAC scaffolding, throttling, scheduler)
- PostgreSQL + Prisma schema + seeded Super Admin (`angelo.r@heri.mg`)
- Redis-ready architecture
- SharePoint sync module with configurable 5-minute scheduler baseline
- PWA manifest and install-ready web app shell
- Docker Compose for frontend/backend/postgres/redis
- CI pipeline scaffold

## Monorepo Structure
- `apps/frontend`: SaaS UI, command center, wallboard mode pages, module navigation
- `apps/backend`: Enterprise API modules
- `packages/ui`: Shared design tokens
- `packages/types`: Shared contracts
- `infra`: Dockerfiles
- `docs`: Architecture documentation

## Security Baseline
- `helmet` secure headers
- Global DTO validation pipe
- Password hashing with `bcrypt`
- Account lock protection after repeated failed attempts
- Refresh token rotation with hashed storage
- Role metadata + roles guard scaffolding
- API rate limiting with Nest throttler

## Backend Modules (Implemented Scaffold + Endpoints)
- Auth, Users, Dashboard, KPI, Sync, Audit
- Activities, Agents, Planning, QA, Reporting, Alerts, Imports, Wallboard (WebSocket gateway)
- Domain folders ready for Service Client, SAV, Activation, Recouvrement, NPS, Gamification extensions

## Environment
1. Copy `.env.example` to `.env`
2. Set secure values for:
- `SUPER_ADMIN_PASSWORD`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- Microsoft/SharePoint credentials

## Run Locally (Windows PowerShell)
If script policy blocks npm alias, use `npm.cmd`.

1. `docker compose up -d postgres redis`
2. `npm.cmd install`
3. `npm.cmd run prisma:generate -w @heri/backend`
4. `npm.cmd run prisma:migrate -w @heri/backend`
5. `npm.cmd run seed -w @heri/backend`
6. Terminal A: `npm.cmd run start:dev -w @heri/backend`
7. Terminal B: `npm.cmd run dev -w @heri/frontend`

Frontend: `http://localhost:3000`
Backend: `http://localhost:4000/api/v1`

## Super Admin
- Email: `angelo.r@heri.mg`
- Password source: `SUPER_ADMIN_PASSWORD` (environment only)

## Microsoft / SharePoint Integration Notes
- Sync orchestration endpoint: `/api/v1/sync/status` and `/api/v1/sync/run`
- Scheduler baseline: every 5 minutes (configurable by env)
- Next step: wire Microsoft Graph client and Excel parser implementation inside `apps/backend/src/modules/sync`

## Documentation
- Architecture: `docs/architecture.md`
- SharePoint hosting: `docs/sharepoint-hosting.md`
