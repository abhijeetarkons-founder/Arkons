create table public.leads (
  id bigint generated always as identity primary key,
  submission_id uuid not null unique,
  dedupe_key text not null unique,
  form_type text not null check (form_type in ('contact', 'consultation')),
  submitted_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text not null,
  phone_country text not null,
  company text,
  website text,
  services text[] not null default '{}',
  referral_source text,
  message text,
  challenge text,
  preferred_date date,
  preferred_time text,
  consent boolean not null check (consent),
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_term text,
  utm_content text,
  landing_page text,
  page_url text,
  attribution jsonb not null default '{}',
  delivery jsonb not null default '{"status":"pending"}',
  status text not null default 'new'
);

create index leads_submitted_at_idx on public.leads (submitted_at desc);

-- No policies on purpose: only the server's service-role key can read or write.
alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;
grant select, insert, update on public.leads to service_role;
