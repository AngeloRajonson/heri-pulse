# Architecture Overview

## Monorepo Layout
- apps/frontend: Next.js client app (PWA, dashboards, wallboard views, i18n)
- apps/backend: NestJS API (RBAC, KPI engine, sync, imports, audit)
- packages/ui: Shared UI system
- packages/types: Shared domain contracts
- infra: Dockerfiles and deployment assets
- docs: Functional and technical documentation

## Domain Modules
- Auth, Users, RBAC, Dashboard, KPI, Activities, Agents, Planning, QA, Service Client, SAV, Activation, Recouvrement, NPS, Reporting, Alerts, Gamification, Audit, Sync, Imports, Wallboard

## Security Baseline
- DTO validation via class-validator
- Password hashing (bcrypt)
- Environment-only secrets
- Role enum and future policy guard integration

## Data Synchronization
- SharePoint sync service scheduled every 5 minutes (configurable)
- Conflict logs and sync dashboard endpoints

## Scalability
- Stateless API with JWT/refresh strategy
- Redis-ready for cache/session/pubsub
- PostgreSQL with Prisma migration pipeline
