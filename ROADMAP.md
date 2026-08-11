# Roadmap

## Phase 0 — Foundation

- [x] Next.js 16.3, React 19, TypeScript, Tailwind
- [x] Supabase SSR utilities and protected shell
- [x] Environment validation
- [x] Quality-check workflow
- [x] Required project documentation
- [ ] Verify Vercel environment variables and deployed authenticated shell

## Phase 1A — Authentication and data model

Status: core schema, RLS, audit logging, generated types, and database verification complete.

Authentication policy, core migrations, RLS, audit logging, generated types, and category seeds. Requires separate approval.

## Phase 1B — Accounts and CSV imports

Status: implemented and applied for manual institutions/accounts and transaction CSV files.

Includes mapping, validation, sign normalization, deterministic duplicate detection, atomic import,
row-level outcomes, import history, and rollback. Holdings, investment transactions, assets, and
liabilities remain deferred because their domain schemas are not yet approved.

## Phase 1C — Usable dashboard

Scope selector, account and transaction views, deterministic summaries, charts, and freshness indicators.

## Phase 2 — Plaid

Link, token exchange, Transaction Sync, reconciliation, webhooks, cursors, retries, and institution coverage tests.

## Phase 3 — Investments

Securities, holdings, cost basis, investment activity, allocation, and contribution-adjusted performance.

## Phase 4 — Transfers, business analytics, debt, and reports

Transfer matching/review, business metrics, payoff models, and exports.

## Phase 5 — Evidence-backed insights

Deterministic calculations, cited explanations, comparisons, recurring analysis, and read-only financial chat.
