-- Adds gbraid (Google Ads click ID for iPhone and iPad visits) to the leads sheet, after fbclid.
-- Like gclid and fbclid, it comes from the visit details stored in attribution: the latest visit's
-- value, or the first visit's when the latest had none.
create or replace function private.lead_sheet_row(l public.leads)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select to_jsonb(l) || jsonb_build_object(
    'gclid', coalesce(l.attribution->'last'->>'gclid', l.attribution->'first'->>'gclid'),
    'fbclid', coalesce(l.attribution->'last'->>'fbclid', l.attribution->'first'->>'fbclid'),
    'gbraid', coalesce(l.attribution->'last'->>'gbraid', l.attribution->'first'->>'gbraid')
  );
$$;
