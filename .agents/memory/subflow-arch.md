---
name: SubFlow architecture
description: Stack decisions, seeded data, route structure, and JIT user provisioning
---

## Stack
- React+Vite frontend (artifacts/subflow, previewPath `/`)  
- Express 5 API (artifacts/api-server, port 8080, path `/api`)
- PostgreSQL + Drizzle ORM (lib/db)
- Clerk auth (CLERK_SECRET_KEY, CLERK_PUBLISHABLE_KEY, VITE_CLERK_PUBLISHABLE_KEY set)
- Recharts for analytics charts, Wouter for routing, next-themes for dark/light mode

## API Routes
All under `/api`:
- `/plans` — CRUD plans
- `/subscriptions` + `/subscriptions/my` — subscriptions with JIT cancel
- `/payments` + `/payments/my` + `/payments/checkout` + `/payments/portal`
- `/invoices` + `/invoices/my`
- `/users/me` (JIT provision) + `/users`
- `/dashboard/summary|revenue|subscriptions-by-plan|customer-growth|recent-activity|churn-rate|my-usage`

## JIT User Provisioning
`GET /api/users/me` creates a user row from Clerk session claims if one doesn't exist yet. Uses `clerkId` (string) as the FK/PK reference across all tables.

## Seeded Plans (6 rows in plans table)
Free ($0), Basic ($29/mo), Premium ($79/mo), Enterprise ($249/mo), Basic Yearly ($278), Premium Yearly ($758)

## Stripe
Checkout and portal routes are placeholder stubs returning mock URLs. Real Stripe requires connecting connector `ccfg_stripe_01K611P4YQR0SZM11XFRQJC44Y` via integrations.
