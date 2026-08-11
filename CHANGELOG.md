# Changelog

## Unreleased

- Added a secure password-reset request, PKCE callback, and session-gated password update flow.
- Bound recovery links to the stable production Vercel domain instead of localhost.

### Phase 1B

- Added manual institution and account creation with masked account identifiers and opening balance snapshots.
- Added transaction CSV parsing, column mapping, sign normalization, validation, preview, deterministic fingerprints, duplicate detection, import history, and atomic rollback.
- Added account, import, and transaction screens plus live overview balance summaries.
- Added transaction-safe database RPCs with explicit authentication and ownership checks.

### Phase 1A

- Added the proposed core financial schema, ownership rules, explicit Data API grant model,
  RLS policies, audit logging, generated TypeScript types, and migration verification.
- Added composite ownership indexes identified by the Supabase performance advisor.
- Applied both Phase 1A migrations to the connected Supabase project.

### Added

- Next.js 16.3 application foundation with React 19, Tailwind CSS 4, and strict TypeScript.
- Supabase browser/server clients and cookie-refresh proxy using publishable-key configuration.
- Password sign-in page with no public signup flow.
- Authenticated dashboard shell and placeholder navigation.
- Zod environment validation and reusable shadcn-compatible class utility.
- Lint, type-check, test, build, and GitHub Actions checks.
- Architecture, database, API, roadmap, and project documentation.

### Security

- Private pages verify Supabase claims server-side.
- Financial tables and sample data are intentionally absent pending schema approval.
