---
name: GrowthPulse SMM Platform
description: Key decisions, seeding, and architecture for the GrowthPulse SMM platform project
---

## Admin credentials
- Default: admin@growthpulse.io / admin123
- `pnpm --filter @workspace/scripts run seed` — admin + platforms + gateways
- `pnpm --filter @workspace/scripts run seed-offers` — categories + 38 offers across 5 platforms
- `pnpm --filter @workspace/scripts run seed-seo` — 2080 programmatic SEO pages

## Key architecture choices
- Express 5 session auth (not JWT) — session in DB, cookie-based
- DB schema uses `lib/db/src/schema/` — run `pnpm run typecheck:libs` after schema changes before leaf typechecks
- Gateways: keys stored in DB but never returned in API — only presence flags (hasPublicKey, hasSecretKey, hasWebhookSecret)
- Free trial abuse protection: IP address + session hash (SHA256 of IP+UA) + username/platform combo — any match = rejected
- Provider API is called asynchronously in the payment webhook handler after order confirmation
- DB table exports use `Table` suffix: `seoPagesTable`, `platformsTable`, `offersTable`, etc. (not bare names)
- Social profile lookup: server-side OG tag scraping via `GET /api/social/profile?platform=X&username=Y`

## SEO engine
- 2080 pages seeded: 5 platforms × 10 services × 15 countries + 5×10×10 topic guides + base pages
- Frontend route: `/guide/:slug` — full 1000-word article, sidebar with offers, trust signals, external authority links
- Tailwind typography plugin already configured in `src/index.css` via `@plugin "@tailwindcss/typography"`
- react-helmet-async installed, HelmetProvider wraps App, `SeoHead` component at `src/components/seo-head.tsx`

## Offer seeds
- 38 offers across Instagram (13), YouTube (8), TikTok (5), Twitter/X (4), Facebook (4) categories
- seed-offers.ts checks by title for idempotency

**Why:** Admin session approach avoids token rotation complexity. Gateway key masking prevents accidental exposure in API responses. SEO engine uses DB-driven templates so admin can edit/extend via admin panel.

**How to apply:** When adding new admin-only routes, import and use `requireAdmin` middleware from `artifacts/api-server/src/routes/auth.ts`.
