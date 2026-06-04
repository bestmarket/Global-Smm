---
name: GrowthPulse SMM Platform
description: Key decisions, seeding, and architecture for the GrowthPulse SMM platform project
---

## Admin credentials
- Default: admin@growthpulse.io / admin123
- Seed script: `pnpm --filter @workspace/scripts run seed`
- Session stored in PostgreSQL via connect-pg-simple (table created automatically)

## Key architecture choices
- Express 5 session auth (not JWT) — session in DB, cookie-based
- DB schema uses `lib/db/src/schema/` — run `pnpm run typecheck:libs` after schema changes before leaf typechecks
- Gateways: keys stored in DB but never returned in API — only presence flags (hasPublicKey, hasSecretKey, hasWebhookSecret)
- Free trial abuse protection: IP address + session hash (SHA256 of IP+UA) + username/platform combo — any match = rejected
- Provider API is called asynchronously in the payment webhook handler after order confirmation

**Why:** Admin session approach avoids token rotation complexity. Gateway key masking prevents accidental exposure in API responses.

**How to apply:** When adding new admin-only routes, import and use `requireAdmin` middleware from `artifacts/api-server/src/routes/auth.ts`.
