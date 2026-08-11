# Personal Financial Intelligence Platform

A private, single-user application for consolidating personal and business finances into a normalized, auditable financial ledger.

## Current status

The secure foundation, core financial schema, manual account management, and reversible transaction
CSV imports are implemented. No sample or fabricated financial records are included.

## Stack

- Next.js 16.3 App Router, React 19, strict TypeScript
- Tailwind CSS 4 and shadcn/ui conventions
- Supabase Postgres and Auth
- Zod, React Hook Form, TanStack Table, Recharts, and date-fns
- GitHub Actions and Vercel

## Local setup

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local`.
3. Add the Supabase project URL and publishable key.
4. Run `npm run dev`.

Required environment variables:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Never add Supabase secret keys, Plaid secrets, or financial exports to Git.

## Quality checks

```bash
npm run check
```

This runs linting, strict type checking, tests, and the production build.

## Documentation

- [PROJECT.md](PROJECT.md): scope and product rules
- [ARCHITECTURE.md](ARCHITECTURE.md): system boundaries and code organization
- [DATABASE.md](DATABASE.md): data-model principles and migration policy
- [API.md](API.md): internal and external interface conventions
- [ROADMAP.md](ROADMAP.md): phased delivery plan
- [CHANGELOG.md](CHANGELOG.md): completed changes

## Security posture

The browser receives only the Supabase project URL and publishable key. Access control must be enforced by authenticated server checks and Row Level Security. Service-role, secret, and financial-provider tokens remain server-only. See [ARCHITECTURE.md](ARCHITECTURE.md) and [DATABASE.md](DATABASE.md).

Password recovery uses the stable production callback at `https://financial-intelligence-platform-nu.vercel.app/auth/callback`. Supabase Auth must use that domain as its Site URL and include the callback URL in its redirect allowlist.
