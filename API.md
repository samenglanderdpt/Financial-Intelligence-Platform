# API

## Current surface

No public external API is exposed. Authentication uses Supabase clients and internal Next.js Server Actions.

### Database RPCs

| Function | Caller | Purpose |
| --- | --- | --- |
| `import_csv_transactions` | Authenticated user | Atomically records an owned account's validated CSV batch and normalized transactions. |
| `rollback_csv_import` | Authenticated user | Atomically reverses one owned completed CSV import while retaining the batch audit boundary. |

Both functions re-check identity and ownership in Postgres. They are not anonymous endpoints.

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
