begin;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create type public.financial_scope as enum ('personal', 'business');
create type public.provider_kind as enum ('manual', 'csv', 'plaid');
create type public.connection_status as enum ('active', 'error', 'disconnected', 'reauthorization_required');
create type public.account_kind as enum ('checking', 'savings', 'credit_card', 'brokerage', 'retirement', 'cash', 'other');
create type public.import_status as enum ('pending', 'processing', 'completed', 'failed', 'rolled_back');
create type public.import_row_disposition as enum ('pending', 'accepted', 'duplicate', 'rejected');
create type public.review_status as enum ('unreviewed', 'reviewed', 'flagged');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.institutions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(btrim(name)) between 1 and 120),
  normalized_name text generated always as (lower(btrim(name))) stored,
  website_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  unique (user_id, normalized_name)
);

create table public.provider_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  institution_id uuid,
  provider public.provider_kind not null,
  external_connection_id text,
  status public.connection_status not null default 'active',
  last_synced_at timestamptz,
  sync_cursor text,
  error_code text,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  constraint provider_connections_institution_owner_fk
    foreign key (institution_id, user_id) references public.institutions(id, user_id) on delete restrict,
  constraint provider_connections_external_id_unique
    unique nulls not distinct (user_id, provider, external_connection_id)
);

create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  institution_id uuid,
  provider_connection_id uuid,
  name text not null check (length(btrim(name)) between 1 and 120),
  official_name text,
  account_kind public.account_kind not null,
  scope public.financial_scope not null,
  currency_code text not null default 'USD' check (currency_code ~ '^[A-Z]{3}$'),
  mask_last4 text check (mask_last4 is null or mask_last4 ~ '^[0-9A-Za-z]{2,4}$'),
  external_account_id text,
  current_balance_minor bigint,
  available_balance_minor bigint,
  credit_limit_minor bigint check (credit_limit_minor is null or credit_limit_minor >= 0),
  is_active boolean not null default true,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  constraint accounts_institution_owner_fk
    foreign key (institution_id, user_id) references public.institutions(id, user_id) on delete restrict,
  constraint accounts_connection_owner_fk
    foreign key (provider_connection_id, user_id) references public.provider_connections(id, user_id) on delete restrict,
  constraint accounts_external_id_unique
    unique nulls not distinct (user_id, provider_connection_id, external_account_id)
);

create table public.balance_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null,
  current_balance_minor bigint not null,
  available_balance_minor bigint,
  credit_limit_minor bigint check (credit_limit_minor is null or credit_limit_minor >= 0),
  currency_code text not null default 'USD' check (currency_code ~ '^[A-Z]{3}$'),
  captured_at timestamptz not null,
  source public.provider_kind not null,
  created_at timestamptz not null default now(),
  constraint balance_snapshots_account_owner_fk
    foreign key (account_id, user_id) references public.accounts(id, user_id) on delete restrict,
  unique (account_id, source, captured_at)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  parent_id uuid,
  name text not null check (length(btrim(name)) between 1 and 80),
  normalized_name text generated always as (lower(btrim(name))) stored,
  category_type text not null check (category_type in ('income', 'expense', 'transfer')),
  color text check (color is null or color ~ '^#[0-9A-Fa-f]{6}$'),
  icon text,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  unique nulls not distinct (user_id, parent_id, category_type, normalized_name),
  constraint categories_parent_owner_fk
    foreign key (parent_id, user_id) references public.categories(id, user_id) on delete restrict,
  constraint categories_not_self_parent check (parent_id is null or parent_id <> id)
);

create table public.import_batches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider_connection_id uuid,
  provider public.provider_kind not null,
  source_filename text,
  file_checksum text check (file_checksum is null or file_checksum ~ '^[0-9a-f]{64}$'),
  parser_version text not null,
  status public.import_status not null default 'pending',
  total_rows integer not null default 0 check (total_rows >= 0),
  accepted_rows integer not null default 0 check (accepted_rows >= 0),
  duplicate_rows integer not null default 0 check (duplicate_rows >= 0),
  rejected_rows integer not null default 0 check (rejected_rows >= 0),
  started_at timestamptz,
  completed_at timestamptz,
  rolled_back_at timestamptz,
  rollback_reason text,
  created_at timestamptz not null default now(),
  unique (id, user_id),
  constraint import_batches_connection_owner_fk
    foreign key (provider_connection_id, user_id) references public.provider_connections(id, user_id) on delete restrict,
  constraint import_batches_counts_valid check (accepted_rows + duplicate_rows + rejected_rows <= total_rows),
  constraint import_batches_checksum_unique unique nulls not distinct (user_id, provider, file_checksum)
);

create table public.import_source_rows (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  import_batch_id uuid not null,
  row_number integer not null check (row_number > 0),
  source_data jsonb not null,
  normalized_fingerprint text,
  disposition public.import_row_disposition not null default 'pending',
  error_code text,
  error_message text,
  created_at timestamptz not null default now(),
  constraint import_source_rows_batch_owner_fk
    foreign key (import_batch_id, user_id) references public.import_batches(id, user_id) on delete cascade,
  unique (id, user_id),
  unique (import_batch_id, row_number)
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null,
  import_batch_id uuid,
  import_source_row_id uuid,
  provider public.provider_kind not null,
  external_transaction_id text,
  source_fingerprint text not null check (length(source_fingerprint) >= 16),
  amount_minor bigint not null check (amount_minor <> 0),
  currency_code text not null default 'USD' check (currency_code ~ '^[A-Z]{3}$'),
  transaction_date date not null,
  authorized_at timestamptz,
  posted_at timestamptz,
  description text not null check (length(btrim(description)) > 0),
  merchant_name text,
  is_pending boolean not null default false,
  source_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint transactions_account_owner_fk
    foreign key (account_id, user_id) references public.accounts(id, user_id) on delete restrict,
  constraint transactions_batch_owner_fk
    foreign key (import_batch_id, user_id) references public.import_batches(id, user_id) on delete restrict,
  constraint transactions_source_row_owner_fk
    foreign key (import_source_row_id, user_id) references public.import_source_rows(id, user_id) on delete restrict,
  unique (id, user_id),
  unique (user_id, account_id, provider, source_fingerprint),
  unique nulls not distinct (user_id, account_id, provider, external_transaction_id)
);

create table public.transaction_overrides (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  transaction_id uuid not null,
  category_id uuid,
  merchant_name text,
  scope public.financial_scope,
  is_excluded boolean not null default false,
  exclusion_reason text,
  notes text,
  review_status public.review_status not null default 'unreviewed',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint transaction_overrides_transaction_owner_fk
    foreign key (transaction_id, user_id) references public.transactions(id, user_id) on delete cascade,
  constraint transaction_overrides_category_owner_fk
    foreign key (category_id, user_id) references public.categories(id, user_id) on delete restrict,
  unique (transaction_id)
);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_table text not null,
  entity_id uuid,
  old_values jsonb,
  new_values jsonb,
  request_id text,
  occurred_at timestamptz not null default now()
);

create index institutions_user_id_idx on public.institutions(user_id);
create index provider_connections_user_updated_idx on public.provider_connections(user_id, updated_at desc);
create index provider_connections_institution_id_idx on public.provider_connections(institution_id);
create index accounts_user_active_idx on public.accounts(user_id, is_active);
create index accounts_institution_id_idx on public.accounts(institution_id);
create index accounts_provider_connection_id_idx on public.accounts(provider_connection_id);
create index balance_snapshots_user_id_idx on public.balance_snapshots(user_id);
create index balance_snapshots_account_captured_idx on public.balance_snapshots(account_id, captured_at desc);
create index categories_user_type_idx on public.categories(user_id, category_type, is_archived);
create index categories_parent_id_idx on public.categories(parent_id);
create index import_batches_user_created_idx on public.import_batches(user_id, created_at desc);
create index import_batches_provider_connection_id_idx on public.import_batches(provider_connection_id);
create index import_source_rows_user_id_idx on public.import_source_rows(user_id);
create index import_source_rows_batch_row_idx on public.import_source_rows(import_batch_id, row_number);
create index transactions_user_posted_idx on public.transactions(user_id, posted_at desc);
create index transactions_account_posted_idx on public.transactions(account_id, posted_at desc);
create index transactions_import_batch_id_idx on public.transactions(import_batch_id);
create index transactions_import_source_row_id_idx on public.transactions(import_source_row_id);
create index transaction_overrides_user_id_idx on public.transaction_overrides(user_id);
create index transaction_overrides_category_id_idx on public.transaction_overrides(category_id);
create index audit_events_user_occurred_idx on public.audit_events(user_id, occurred_at desc);
create index audit_events_actor_user_id_idx on public.audit_events(actor_user_id);

create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function private.capture_audit_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  affected_user_id uuid;
  affected_id uuid;
begin
  affected_user_id := coalesce(new.user_id, old.user_id);
  affected_id := coalesce(new.id, old.id);

  insert into public.audit_events (
    user_id,
    actor_user_id,
    action,
    entity_table,
    entity_id,
    old_values,
    new_values,
    request_id
  ) values (
    affected_user_id,
    (select auth.uid()),
    lower(tg_op),
    tg_table_name,
    affected_id,
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) else null end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) else null end,
    nullif(current_setting('request.headers', true)::jsonb ->> 'x-request-id', '')
  );

  return coalesce(new, old);
end;
$$;

create or replace function private.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'display_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function private.set_updated_at() from public, anon, authenticated;
revoke all on function private.capture_audit_event() from public, anon, authenticated;
revoke all on function private.create_profile_for_new_user() from public, anon, authenticated;

create trigger profiles_set_updated_at before update on public.profiles
for each row execute function private.set_updated_at();
create trigger institutions_set_updated_at before update on public.institutions
for each row execute function private.set_updated_at();
create trigger provider_connections_set_updated_at before update on public.provider_connections
for each row execute function private.set_updated_at();
create trigger accounts_set_updated_at before update on public.accounts
for each row execute function private.set_updated_at();
create trigger categories_set_updated_at before update on public.categories
for each row execute function private.set_updated_at();
create trigger transaction_overrides_set_updated_at before update on public.transaction_overrides
for each row execute function private.set_updated_at();

create trigger institutions_audit after insert or update or delete on public.institutions
for each row execute function private.capture_audit_event();
create trigger provider_connections_audit after insert or update or delete on public.provider_connections
for each row execute function private.capture_audit_event();
create trigger accounts_audit after insert or update or delete on public.accounts
for each row execute function private.capture_audit_event();
create trigger categories_audit after insert or update or delete on public.categories
for each row execute function private.capture_audit_event();
create trigger transaction_overrides_audit after insert or update or delete on public.transaction_overrides
for each row execute function private.capture_audit_event();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function private.create_profile_for_new_user();

insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.institutions enable row level security;
alter table public.provider_connections enable row level security;
alter table public.accounts enable row level security;
alter table public.balance_snapshots enable row level security;
alter table public.categories enable row level security;
alter table public.import_batches enable row level security;
alter table public.import_source_rows enable row level security;
alter table public.transactions enable row level security;
alter table public.transaction_overrides enable row level security;
alter table public.audit_events enable row level security;

create policy profiles_select_own on public.profiles for select to authenticated
using ((select auth.uid()) = id);
create policy profiles_update_own on public.profiles for update to authenticated
using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy institutions_all_own on public.institutions for all to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy provider_connections_all_own on public.provider_connections for all to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy accounts_all_own on public.accounts for all to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy categories_all_own on public.categories for all to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy transaction_overrides_all_own on public.transaction_overrides for all to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy balance_snapshots_select_own on public.balance_snapshots for select to authenticated
using ((select auth.uid()) = user_id);
create policy balance_snapshots_insert_own on public.balance_snapshots for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy import_batches_select_own on public.import_batches for select to authenticated
using ((select auth.uid()) = user_id);
create policy import_batches_insert_own on public.import_batches for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy import_source_rows_select_own on public.import_source_rows for select to authenticated
using ((select auth.uid()) = user_id);
create policy import_source_rows_insert_own on public.import_source_rows for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy transactions_select_own on public.transactions for select to authenticated
using ((select auth.uid()) = user_id);
create policy transactions_insert_own on public.transactions for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy audit_events_select_own on public.audit_events for select to authenticated
using ((select auth.uid()) = user_id);

revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;

revoke all on public.profiles, public.institutions, public.provider_connections, public.accounts,
  public.balance_snapshots, public.categories, public.import_batches, public.import_source_rows,
  public.transactions, public.transaction_overrides, public.audit_events from authenticated;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.institutions, public.provider_connections,
  public.accounts, public.categories, public.transaction_overrides to authenticated;
grant select, insert on public.balance_snapshots, public.import_batches, public.import_source_rows,
  public.transactions to authenticated;
grant select on public.audit_events to authenticated;

grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

comment on column public.transactions.amount_minor is
  'Normalized signed amount in currency minor units: positive is inflow, negative is outflow.';
comment on table public.transactions is
  'Immutable normalized financial facts. User edits belong in transaction_overrides.';
comment on table public.audit_events is
  'Append-only audit history generated by database triggers.';

commit;
