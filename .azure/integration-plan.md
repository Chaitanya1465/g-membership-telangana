# Integration Plan

## Backend
- Folder: `services/api`
- Health: `GET /api/v1/health`
- Database health: `GET /api/v1/health/db`
- Run: `npm run start:api`
- Build: `npm run build -w @fitpass/api`
- Database: Azure PostgreSQL; migration directory `database/migrations`; apply in numeric order
- Connection env: `PostgresConnection`
- Identity env placeholders: `ENTRA_TENANT_ID`, `ENTRA_CLIENT_ID`
- Explicitly create no seed data.

## Frontends
- Customer PWA: `apps/customer-pwa`; API seam `src/api/client.ts`
- Gym owner: `apps/owner-portal`; API seam `src/api/client.ts`
- Admin: `apps/admin-dashboard`; API seam `src/api/client.ts`
- Dev/build: `npm run dev -w <workspace>` / `npm run build -w <workspace>`
- Replace mock client implementation with live HTTP client; do not rewrite call-site components.
- Delete mock UI data and preview-only state when integrating.

## API routes
- `GET /api/v1/health`
- `GET /api/v1/health/db`
- `GET /api/v1/search/gyms?city=Hyderabad|Warangal`
- `POST /api/v1/gyms`
- `GET /api/v1/plans`
- `POST /api/v1/payments/webhook`
- `POST /api/v1/check-ins/manual`

## Storage and observability
- Blob containers: `gym-media` public-read for approved display assets, `verification-documents` private.
- Use managed identity and Key Vault in deployed environments.
- Application Insights connection env: `APPLICATIONINSIGHTS_CONNECTION_STRING`.

## Shared types
- Workspace: `packages/shared`
- Import alias: `@fitpass/shared`
