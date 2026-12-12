# FitPass Telangana MVP

Approved launch scope is **Hyderabad and Warangal only**. Karimnagar and Mancherial are explicitly excluded until the pilot is stable.

## Workspace

- `apps/customer-pwa` — mobile-first React PWA
- `apps/owner-portal` — gym owner React portal
- `apps/admin-dashboard` — company admin React dashboard
- `services/api` — Azure Functions TypeScript API
- `packages/shared` — domain types and authorization rules
- `database/migrations` — PostgreSQL migrations
- `infra/main.bicep` — Azure resource foundation

## Local setup

Requirements: Node.js 20+, Docker, Azure Functions Core Tools 4.

```powershell
npm install
docker compose up -d postgres
```

In a separate terminal, start local Azure Storage emulation for Azure Functions:

```powershell
npm run start:storage
```

Apply the migration:

```powershell
$env:PGPASSWORD="fitpass"
psql -h localhost -U fitpass -d fitpass -f database/migrations/001_initial.sql
```

Build and test:

```powershell
npm run build
npm test
```

Start the API and frontends in separate terminals:

```powershell
npm run start:api
npm run start:customer
npm run start:owner
npm run start:admin
```

- API health: `http://localhost:7071/api/v1/health`
- Customer PWA: Vite's printed localhost URL
- Owner portal: Vite's printed localhost URL
- Admin dashboard: Vite's printed localhost URL

The frontends currently use mock API seams in `src/api/client.ts`. Integration replaces each seam with live calls. No third-party credentials are included.

## Authentication

This MVP uses an Entra-compatible authorization skeleton. Configure `ENTRA_TENANT_ID` and `ENTRA_CLIENT_ID`. Production must validate JWT issuer, audience, signature, expiry, and role claims before protected handlers are exposed.

## Database migration

Deploy migrations through your pipeline before application startup. Do not seed production data. The migration creates no user or gym records.

## Azure deployment

Recommended region: Central India, subject to service and payment-provider availability.

```powershell
az deployment group create `
  --resource-group <resource-group> `
  --template-file infra/main.bicep `
  --parameters environmentName=dev postgresAdmin=<admin> postgresPassword=<strong-password>
```

Use managed identities for PostgreSQL, Blob Storage, Key Vault, and Application Insights access. Create separate dev, staging, and production environments. Deploy the API separately, then attach three Static Web Apps:

```powershell
npm run build
```

Deploy `apps/customer-pwa/dist`, `apps/owner-portal/dist`, and `apps/admin-dashboard/dist` with Azure Static Web Apps. `.github/workflows/ci.yml` provides build and test CI. Store database credentials and integration secrets in Key Vault, never in source or browser configuration.

Private verification documents use a private Blob container with signed URLs. Public gym media should use an approved-media container.

## Core API groups

The versioned API foundation exposes health, gym search/registration, plans, payment webhooks, and manual check-in. The plan's additional routes remain the integration backlog.
