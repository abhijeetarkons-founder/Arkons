-- Lets the Google Sheet send edits back to Supabase, and fetch recent leads itself.
-- The sheet holds its own token (made and delivered by private.connect_leads_sheet), so it
-- cannot add leads and the website's token cannot edit them.

-- The website token check now matches only the website's token
create or replace function private.valid_ingest_token(p_token text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.ingest_tokens
    where name = 'website'
      and token_sha256 = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex')
  );
$$;

create or replace function private.valid_sheet_token(p_token text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.ingest_tokens
    where name = 'sheet'
      and token_sha256 = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex')
  );
$$;

-- Makes a new sheet token, keeps only its fingerprint, and sends the token to the sheet's script.
-- Run again at any time to replace the token.
create or replace function private.connect_leads_sheet(p_api_url text, p_publishable_key text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  insert into private.ingest_tokens (name, token_sha256)
  values ('sheet', encode(sha256(convert_to(v_token, 'UTF8')), 'hex'))
  on conflict (name) do update set token_sha256 = excluded.token_sha256, created_at = now();
  perform private.post_to_leads_sheet('connect', jsonb_build_array(
    jsonb_build_object('url', p_api_url, 'key', p_publishable_key, 'token', v_token)));
end;
$$;

-- Applies one lead's edits. Unknown and system columns are ignored.
create or replace function private.apply_lead_edit(p_id bigint, p_changes jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  c jsonb;
  v_phone text;
  v_digits text;
begin
  -- Trim every value; an emptied cell becomes null
  select coalesce(jsonb_object_agg(key, nullif(btrim(value), '')), '{}') into c
  from jsonb_each_text(p_changes)
  where key in ('name', 'email', 'phone', 'company', 'website', 'services', 'referral_source',
                'message', 'challenge', 'preferred_date', 'preferred_time', 'status');
  if c = '{}' then return; end if;

  if exists (select 1 from jsonb_each_text(c) where length(value) > 5000) then
    raise exception 'That text is too long.';
  end if;
  if (c ? 'name' and c->>'name' is null) or (c ? 'status' and c->>'status' is null) then
    raise exception 'Name and status cannot be empty.';
  end if;
  if c ? 'email' and coalesce(c->>'email', '') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'That is not a valid email address.';
  end if;
  if c ? 'phone' then
    v_digits := regexp_replace(coalesce(c->>'phone', ''), '\D', '', 'g');
    -- Sheets drops the + from typed numbers; a bare 10-digit number is Indian
    v_phone := case when length(v_digits) = 10 and c->>'phone' not like '+%' then '+91' || v_digits else '+' || v_digits end;
    if v_phone !~ '^\+[1-9]\d{7,14}$' then
      raise exception 'That is not a valid phone number.';
    end if;
  end if;
  if c->>'preferred_date' is not null and c->>'preferred_date' !~ '^\d{4}-\d{2}-\d{2}$' then
    raise exception 'Write the date as YYYY-MM-DD, for example 2026-12-31.';
  end if;

  -- The sheet already shows this edit, so the trigger must not send it back
  perform set_config('arkons.from_sheet', 'on', true);
  update public.leads l set
    name = case when c ? 'name' then c->>'name' else l.name end,
    email = case when c ? 'email' then c->>'email' else l.email end,
    phone = coalesce(v_phone, l.phone),
    company = case when c ? 'company' then c->>'company' else l.company end,
    website = case when c ? 'website' then c->>'website' else l.website end,
    services = case when c ? 'services' then
        array(select btrim(s) from unnest(string_to_array(coalesce(c->>'services', ''), ',')) s where btrim(s) <> '')
      else l.services end,
    referral_source = case when c ? 'referral_source' then c->>'referral_source' else l.referral_source end,
    message = case when c ? 'message' then c->>'message' else l.message end,
    challenge = case when c ? 'challenge' then c->>'challenge' else l.challenge end,
    preferred_date = case when c ? 'preferred_date' then (c->>'preferred_date')::date else l.preferred_date end,
    preferred_time = case when c ? 'preferred_time' then c->>'preferred_time' else l.preferred_time end,
    status = case when c ? 'status' then c->>'status' else l.status end
  where l.id = p_id;
  perform set_config('arkons.from_sheet', 'off', true);
end;
$$;

-- p_edits: [{ "id": 12, "changes": { "status": "contacted" } }, ...]
-- Returns, per edit, whether it was saved and the lead as it now stands.
create or replace function public.update_leads_from_sheet(p_token text, p_edits jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_edit jsonb;
  v_error text;
  v_row jsonb;
  v_out jsonb := '[]';
begin
  if not private.valid_sheet_token(p_token) then
    raise exception 'not authorised' using errcode = '42501';
  end if;
  if jsonb_typeof(p_edits) is distinct from 'array' or jsonb_array_length(p_edits) > 200 then
    raise exception 'invalid edits' using errcode = '22023';
  end if;

  for v_edit in select value from jsonb_array_elements(p_edits) loop
    v_error := null;
    begin
      perform private.apply_lead_edit((v_edit->>'id')::bigint, v_edit->'changes');
    exception when others then
      v_error := sqlerrm;
    end;
    select private.lead_sheet_row(l) into v_row from public.leads l where l.id = (v_edit->>'id')::bigint;
    if v_row is null then
      v_error := 'This lead no longer exists in Supabase.';
    end if;
    v_out := v_out || jsonb_build_object('id', v_edit->'id', 'ok', v_error is null, 'error', v_error, 'row', v_row);
  end loop;
  return v_out;
end;
$$;

-- The sheet calls this every hour to pick up anything it missed
create or replace function public.recent_leads_for_sheet(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.valid_sheet_token(p_token) then
    raise exception 'not authorised' using errcode = '42501';
  end if;
  return (
    select coalesce(jsonb_agg(private.lead_sheet_row(l) order by l.id), '[]')
    from public.leads l
    where l.submitted_at >= now() - interval '7 days'
  );
end;
$$;

create or replace function private.leads_sheet_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if current_setting('arkons.from_sheet', true) = 'on' then
    return null;
  end if;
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

revoke all on function private.valid_sheet_token(text) from public, anon, authenticated;
revoke all on function private.connect_leads_sheet(text, text) from public, anon, authenticated;
revoke all on function private.apply_lead_edit(bigint, jsonb) from public, anon, authenticated;
revoke all on function public.update_leads_from_sheet(text, jsonb) from public, authenticated;
revoke all on function public.recent_leads_for_sheet(text) from public, authenticated;
grant execute on function public.update_leads_from_sheet(text, jsonb) to anon;
grant execute on function public.recent_leads_for_sheet(text) to anon;
