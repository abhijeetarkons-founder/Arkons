/**
 * Keeps this spreadsheet and the Supabase leads table in step.
 * Supabase to sheet: doPost receives each new or changed lead; hourlyCheck picks up anything missed.
 * Sheet to Supabase: onSheetEdit sends edits in the EDITABLE columns; other columns are put back.
 * New leads: emailNewLeads_ passes them to the email sender in the arkons.in.contact@gmail.com account.
 */
// SHA-256 of the password Supabase sends. The password itself exists only in Supabase Vault.
const SECRET_SHA256 = 'fc12f7490f88a26b8682143cd5c7ad2c531a410a2e1d5cd435eba4de39014134';
const SHEET_ID = '19xNGPbZptfHPTLf0nqZ2HBbPOiQySnFZGS6YAUVnyKo';
const COLUMNS = [
  'id', 'submission_id', 'dedupe_key', 'form_type', 'submitted_at', 'name', 'email', 'phone', 'phone_country',
  'company', 'website', 'services', 'referral_source', 'message', 'challenge', 'preferred_date', 'preferred_time',
  'consent', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'landing_page', 'page_url',
  'attribution', 'delivery', 'status', 'gclid', 'fbclid', 'gbraid',
];
const EDITABLE = [
  'name', 'email', 'phone', 'company', 'website', 'services', 'referral_source',
  'message', 'challenge', 'preferred_date', 'preferred_time', 'status',
];
const STATUSES = ['new', 'contacted', 'qualified', 'won', 'lost'];
const NOT_SAVED = '#FAD2CF';

/** Run once by hand (again after changing it): formats the sheet and turns on syncing of edits. */
function setup() {
  const sheet = leadsSheet_();
  sheet.setName('Leads');
  const rows = sheet.getMaxRows();
  sheet.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS])
    .setFontWeight('bold').setBackground('#0A0F1C').setFontColor('#FFFFFF');
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, rows, COLUMNS.length).setFontFamily('Arial').setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  sheet.setColumnWidths(1, COLUMNS.length, 150);
  sheet.setColumnWidth(1, 50);

  // Suggested statuses; other wording is still allowed
  sheet.getRange(2, COLUMNS.indexOf('status') + 1, rows - 1, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(true).build());

  // Google asks "are you sure?" before anyone changes a system column
  sheet.getProtections(SpreadsheetApp.ProtectionType.RANGE)
    .filter((p) => p.getDescription() === 'Filled in by the website').forEach((p) => p.remove());
  COLUMNS.forEach((c, i) => {
    if (!EDITABLE.includes(c)) {
      sheet.getRange(1, i + 1, rows, 1).protect().setDescription('Filled in by the website').setWarningOnly(true);
    }
  });

  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('onSheetEdit').forSpreadsheet(SHEET_ID).onEdit().create();
  ScriptApp.newTrigger('hourlyCheck').timeBased().everyHours(1).create();

  // Leads already in the sheet never get emails
  const props = PropertiesService.getScriptProperties();
  // The key the email sender checks; only its fingerprint leaves this script
  if (!props.getProperty('email_key')) props.setProperty('email_key', Utilities.getUuid() + Utilities.getUuid());
  console.log('Email sender key fingerprint: ' + sha256_(props.getProperty('email_key')));
  const last = sheet.getLastRow();
  if (last > 1) {
    const done = {};
    sheet.getRange(2, 1, last - 1, 1).getValues().forEach(([id]) => { if (id !== '') done['mailed_' + id] = '1'; });
    props.setProperties(done);
  }
}

/* ---------- Supabase to sheet ---------- */

function doPost(e) {
  try {
    const msg = JSON.parse(e.postData.contents);
    if (sha256_(String(msg.secret)) !== SECRET_SHA256) return reply_({ ok: false, error: 'not authorised' });
    if (msg.action === 'connect') {
      const c = msg.rows[0];
      PropertiesService.getScriptProperties().setProperties({ url: c.url, key: c.key, token: c.token });
      return reply_({ ok: true, connected: true });
    }
    const count = write_(msg.rows, msg.seq, msg.action);
    if (msg.action === 'upsert') emailNewLeads_(msg.rows);
    return reply_({ ok: true, rows: count });
  } catch (err) {
    return reply_({ ok: false, error: String(err) });
  }
}

function hourlyCheck() {
  const seq = Date.now();
  const rows = supabase_('recent_leads_for_sheet', {});
  write_(rows, seq, 'upsert');
  emailNewLeads_(rows); // catches a lead whose first message never arrived
}

/** Adds, updates or removes rows, matched by lead id. Returns how many leads the sheet holds. */
function write_(rows, seq, action) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000); // two leads at the same moment are written one after the other
  try {
    const sheet = leadsSheet_();
    const cache = CacheService.getScriptCache();
    const last = sheet.getLastRow();
    const data = last > 1 ? sheet.getRange(2, 1, last - 1, COLUMNS.length).getValues() : [];

    for (const row of rows) {
      const id = String(row.id);
      // Skip a message that was overtaken by a newer one for the same lead
      if (Number(cache.get('seq' + id) || 0) > seq) continue;
      cache.put('seq' + id, String(seq), 21600);

      const at = data.findIndex((r) => String(r[0]) === id);
      if (action === 'delete') {
        if (at >= 0) {
          sheet.deleteRow(at + 2);
          data.splice(at, 1);
        }
        continue;
      }
      if (at >= 0 && COLUMNS.every((c, i) => text_(row[c]) === text_(data[at][i]))) continue; // nothing changed
      const next = at >= 0 ? at : data.length;
      if (next + 2 > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 100);
      const values = COLUMNS.map((c) => cell_(row[c]));
      sheet.getRange(next + 2, 1, 1, COLUMNS.length).setValues([values]);
      if (at < 0) data.push([row.id]);
    }
    SpreadsheetApp.flush();
    return data.filter((r) => r[0] !== '').length;
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Sheet to Supabase ---------- */

/** Runs when a person edits the sheet. Changes made by this script do not trigger it. */
function onSheetEdit(e) {
  const range = e.range;
  const sheet = range.getSheet();
  if (sheet.getName() !== 'Leads') return;
  const firstCol = range.getColumn();
  if (firstCol > COLUMNS.length) return; // columns to the right are free for private notes
  const book = e.source;

  if (range.getRow() === 1) {
    sheet.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]);
    if (range.getNumRows() === 1) return;
  }
  if (firstCol === 1) {
    if (range.getNumRows() === 1 && range.getNumColumns() === 1 && e.oldValue) range.setValue(e.oldValue);
    book.toast('The id column links each row to Supabase. Press Ctrl+Z if anything was removed.', 'Not saved', 10);
    return;
  }

  const top = Math.max(range.getRow(), 2);
  const bottom = Math.min(range.getLastRow(), sheet.getLastRow());
  if (bottom < top) return;
  const cols = COLUMNS.slice(firstCol - 1, Math.min(range.getLastColumn(), COLUMNS.length));
  const cells = sheet.getRange(top, firstCol, bottom - top + 1, cols.length).getValues();
  const ids = sheet.getRange(top, 1, bottom - top + 1, 1).getValues();

  const edits = [];
  ids.forEach(([id], r) => {
    if (id === '') return;
    const changes = {};
    cols.forEach((c, i) => {
      if (EDITABLE.includes(c)) changes[c] = text_(cells[r][i]);
    });
    edits.push({ row: top + r, values: cells[r], id: id, changes: changes });
  });
  if (!edits.length) {
    book.toast('New leads come from the website. This row is not saved in Supabase.', 'Not saved', 8);
    return;
  }

  let error = '';
  let sent = 0;
  for (let i = 0; i < edits.length; i += 100) {
    const part = edits.slice(i, i + 100);
    let results;
    try {
      results = supabase_('update_leads_from_sheet', { p_edits: part.map((x) => ({ id: x.id, changes: x.changes })) });
    } catch (err) {
      part.forEach((x) => sheet.getRange(x.row, firstCol, 1, cols.length).setBackground(NOT_SAVED));
      error = 'Supabase could not be reached. Type the red cells again in a minute.';
      break;
    }
    results.forEach((res, k) => {
      const x = part[k];
      if (!res.ok) error = res.error;
      else if (Object.keys(x.changes).length) sent++;
      if (!res.row) return;
      cols.forEach((c, j) => {
        const cell = sheet.getRange(x.row, firstCol + j);
        // Tidied by Supabase, turned into a number or date by Sheets, refused, or a system column
        if (text_(res.row[c]) !== text_(x.values[j]) || (x.values[j] !== '' && typeof x.values[j] !== typeof bare_(res.row[c]))) {
          cell.setValue(cell_(res.row[c]));
        }
        cell.setBackground(null);
      });
    });
  }
  if (error) book.toast(error, 'Not saved', 10);
  else if (sent) book.toast('Saved to Supabase', '', 2);
  else book.toast('That column is filled in by the website, so it was put back.', 'Not changed', 8);
}

/** Calls one Supabase function. The address and token were delivered by private.connect_leads_sheet. */
function supabase_(name, args) {
  const p = PropertiesService.getScriptProperties().getProperties();
  if (!p.token) throw new Error('Not connected to Supabase yet');
  const res = UrlFetchApp.fetch(p.url + '/rest/v1/rpc/' + name, {
    method: 'post',
    contentType: 'application/json',
    headers: { apikey: p.key },
    payload: JSON.stringify(Object.assign({ p_token: p.token }, args)),
    muteHttpExceptions: true,
  });
  if (res.getResponseCode() !== 200) throw new Error('Supabase ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 200));
  return JSON.parse(res.getContentText());
}

/* ---------- Emails ---------- */

// The "Arkons lead emails" web app in the arkons.in.contact@gmail.com account (google-sheet/EmailSender.gs)
const EMAIL_SENDER_URL = 'https://script.google.com/macros/s/AKfycbw1MXI4YSH89lM0O9plkYUzHGQ7389Q6QLYqUSfa5shGykmh1d9hkjLLnUbMdcsN-Q8/exec';

/** Hands each lead to the email sender once. Leads older than a day, or here before setup ran, are skipped. */
function emailNewLeads_(rows) {
  const props = PropertiesService.getScriptProperties();
  const fresh = rows.filter((r) => !props.getProperty('mailed_' + r.id) && Date.now() - new Date(r.submitted_at).getTime() < 86400000);
  if (!fresh.length || !EMAIL_SENDER_URL) return;
  try {
    const res = UrlFetchApp.fetch(EMAIL_SENDER_URL, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({ key: props.getProperty('email_key'), rows: fresh }),
      muteHttpExceptions: true,
    });
    const out = JSON.parse(res.getContentText());
    if (!out.ok) throw new Error(out.error);
    fresh.forEach((r) => props.setProperty('mailed_' + r.id, '1')); // the hourly check retries anything not marked
  } catch (err) {
    console.error('Email sender failed: ' + (err.message || err));
  }
}

/* ---------- Helpers ---------- */

/** A Supabase value as the sheet holds it. */
function bare_(v) {
  if (v === null || v === undefined) return '';
  if (Array.isArray(v)) return v.join(', ');
  if (v instanceof Date) return Utilities.formatDate(v, SpreadsheetApp.openById(SHEET_ID).getSpreadsheetTimeZone(), 'yyyy-MM-dd');
  if (typeof v === 'object') return JSON.stringify(v);
  return v;
}

function text_(v) {
  return String(bare_(v));
}

/** Text goes in as text: keeps the + on phone numbers and stops visitors' input running as a formula. */
function cell_(v) {
  const b = bare_(v);
  return typeof b === 'string' && b !== '' ? "'" + b : b;
}

function sha256_(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text)
    .map((b) => ((b + 256) % 256).toString(16).padStart(2, '0')).join('');
}

function leadsSheet_() {
  const book = SpreadsheetApp.openById(SHEET_ID);
  return book.getSheetByName('Leads') || book.getSheets()[0];
}

function reply_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
