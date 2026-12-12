# FitPass Telangana - MVP Project Plan

## 1. Product Summary

FitPass Telangana is a multi-sided fitness marketplace for Hyderabad and Telangana cities.
It lets customers purchase one fixed subscription and use participating gyms in:

- Hyderabad
- Warangal

Three experiences are required:

- Mobile-first Customer PWA
- Gym Owner Portal
- Company Admin Dashboard

## 2. Approved MVP Scope

### Launch scope

- Start with Hyderabad and Warangal.
- Do not add Karimnagar or Mancherial until the first two-city operation is stable.

### Customer channels

- Responsive React PWA for mobile and desktop browsers.
- Native Android/iOS apps are not required for the first release.
- PWA installation should be supported on supported mobile browsers.

### Subscription durations

- Monthly
- Quarterly
- Six months
- Yearly

### Gym access

- QR-code check-in.
- Gym staff manual check-in as a fallback.
- Gym owner and platform approval are required before QR/manual access is available.

### Payment

- Use one Indian payment provider, subject to provider availability and commercial agreement.
- Razorpay is the recommended MVP integration.
- Store only payment-provider references and payment status; never store card or UPI secrets.

## 3. MVP User Roles

### Customer

- Register and verify a phone number.
- View nearby gyms in Hyderabad or Warangal.
- Search and filter by location, facilities, timing, and ratings.
- Subscribe to one of the available durations.
- Save favorites.
- Book a class or equipment slot where the gym enables bookings.
- Generate and display a signed, short-lived QR code.
- View active membership, usage history, and invoices.
- Cancel, renew, request refunds, or raise support disputes.

### Gym owner

- Register a gym and submit identity and business documents.
- Add location, photos, facilities, operating hours, and access rules.
- Accept or reject the partner agreement.
- Define check-in limits and available visit slots.
- Scan customer QR codes or manually verify a membership.
- View visits and attendance.
- View earnings and payout summaries.
- Raise disputes.

### Company administrator

- Verify and activate gym partners.
- Suspend users or gyms.
- Configure plans and city availability.
- Monitor transactions, visits, refunds, and disputes.
- Review audit logs and exports.
- Manage internal roles and permissions.

## 4. Core Flows

### Customer subscription flow

1. Customer creates an account.
2. Customer selects Hyderabad or Warangal and a subscription duration.
3. Customer pays through the payment provider.
4. Platform validates the payment webhook and activates membership.
5. Customer can discover active gym partners and check in.

### Gym onboarding flow

1. Gym owner registers and uploads required documents.
2. Platform validates the gym location and business details.
3. Administrator approves or rejects the application.
4. Approved gym adds facilities, hours, access rules, and optional capacity limits.
5. Gym becomes visible in the assigned cities.

### QR check-in flow

1. Customer opens an active membership and generates a short-lived QR code.
2. Gym staff scans the code or uses manual fallback.
3. API validates membership, city, gym, visit rules, and check-in limits.
4. A visit record is created and shown in customer and gym histories.
5. Invalid or suspicious attempts are rejected and logged.

## 5. MVP Service Plan

| Service | Technology | Responsibility |
|---|---|---|
| Customer PWA | React + TypeScript | Discovery, subscriptions, check-in, favorites, account, support |
| Gym Owner Portal | React + TypeScript | Registration, profile, access rules, QR scanning, visits, payouts |
| Admin Dashboard | React + TypeScript | Verification, users, partners, transactions, disputes, analytics |
| Platform API | Azure Functions + TypeScript | Authentication, domain workflows, payment webhooks, validation, audit |
| Database | Azure Database for PostgreSQL Flexible Server | Users, memberships, gyms, visits, payments, disputes, audit events |
| Media storage | Azure Blob Storage | Gym photos, verification documents, exports |
| Identity | Microsoft Entra External ID or Azure-compatible custom auth | Phone and social/email sign-in |
| Secrets | Azure Key Vault | Payment, database, and integration secrets |
| Hosting | Azure Static Web Apps | Frontends |
| Observability | Azure Application Insights | Logs, traces, availability, and alerts |

Azure Functions should expose versioned REST endpoints. Frontends should use the same generated TypeScript API contract.

## 6. Initial Data Model

- Customer
- Gym
- GymOwner
- GymLocation
- Facility
- PartnerApplication
- Plan
- Subscription
- Payment
- Booking
- Visit
- GymVisitLimit
- Dispute
- Refund
- Role
- Permission
- AuditEvent

No personal documents or payment secrets should be public. Verification documents require private blob containers and signed access URLs.

## 7. Security and Compliance

- HTTPS-only and rate-limited public APIs.
- Role-based authorization for customer, gym-owner, and administrator actions.
- Short-lived access tokens and refresh-token rotation.
- Gym ownership and partner verification before activation.
- QR codes must expire and include a signed, server-verifiable claim.
- Idempotent payment webhook processing.
- Audit events for verification, access, refund, suspension, and subscription changes.
- Data minimization and account deletion/export workflows.
- Retention policy for verification documents and payment records.
- Production secrets in Key Vault, never in source control or browser code.
- Consent for location, camera, marketing communication, and document processing.

This plan does not replace legal advice on Indian consumer, taxation, privacy, employment, or gym contract requirements.

## 8. MVP API Groups

- `/auth`
- `/customers`
- `/gyms`
- `/search`
- `/plans`
- `/subscriptions`
- `/payments`
- `/bookings`
- `/check-ins`
- `/gym-owner`
- `/partners`
- `/admin`
- `/disputes`
- `/refunds`
- `/audit`
- `/reports`

## 9. Delivery Phases

### Phase 1 - Foundation

- Create Azure resources and CI/CD.
- Implement identity, roles, database migrations, and audit infrastructure.
- Create the shared design system and API contract.

### Phase 2 - Gym and Admin Operations

- Implement gym registration and document upload.
- Add partner verification and gym profile management.
- Build the admin dashboard.

### Phase 3 - Customer and Payments

- Implement gym discovery and subscriptions.
- Integrate payment provider and webhooks.
- Add booking and QR/manual check-in.

### Phase 4 - Pilot

- Onboard a limited number of Hyderabad and Warangal gyms.
- Run staff training and end-to-end check-in tests.
- Operate a controlled customer pilot.
- Monitor fraud, disputes, and gym utilization.

### Phase 5 - Launch

- Enable PWA installation.
- Publish store apps only if pilot demand or distribution requirements justify them.
- Add app-store listings and support operational workflows.

## 10. Validation and Acceptance

- A customer can subscribe and access only an active, approved gym.
- QR codes expire and cannot be reused outside their validity.
- Manual fallback creates the same auditable visit record.
- A gym owner cannot access another gym's records.
- An administrator can verify, suspend, refund, and audit operations.
- Payment retries and duplicate webhooks do not create duplicate subscriptions.
- All frontends pass responsive, accessibility, and core-flow tests.
- Critical workflows are traced in Application Insights.

## 11. Initial Azure Deployment Target

- Central India Azure region for the initial deployment, if latency and service availability are suitable.
- Separate development, staging, and production environments.
- Managed identities instead of static cloud credentials.
- Automated migrations and deployment.
- No production data in development or staging.

Final regional selection should be verified against Azure availability and the payment provider's requirements.

## 12. Launch Controls

- A gym must be physically verified before launch.
- A signed gym agreement must cover access terms, cancellations, capacity, and payouts.
- Clear membership rules must identify limits and non-participating services.
- Support needs a visible contact channel and dispute SLA.
- Pilot metrics should include activations, visits, repeat usage, cancellations, dispute rate, gym satisfaction, and payment failures.
