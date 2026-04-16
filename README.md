# Gym Management SaaS Backend (NestJS + PostgreSQL)

This backend is a multi-tenant Gym Management SaaS system.

## Tech Stack

- NestJS
- PostgreSQL
- TypeORM
- JWT + RBAC (next implementation step)
- Swagger (OpenAPI)

## Multi-Tenant Strategy

Shared database with `gym_id` partitioning.

- All gyms share one PostgreSQL database.
- Tenant-owned records include `gym_id`.
- Every gym-scoped query must filter by `gym_id`.

## Current Setup Included

- PostgreSQL database configuration using environment variables
- TypeORM setup through `TypeOrmModule.forRootAsync`
- Global config loading and validation (`@nestjs/config` + `joi`)
- Swagger UI and OpenAPI document generation

## Swagger

- Docs UI: `http://localhost:3000/api/docs`
- OpenAPI JSON: `http://localhost:3000/api/docs-json`

## Environment Variables

1. Copy `.env.example` to `.env`.
2. Update database credentials.

Example variables:

```env
NODE_ENV=development
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=gym_management
DB_SSL=false
DB_SYNCHRONIZE=true
DB_LOGGING=false

JWT_SECRET=change-me-super-secret-key
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-user@example.com
SMTP_PASS=your-smtp-password
SMTP_FROM=no-reply@gym-management.local
RESET_PASSWORD_URL=http://localhost:4200/reset-password
```

## Installation

```bash
npm install
```

## Run The Server

```bash
# development
npm run start:dev

# production build
npm run build
npm run start:prod
```

## Suggested Module Structure

```text
src/modules/
  auth/
  super-admin/
  gym/
  user/
  member/
  plan/
  subscription/
  service/
  notification/
  common/
```

## Core Domain Summary

- Super Admin: manages gyms at platform level
- Gym Admin: manages one gym and its operations
- Member: tracks their own plan/subscription details

## Database Tables (Planned)

- gyms
- users
- members
- plans
- subscriptions
- services

## Next Development Steps

1. Add Auth module (JWT + RBAC guards).
2. Create entities for core tables with `gym_id` tenancy pattern.
3. Implement Super Admin and Gym Admin APIs.
4. Add cron jobs for plan expiry and reminders.
5. Add notification providers (Firebase/Email/SMS).
