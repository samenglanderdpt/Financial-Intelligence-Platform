# Database

## Status

No financial tables or migrations exist in Phase 0. The schema is intentionally deferred to the Phase 1A review.

## Required conventions

- Every user-owned financial row contains `user_id`.
- Every table exposed through Supabase Data API has RLS enabled.
- Policies combine `TO authenticated` with an ownership predicate based on `(select auth.uid())`.
- Update policies include both `USING` and `WITH CHECK`.
- Authorization never depends on user-editable `user_metadata`.
- Views exposed to clients use `security_invoker = true`.
- Authoritative money values use integer minor units or fixed-precision Postgres decimals.
- Provider source records remain immutable; overrides are separate and auditable.
- Migrations are reproducible, reviewed, documented, and applied before generated types are refreshed.

## Planned domains

Profiles, institutions, connections, accounts, balance snapshots, transactions, overrides, categories, tags, merchants, transfers, imports, securities, holdings, investment transactions, assets, liabilities, recurring payments, goals, documents, flags, insights, evidence, and audit events.

## Migration workflow

Develop on an isolated database branch when available, run Supabase security and performance advisors, generate one clean migration per approved schema change, verify migration history, then regenerate TypeScript types.
