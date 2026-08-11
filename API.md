# API

## Current surface

Phase 0 exposes no public financial API. Authentication uses Supabase clients and internal Next.js Server Actions.

## Conventions

- Server Components read internal data directly through authenticated repositories.
- Server Actions handle UI mutations and validate input with Zod.
- Route Handlers are used only when an HTTP boundary is required.
- Plaid webhooks will verify authenticity, acknowledge quickly, and enqueue idempotent sync work.
- Provider responses are transformed before reaching domain or UI code.
- Errors returned to clients are safe and generic; diagnostic detail stays server-side.
- Export endpoints require authentication, explicit scope, and audit events.

## Planned provider contract

`FinancialProvider` will describe connection status, account sync, transaction sync, holdings sync, and provider-specific cursor/continuation behavior without leaking external schemas.
