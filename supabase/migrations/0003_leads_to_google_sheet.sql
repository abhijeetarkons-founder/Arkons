-- Mirrors public.leads to a Google Sheet through an Apps Script web app (google-sheet/Code.gs).
-- The web app address and shared secret live in Supabase Vault, never in this file:
--   select vault.create_secret('<web app URL ending in /exec>', 'leads_sheet_url');
--   select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'leads_sheet_secret');
-- Code.gs holds only the SHA-256 of that secret:
--   select encode(sha256(convert_to(decrypted_secret, 'UTF8')), 'hex') from vault.decrypted_secrets where name = 'leads_sheet_secret';
-- Load or repair every row at any time with:
--   select private.sync_leads_to_sheet('-infinity');

create extension if not exists pg_net;
create extension if not exists pg_cron;

-- Posts one message to the sheet. Does nothing until both Vault values exist.
create or replace function private.post_to_leads_sheet(p_action text, p_rows jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_secret text;
begin
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'leads_sheet_url';
  select decrypted_secret into v_secret from vault.decrypted_secrets where name = 'leads_sheet_secret';
  if v_url is null or v_secret is null then
    return;
  end if;
  perform net.http_post(
    url := v_url,
    body := jsonb_build_object(
      'secret', v_secret,
      'action', p_action,
      -- Lets the sheet ignore a message that arrives after a newer one
      'seq', (extract(epoch from clock_timestamp()) * 1000)::bigint,
      'rows', p_rows
    ),
    timeout_milliseconds := 30000
  );
end;
$$;

-- A lead as the sheet shows it: every table column, plus the ad click IDs from attribution.
-- The latest visit's click ID is used, or the first visit's when the latest had none.
create or replace function private.lead_sheet_row(l public.leads)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select to_jsonb(l) || jsonb_build_object(
    'gclid', coalesce(l.attribution->'last'->>'gclid', l.attribution->'first'->>'gclid'),
    'fbclid', coalesce(l.attribution->'last'->>'fbclid', l.attribution->'first'->>'fbclid')
  );
$$;

create or replace function private.leads_sheet_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform private.post_to_leads_sheet('delete', jsonb_build_array(jsonb_build_object('id', old.id)));
  else
    perform private.post_to_leads_sheet('upsert', jsonb_build_array(private.lead_sheet_row(new)));
  end if;
  return null;
exception when others then
  -- The sheet is a copy: a problem here must never stop a lead from being saved
  raise warning 'leads sheet sync failed: %', sqlerrm;
  return null;
end;
$$;

create trigger leads_to_google_sheet
after insert or update or delete on public.leads
for each row execute function private.leads_sheet_trigger();

-- Re-sends leads in batches. Safe to repeat: the sheet updates rows by id.
create or replace function private.sync_leads_to_sheet(p_since timestamptz)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_batch record;
  v_total integer := 0;
begin
  for v_batch in
    select jsonb_agg(private.lead_sheet_row(n.l) order by (n.l).id) as rows, count(*)::int as n
    from (
      select l, (row_number() over (order by l.id) - 1) / 100 as batch
      from public.leads l
      where l.submitted_at >= p_since
    ) n
    group by n.batch
    order by n.batch
  loop
    perform private.post_to_leads_sheet('upsert', v_batch.rows);
    v_total := v_total + v_batch.n;
  end loop;
  return v_total;
end;
$$;

revoke all on function private.post_to_leads_sheet(text, jsonb) from public, anon, authenticated;
revoke all on function private.lead_sheet_row(public.leads) from public, anon, authenticated;
revoke all on function private.leads_sheet_trigger() from public, anon, authenticated;
revoke all on function private.sync_leads_to_sheet(timestamptz) from public, anon, authenticated;

-- Hourly safety net for messages the sheet missed
select cron.schedule('leads-sheet-resync', '17 * * * *', $$select private.sync_leads_to_sheet(now() - interval '3 days')$$);
