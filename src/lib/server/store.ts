import "server-only";
import { appendFile, mkdir, readFile } from "node:fs/promises";

export type LeadRow = { submission_id: string; dedupe_key: string } & Record<string, unknown>;
export type SaveResult = "saved" | "duplicate";

/**
 * Two ways to reach Supabase, chosen by which variables are set:
 *  - SUPABASE_SERVICE_ROLE_KEY: writes to the leads table directly with the secret key.
 *  - SUPABASE_PUBLISHABLE_KEY + LEADS_INGEST_TOKEN: calls the submit_lead / record_lead_delivery
 *    functions, which refuse any call without the ingest token. The table itself stays closed.
 */
function supabase() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  if (!url) return null;
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const publishable = process.env.SUPABASE_PUBLISHABLE_KEY;
  const token = process.env.LEADS_INGEST_TOKEN;
  const headers = (key: string) => ({
    apikey: key,
    // New keys (sb_…) go in apikey only; legacy JWT keys also need Authorization.
    ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }),
    "Content-Type": "application/json",
    Prefer: "return=minimal",
  });
  if (secret) return { mode: "table" as const, url, headers: headers(secret) };
  if (publishable && token) return { mode: "rpc" as const, url, headers: headers(publishable), token };
  return null;
}

const FILE = ".data/leads.jsonl";
const fileStoreAllowed = () => process.env.NODE_ENV !== "production" || process.env.LEADS_FILE_STORE === "1";
const send = (url: string, method: string, headers: Record<string, string>, body: unknown) =>
  fetch(url, { method, headers, body: JSON.stringify(body), signal: AbortSignal.timeout(10_000) });

/** Throws when no durable store accepted the lead, so a lead is never silently lost. */
export async function saveLead(row: LeadRow): Promise<SaveResult> {
  const db = supabase();
  if (db?.mode === "table") {
    const res = await send(`${db.url}/rest/v1/leads`, "POST", db.headers, row);
    if (res.status === 409) return "duplicate";
    if (!res.ok) throw new Error(`Supabase insert failed: ${res.status} ${(await res.text()).slice(0, 300)}`);
    return "saved";
  }
  if (db?.mode === "rpc") {
    const res = await send(`${db.url}/rest/v1/rpc/submit_lead`, "POST", db.headers, { p_token: db.token, p_lead: row });
    if (!res.ok) throw new Error(`Supabase submit_lead failed: ${res.status} ${(await res.text()).slice(0, 300)}`);
    return (await res.json()) === "duplicate" ? "duplicate" : "saved";
  }
  if (!fileStoreAllowed()) throw new Error("No lead store configured: set SUPABASE_URL plus a key (see .env.example).");

  await mkdir(".data", { recursive: true });
  const existing = await readFile(FILE, "utf8").catch(() => "");
  const isDuplicate = existing
    .split("\n")
    .filter(Boolean)
    .some((l) => {
      const r = JSON.parse(l) as LeadRow;
      return r.submission_id === row.submission_id || r.dedupe_key === row.dedupe_key;
    });
  if (isDuplicate) return "duplicate";
  await appendFile(FILE, JSON.stringify(row) + "\n");
  return "saved";
}

/** Records what happened to each notification so failures can be found and resent. */
export async function recordDelivery(submissionId: string, delivery: Record<string, string>) {
  const db = supabase();
  if (!db) {
    console.info(`[leads] ${submissionId}`, delivery);
    return;
  }
  const res =
    db.mode === "table"
      ? await send(`${db.url}/rest/v1/leads?submission_id=eq.${submissionId}`, "PATCH", db.headers, { delivery })
      : await send(`${db.url}/rest/v1/rpc/record_lead_delivery`, "POST", db.headers, { p_token: db.token, p_submission_id: submissionId, p_delivery: delivery });
  if (!res.ok) console.error(`[leads] could not record delivery for ${submissionId}: ${res.status}`);
}
