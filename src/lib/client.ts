import type { Touch } from "./lead-schema";

/* ---------- Attribution ---------- */

const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "fbclid"] as const;
const FIRST = "arkons.first-touch";
const LAST = "arkons.last-touch";
const MAX_AGE = 90 * 24 * 3600 * 1000;

function read(store: "localStorage" | "sessionStorage", key: string): Touch | null {
  try {
    const raw = window[store].getItem(key);
    if (!raw) return null;
    const t = JSON.parse(raw) as Touch;
    return t.captured_at && Date.now() - Date.parse(t.captured_at) > MAX_AGE ? null : t;
  } catch {
    return null;
  }
}
function write(store: "localStorage" | "sessionStorage", key: string, t: Touch) {
  try {
    window[store].setItem(key, JSON.stringify(t));
  } catch {
    /* storage unavailable */
  }
}

let memory: { first: Touch; last: Touch } | null = null;

/** Runs on first load. First touch lasts 90 days; last touch is replaced only by a newly tagged visit. */
export function captureAttribution() {
  const params = new URLSearchParams(location.search);
  const tags: Touch = {};
  for (const k of KEYS) {
    const v = params.get(k);
    if (v) tags[k] = v.slice(0, 300);
  }
  const tagged = Object.keys(tags).length > 0;
  const external = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer.slice(0, 2000) : undefined;
  const now: Touch = { ...tags, landing_page: location.href.slice(0, 2000), referrer: external, captured_at: new Date().toISOString() };

  const last = !tagged ? (read("sessionStorage", LAST) ?? now) : now;
  const first = read("localStorage", FIRST) ?? now;
  write("sessionStorage", LAST, last);
  write("localStorage", FIRST, first);
  memory = { first, last };
}

export function getAttribution() {
  if (!memory) captureAttribution();
  return memory!;
}

/* ---------- Consent ---------- */

const CONSENT = "arkons.consent";
export function getConsent(): "granted" | "denied" | null {
  try {
    const v = localStorage.getItem(CONSENT);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}
export function setConsent(v: "granted" | "denied") {
  try {
    localStorage.setItem(CONSENT, v);
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event("arkons:consent"));
}

/* ---------- Events ---------- */

type W = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };

/** Sends one event to GTM or GA4 (whichever is configured). */
export function track(event: string, params: Record<string, unknown> = {}) {
  const w = window as W;
  w.dataLayer = w.dataLayer || [];
  if (process.env.NEXT_PUBLIC_GTM_ID) w.dataLayer.push({ event, ...params });
  else if (w.gtag) w.gtag("event", event, params);
}

/** Fires once per accepted lead. event_id lets Meta de-duplicate against the server event. */
export function trackLead(eventId: string, params: Record<string, unknown>) {
  track("generate_lead", { event_id: eventId, ...params });
  (window as W).fbq?.("track", "Lead", {}, { eventID: eventId });
}
