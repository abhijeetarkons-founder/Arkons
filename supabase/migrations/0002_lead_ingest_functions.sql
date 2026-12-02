-- Lets the website save leads with the publishable key, guarded by a private ingest token.
-- Only the token's SHA-256 is stored. To rotate it: generate a new random token, put it in
-- LEADS_INGEST_TOKEN, and run
--   update private.ingest_tokens set token_sha256 = encode(sha256(convert_to('<new token>', 'UTF8')), 'hex') where name = 'website';
-- (The live project already has the website's hash; the placeholder below is for fresh projects.)

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.ingest_tokens (
  name text primary key,
  token_sha256 text not null,
  created_at timestamptz not null default now()
);
revoke all on private.ingest_tokens from public, anon, authenticated;

insert into private.ingest_tokens (name, token_sha256)
values ('website', 'REPLACE_WITH_SHA256_OF_LEADS_INGEST_TOKEN');

create or replace function private.valid_ingest_token(p_token text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.ingest_tokens
    where token_sha256 = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex')
  );
$$;
revoke all on function private.valid_ingest_token(text) from public, anon, authenticated;

create or replace function public.submit_lead(p_token text, p_lead jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.valid_ingest_token(p_token) then
    raise exception 'not authorised' using errcode = '42501';
  end if;
  if p_lead is null or jsonb_typeof(p_lead) <> 'object' or octet_length(p_lead::text) > 40000 then
    raise exception 'invalid lead' using errcode = '22023';
  end if;

  insert into public.leads (
    submission_id, dedupe_key, form_type, submitted_at, name, email, phone, phone_country,
    company, website, services, referral_source, message, challenge, preferred_date, preferred_time,
    consent, utm_source, utm_medium, utm_campaign, utm_term, utm_content, landing_page, page_url, attribution
  )
  select
    r.submission_id, r.dedupe_key, r.form_type, coalesce(r.submitted_at, now()), r.name, r.email, r.phone, r.phone_country,
    r.company, r.website, coalesce(r.services, '{}'), r.referral_source, r.message, r.challenge, r.preferred_date, r.preferred_time,
    r.consent, r.utm_source, r.utm_medium, r.utm_campaign, r.utm_term, r.utm_content, r.landing_page, r.page_url, coalesce(r.attribution, '{}')
  from jsonb_populate_record(null::public.leads, p_lead) as r;

  return 'saved';
exception
  when unique_violation then
    return 'duplicate';
end;
$$;

create or replace function public.record_lead_delivery(p_token text, p_submission_id uuid, p_delivery jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.valid_ingest_token(p_token) then
    raise exception 'not authorised' using errcode = '42501';
  end if;
  update public.leads set delivery = coalesce(p_delivery, '{}') where submission_id = p_submission_id;
end;
$$;

revoke all on function public.submit_lead(text, jsonb) from public;
revoke all on function public.record_lead_delivery(text, uuid, jsonb) from public;
grant execute on function public.submit_lead(text, jsonb) to anon, service_role;
grant execute on function public.record_lead_delivery(text, uuid, jsonb) to anon, service_role;
-- Signed-in users never need these
revoke execute on function public.submit_lead(text, jsonb) from authenticated;
revoke execute on function public.record_lead_delivery(text, uuid, jsonb) from authenticated;
-- Supabase's linter flags anon access to these SECURITY DEFINER functions. That is intended:
-- every call without the ingest token is rejected before anything is written.
