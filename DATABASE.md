# Database

## Status

Phase 1A is applied to the connected Supabase project through two reproducible migrations.
The database contains 11 empty `public` tables with RLS enabled, explicit Data API grants,
audit triggers, and indexed composite ownership constraints. Generated TypeScript types are
stored at `src/types/database.generated.ts`.

## Phase 1A schema checkpoint

The first migration is intentionally limited to the trustworthy financial-data spine needed
by manual accounts and CSV imports. Investments, transfer matching, recurring payments,
documents, goals, liabilities, and AI evidence remain in later migrations so their models are
not frozen prematurely.

### Identity and ownership

| Table | Purpose | Important rules |
| --- | --- | --- |
| `profiles` | Application-owned extension of `auth.users` | Primary key is the Auth user ID. No role or authorization decision uses user-editable metadata. |
| `institutions` | User-managed financial institutions | Owned by `user_id`; normalized name is unique per user. |
| `provider_connections` | Connection metadata for manual, CSV, and future Plaid providers | Contains status and sync metadata only. Provider secrets never live in `public`. |

### Financial ledger

| Table | Purpose | Important rules |
| --- | --- | --- |
| `accounts` | Canonical account identity and current balance | Scope is `personal` or `business`; account numbers are represented only by `mask_last4`; provider IDs are unique within a connection. |
| `balance_snapshots` | Immutable point-in-time balance history | Money uses signed 64-bit minor units plus ISO currency code; one snapshot per account/source/time. |
| `transactions` | Immutable normalized financial facts | Positive means money enters an owned account; negative means money leaves it. Original provider payload and import provenance are preserved. |
| `transaction_overrides` | User classification layered over source facts | Category, merchant, scope, exclusion, notes, and review state are editable without mutating the source transaction. One current override per transaction. |
| `categories` | User-owned income and expense taxonomy | Parent categories must belong to the same user; seeded labels are configuration, not financial data. |

### Import provenance and audit

| Table | Purpose | Important rules |
| --- | --- | --- |
| `import_batches` | Atomic import lifecycle and rollback boundary | Stores checksum, parser version, counts, status, and rollback metadata. A checksum is unique per user/provider unless a deliberate re-import is supported later. |
| `import_source_rows` | Immutable source row and validation outcome | Stores row number, source data, normalized fingerprint, disposition, and error details. |
| `audit_events` | Append-only record of sensitive mutations | Authenticated users can read only their events. Client roles cannot update or delete them. Trigger functions live in a non-exposed schema. |

### Deliberately deferred

- Provider access tokens and webhook secrets: private schema in Phase 2, server-only access.
- Securities, holdings, lots, and investment transactions: Phase 3 after sample Fidelity data is reviewed.
- Transfer candidates and confirmed matches: Phase 4, after transaction normalization is validated.
- Assets, liabilities, recurring payments, goals, documents, flags, insights, and evidence:
  separate migrations when their workflows are implemented.

## Core invariants

- `user_id` is required on every user-owned row and references `auth.users(id)`.
- All authoritative primary keys are UUIDs; external provider identifiers are attributes, never primary keys.
- Authoritative money is stored as `bigint` minor units. Currency is a three-letter uppercase
  ISO 4217 code; no JavaScript floating-point value is authoritative.
- Transaction sign convention is provider-independent: inflow is positive and outflow is negative.
- Source transactions, balance snapshots, and import source rows are immutable after acceptance.
- A transaction source fingerprint is unique within its user/account/provider context for duplicate detection.
- Deletes use explicit lifecycle fields where financial history or provenance must be retained.
- Timestamps are `timestamptz` and stored in UTC; institution-local dates are retained separately where needed.

## Access model

Each exposed table receives explicit grants because Supabase no longer guarantees automatic
Data API exposure for new tables:

- `anon`: no financial-table privileges.
- `authenticated`: only the operations required by the application, always filtered by RLS.
- `service_role`: server-side operations only; the key is never exposed to the browser.

RLS policies use `(select auth.uid()) = user_id`. Insert policies use `WITH CHECK`; update
policies use both `USING` and `WITH CHECK`. Child-row policies also verify ownership through
their direct `user_id`, avoiding authorization joins where possible. Foreign keys and RLS do
not replace one another.

Append-only tables do not receive client update/delete grants or policies. Any privileged
audit trigger is placed in a non-exposed `private` schema, has a fixed `search_path`, and has
`EXECUTE` revoked from `public`, `anon`, and `authenticated`.

## Index strategy

- Index every foreign key used in joins or deletes.
- Lead user-facing query indexes with `user_id`.
- Transactions: `(user_id, posted_at desc)`, `(account_id, posted_at desc)`, and a unique
  source fingerprint constraint.
- Balances: `(account_id, captured_at desc)`.
- Imports: `(user_id, created_at desc)` and source rows by `(import_batch_id, row_number)`.
- Audit: `(user_id, occurred_at desc)`.

Indexes will be verified against actual query plans as workflows are added; speculative
analytics indexes are deferred.

## Migration verification

Completed checks:

1. Executed the full schema inside a rolled-back transaction before applying it.
2. Confirmed all 11 tables, RLS flags, grants, ownership constraints, and policies.
3. Confirmed anonymous denial, cross-user denial, and successful same-user writes.
4. Confirmed source transactions are immutable to authenticated clients.
5. Confirmed audit-event creation without client access to the trigger function.
6. Applied the verified migration and the advisor-driven composite-index migration.
7. Ran Supabase security and performance advisors; security has zero findings.
8. Generated TypeScript types from the applied schema.
9. Run repository quality checks before publishing every schema change.

## Phase 1B transaction import contract

`public.import_csv_transactions` accepts only authenticated requests, verifies that the target
account is active and owned by `auth.uid()`, limits each batch to 10,000 rows, and writes the batch,
source rows, normalized transactions, and row outcomes in one database transaction. A normalized
fingerprint unique to the user, account, and provider is the deterministic duplicate boundary.

`public.rollback_csv_import` accepts only an authenticated owner of a completed CSV batch. It removes
transaction overrides and transactions created by that batch, removes its source rows, and retains the
batch with `rolled_back` status, timestamp, and reason. Other transactions are not affected.

Both functions intentionally use `SECURITY DEFINER` because the immutable ledger tables do not expose
update/delete grants to authenticated clients. Their API surface is restricted by exact-signature
grants; anonymous and public execution are revoked; `search_path` is empty; each function checks
`auth.uid()` and row ownership before mutation. Supabase's generic
[`authenticated_security_definer_function_executable` warning](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable)
is reviewed and expected for these two RPC endpoints.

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
