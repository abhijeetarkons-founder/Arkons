# Arkons website

Next.js, TypeScript, Tailwind CSS. Typeface: General Sans (Indian Type Foundry, ITF Free Font License, in `public/fonts`).

    npm install
    npm run dev        # http://localhost:3000
    npm run build
    npm run start

## Hosting on Hostinger (or any host with an older glibc)

Next.js's native compiler needs glibc 2.30, which some build servers lack. The project is set up so this does not matter:

- `next.config.mjs` is plain JavaScript, so nothing has to be compiled before the build starts.
- `@next/swc-wasm-nodejs` (pinned to the same version as `next`) is installed, and `scripts/prepare-swc-wasm.mjs` runs after `npm install` to put it where Next.js looks, so no compiler is downloaded during the build.
- `npm run build` uses webpack (`next build --webpack`), which works with the WebAssembly compiler. Turbopack does not; `npm run build:turbo` is there for machines with a modern glibc.

When upgrading Next.js, upgrade `@next/swc-wasm-nodejs` to the exact same version.

Hostinger settings: Node.js 22.x, build command `npm run build`, start command `npm start`. Add the environment variables listed under "Before launch".

## Pages

Home, Who We Are, About Us, Services, eight service pages, Contact Us (call back form), Consultation (consultation request form), Privacy Policy, Terms & Conditions. Old URLs (`/solutions`, `/approach`, earlier service slugs) redirect permanently.

## Before launch

1. **Founder and business details:** fill in `src/lib/site.ts`: founder name, contact email, phone, address, social URLs, legal entity. Until then they show as marked placeholders.
2. **Selected work:** add the business challenge in `src/lib/content.ts` (`work.challenge`) once confirmed. It stays hidden while null.
3. **Database (done):** Supabase project "Arkons Website" (Mumbai, ref `xzalwhblzyeduhzvhpkp`) has the `leads` table and the token-protected `submit_lead` / `record_lead_delivery` functions (`supabase/migrations/`). Locally the values are in `.env.local`. **When deploying, copy `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `LEADS_INGEST_TOKEN` from `.env.local` into your host's environment settings.** Alternatively set `SUPABASE_SERVICE_ROLE_KEY` (the secret key) and the site writes to the table directly. Without either, production refuses submissions with a clear error instead of losing them. View leads in the Supabase dashboard under Table Editor → `leads`.
4. **Email:** verify a sending domain in Resend and set `RESEND_API_KEY`, `LEADS_FROM_EMAIL`, `LEADS_NOTIFY_EMAIL`.
5. **CRM:** set `CRM_WEBHOOK_URL` and `CRM_WEBHOOK_SECRET`. Payload: `{ "type": "lead.created", "data": { formType, name, email, ... } }`, signed with `X-Arkons-Signature: sha256=HMAC_SHA256(secret, timestamp + "." + body)` and `X-Arkons-Timestamp`.
6. **Calendar:** if you use Calendly, Cal.com or a Google booking page, set `NEXT_PUBLIC_BOOKING_URL`. The Consultation page then offers it next to the request form.
7. **Analytics:** set `NEXT_PUBLIC_GTM_ID` (or `NEXT_PUBLIC_GA4_ID` without GTM) and `NEXT_PUBLIC_META_PIXEL_ID`. A consent banner appears once any ID is set.
8. **Domain:** set `NEXT_PUBLIC_SITE_URL`.
9. **Legal:** have the Privacy Policy, Terms and the form consent wording reviewed, and fill in the bracketed fields.

Email, CRM and Meta delivery are **not configured or tested against live services**. Until they are, leads are only stored.

## Events

`cta_click`, `form_start`, `form_error`, `generate_lead` (once per accepted lead, with `event_id`, and `form` = `contact` or `consultation`).

## Leads spreadsheet

The Google Sheet "Arkons Website Leads" and the Supabase `leads` table stay in step both ways through `google-sheet/Code.gs`, deployed as an Apps Script web app.

- Supabase to sheet: every new, changed or deleted lead is sent at once. The script also fetches the last 7 days of leads every hour, in case a message was missed.
- Sheet to Supabase: edits to name, email, phone, company, website, services, referral_source, message, challenge, preferred_date, preferred_time and status are saved. Invalid values are undone, and other columns are put back.
- New leads: the sheet script passes each new lead to the "Arkons lead emails" web app in the arkons.in.contact@gmail.com account (`google-sheet/EmailSender.gs`). It sends the lead a branded reply from arkons.in.contact@gmail.com, worded for the contact or consultation form, and an alert to arkons.in.official@gmail.com (reply goes to the lead). Each lead is emailed once; leads older than a day are never emailed, and one address gets at most one reply every 6 hours. If the reply is not sent, the alert says why. The two scripts share a key made by the sheet script's `setup`; only its SHA-256 is in `EmailSender.gs`.
- Deleting a row in the sheet does not delete the lead in Supabase. Columns to the right of `fbclid` are free for notes and are not saved.
- To replace the token the sheet uses, run `select private.connect_leads_sheet(project_url, publishable_key);`.
- To re-send everything, run `select private.sync_leads_to_sheet('-infinity');` in the Supabase SQL editor.
- After changing `Code.gs`, use Deploy > Manage deployments > Edit > New version, so the web app address stays the same. Run `setup` again if the triggers or formatting changed.
- Setup is described at the top of `supabase/migrations/0003_leads_to_google_sheet.sql`.

## Editing

- Copy, services, ecosystem stages, selected work: `src/lib/content.ts`
- Form fields, options and consent text: `src/lib/lead-schema.ts`
- Colours, type scale and spacing: `src/app/globals.css`
- Signature graphics: `src/components/graphics.tsx` (funnel, service diagrams, comparison) and `src/components/ecosystem.tsx`
- Logo: replace the artwork in `brand-source/` and run `node scripts/prepare-brand-assets.mjs`
- Founder photo and screenshots: replace the files in `brand-source/` and run `node scripts/prepare-work-assets.mjs` (adjust the redaction boxes if the screenshots change)
