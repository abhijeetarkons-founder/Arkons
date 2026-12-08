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
/** True only for a key that can write to the table: a secret key, or a legacy service_role JWT. */
function isSecretKey(key: string) {
  if (key.startsWith("sb_secret_")) return true;
  if (key.startsWith("sb_")) return false; // sb_publishable_ and anything else public
  try {
    const payload = JSON.parse(Buffer.from(key.split(".")[1] ?? "", "base64url").toString("utf8"));
    return payload?.role === "service_role";
  } catch {
    return false;
  }
}

let warned = false;

function supabase() {
  // Values pasted into hosting dashboards often pick up spaces or quotes
  const env = (name: string) => process.env[name]?.trim().replace(/^["']|["']$/g, "") || undefined;
  const url = env("SUPABASE_URL")?.replace(/\/$/, "");
  if (!url) return null;
  let secret = env("SUPABASE_SERVICE_ROLE_KEY");
  const publishable = env("SUPABASE_PUBLISHABLE_KEY");
  const token = env("LEADS_INGEST_TOKEN");
  if (secret && !isSecretKey(secret)) {
    // A public key here would be refused by the table, so fall back to the token-protected functions
    if (!warned) console.warn("[leads] SUPABASE_SERVICE_ROLE_KEY does not hold a secret key; ignoring it and using SUPABASE_PUBLISHABLE_KEY + LEADS_INGEST_TOKEN.");
    warned = true;
    secret = undefined;
  }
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
