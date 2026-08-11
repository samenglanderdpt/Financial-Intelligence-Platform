begin;

create index accounts_connection_owner_fk_idx
  on public.accounts(provider_connection_id, user_id);
create index accounts_institution_owner_fk_idx
  on public.accounts(institution_id, user_id);
create index balance_snapshots_account_owner_fk_idx
  on public.balance_snapshots(account_id, user_id);
create index categories_parent_owner_fk_idx
  on public.categories(parent_id, user_id);
create index import_batches_connection_owner_fk_idx
  on public.import_batches(provider_connection_id, user_id);
create index import_source_rows_batch_owner_fk_idx
  on public.import_source_rows(import_batch_id, user_id);
create index provider_connections_institution_owner_fk_idx
  on public.provider_connections(institution_id, user_id);
create index transaction_overrides_category_owner_fk_idx
  on public.transaction_overrides(category_id, user_id);
create index transaction_overrides_transaction_owner_fk_idx
  on public.transaction_overrides(transaction_id, user_id);
create index transactions_account_owner_fk_idx
  on public.transactions(account_id, user_id);
create index transactions_batch_owner_fk_idx
  on public.transactions(import_batch_id, user_id);
create index transactions_source_row_owner_fk_idx
  on public.transactions(import_source_row_id, user_id);

commit;
