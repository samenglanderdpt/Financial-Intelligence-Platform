# Architecture

## Data flow

```text
Providers -> adapters -> normalization/validation -> Supabase ledger -> analytics -> UI/insights
```

Dashboard code must never consume Plaid or institution-specific schemas.

## Application layers

- `src/app`: routes, layouts, Server Components, and Server Actions
- `src/components`: reusable presentation components
- `src/lib/supabase`: browser, server, and proxy clients
- `src/lib/providers`: provider contracts and adapters (future phase)
- `src/lib/domain`: normalized types and financial rules (future phase)
- `src/lib/services`: imports, transfers, balances, and classification (future phase)
- `src/lib/analytics`: deterministic calculations (future phase)
- `src/lib/insights`: evidence packaging and explanations (future phase)

## Runtime boundaries

- Server Components perform authenticated reads directly.
- Server Actions perform internal mutations and re-check authorization.
- Route Handlers are reserved for provider callbacks, Plaid webhooks, and exports.
- Provider tokens and secret keys are server-only and must never use a `NEXT_PUBLIC_` prefix.
- The Supabase publishable key may be public because authorization is enforced with RLS.

## Authentication

Supabase SSR maintains cookie sessions. Next.js Proxy refreshes claims for protected routes, while each protected layout or mutation independently verifies identity. Public self-registration is not exposed.

## Deployment

GitHub is the source of truth. Pull requests run quality checks. Vercel deploys the application; Supabase migrations remain explicit, reviewed artifacts and are not automatically applied by a frontend deployment.
