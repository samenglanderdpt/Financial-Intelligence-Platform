begin;

create or replace function public.import_csv_transactions(
  p_account_id uuid,
  p_source_filename text,
  p_file_checksum text,
  p_rows jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := (select auth.uid());
  batch_id uuid;
  source_row_id uuid;
  item jsonb;
  accepted_count integer := 0;
  duplicate_count integer := 0;
  rejected_count integer := 0;
begin
  if caller_id is null then raise exception 'Authentication required'; end if;
  if p_file_checksum !~ '^[0-9a-f]{64}$' then raise exception 'Invalid file checksum'; end if;
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) > 10000 then
    raise exception 'Import must contain an array of at most 10,000 rows';
  end if;
  if not exists (select 1 from public.accounts where id = p_account_id and user_id = caller_id and is_active) then
    raise exception 'Account not found';
  end if;

  insert into public.import_batches (
    user_id, provider, source_filename, file_checksum, parser_version, status,
    total_rows, started_at
  ) values (
    caller_id, 'csv', left(p_source_filename, 255), p_file_checksum, 'transactions-v1',
    'processing', jsonb_array_length(p_rows), now()
  ) returning id into batch_id;

  for item in select value from jsonb_array_elements(p_rows)
  loop
    insert into public.import_source_rows (
      user_id, import_batch_id, row_number, source_data, normalized_fingerprint,
      disposition, error_code, error_message
    ) values (
      caller_id, batch_id, (item ->> 'rowNumber')::integer, coalesce(item -> 'sourceData', '{}'::jsonb),
      item ->> 'fingerprint',
      case when item ->> 'errorCode' is not null then 'rejected'::public.import_row_disposition else 'pending'::public.import_row_disposition end,
      item ->> 'errorCode', item ->> 'errorMessage'
    ) returning id into source_row_id;

    if item ->> 'errorCode' is not null then
      rejected_count := rejected_count + 1;
      continue;
    end if;

    begin
      insert into public.transactions (
        user_id, account_id, import_batch_id, import_source_row_id, provider,
        source_fingerprint, amount_minor, currency_code, transaction_date,
        description, merchant_name, source_payload
      ) values (
        caller_id, p_account_id, batch_id, source_row_id, 'csv', item ->> 'fingerprint',
        (item ->> 'amountMinor')::bigint, 'USD', (item ->> 'transactionDate')::date,
        item ->> 'description', nullif(item ->> 'merchantName', ''), coalesce(item -> 'sourceData', '{}'::jsonb)
      );
      update public.import_source_rows set disposition = 'accepted' where id = source_row_id;
      accepted_count := accepted_count + 1;
    exception when unique_violation then
      update public.import_source_rows set disposition = 'duplicate', error_code = 'duplicate_transaction',
        error_message = 'A transaction with the same normalized fingerprint already exists.' where id = source_row_id;
      duplicate_count := duplicate_count + 1;
    end;
  end loop;

  update public.import_batches set status = 'completed', accepted_rows = accepted_count,
    duplicate_rows = duplicate_count, rejected_rows = rejected_count, completed_at = now()
  where id = batch_id;

  return jsonb_build_object('batchId', batch_id, 'accepted', accepted_count,
    'duplicates', duplicate_count, 'rejected', rejected_count);
exception when unique_violation then
  raise exception 'This exact CSV file was already imported';
end;
$$;

create or replace function public.rollback_csv_import(p_batch_id uuid, p_reason text default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := (select auth.uid());
  removed_count integer;
begin
  if caller_id is null then raise exception 'Authentication required'; end if;
  if not exists (
    select 1 from public.import_batches
    where id = p_batch_id and user_id = caller_id and provider = 'csv' and status = 'completed'
  ) then raise exception 'Completed CSV import not found'; end if;

  delete from public.transaction_overrides where user_id = caller_id and transaction_id in (
    select id from public.transactions where import_batch_id = p_batch_id and user_id = caller_id
  );
  delete from public.transactions where import_batch_id = p_batch_id and user_id = caller_id;
  get diagnostics removed_count = row_count;
  delete from public.import_source_rows where import_batch_id = p_batch_id and user_id = caller_id;
  update public.import_batches set status = 'rolled_back', rolled_back_at = now(),
    rollback_reason = nullif(left(btrim(p_reason), 500), '') where id = p_batch_id;
  return removed_count;
end;
$$;

revoke all on function public.import_csv_transactions(uuid, text, text, jsonb) from public, anon;
revoke all on function public.rollback_csv_import(uuid, text) from public, anon;
grant execute on function public.import_csv_transactions(uuid, text, text, jsonb) to authenticated;
grant execute on function public.rollback_csv_import(uuid, text) to authenticated;
grant execute on function public.import_csv_transactions(uuid, text, text, jsonb) to service_role;
grant execute on function public.rollback_csv_import(uuid, text) to service_role;

comment on function public.import_csv_transactions(uuid, text, text, jsonb) is
  'Atomically imports normalized CSV transaction rows for the authenticated owner.';
comment on function public.rollback_csv_import(uuid, text) is
  'Atomically removes transactions created by one owned CSV batch and retains its audit boundary.';

commit;
