/**
 * Receives leads from Supabase and keeps them in this spreadsheet.
 * One row per lead, matched by id: new leads are added, changed leads are updated.
 */
// SHA-256 of the password Supabase sends. The password itself exists only in Supabase Vault.
const SECRET_SHA256 = 'fc12f7490f88a26b8682143cd5c7ad2c531a410a2e1d5cd435eba4de39014134';
const SHEET_ID = '19xNGPbZptfHPTLf0nqZ2HBbPOiQySnFZGS6YAUVnyKo';
const COLUMNS = [
  'id', 'submission_id', 'dedupe_key', 'form_type', 'submitted_at', 'name', 'email', 'phone', 'phone_country',
  'company', 'website', 'services', 'referral_source', 'message', 'challenge', 'preferred_date', 'preferred_time',
  'consent', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'landing_page', 'page_url',
  'attribution', 'delivery', 'status', 'gclid', 'fbclid',
];

/** Run once by hand: approves access and formats the sheet. */
function setup() {
  const sheet = leadsSheet_();
  sheet.setName('Leads');
  sheet.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS])
    .setFontWeight('bold').setBackground('#0A0F1C').setFontColor('#FFFFFF');
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, sheet.getMaxRows(), COLUMNS.length).setFontFamily('Arial').setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  sheet.setColumnWidths(1, COLUMNS.length, 150);
  sheet.setColumnWidth(1, 50);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const msg = JSON.parse(e.postData.contents);
    if (sha256_(String(msg.secret)) !== SECRET_SHA256) return reply_({ ok: false, error: 'not authorised' });
    lock.waitLock(25000); // two leads at the same moment are written one after the other

    const sheet = leadsSheet_();
    const cache = CacheService.getScriptCache();
    const last = sheet.getLastRow();
    const ids = last > 1 ? sheet.getRange(2, 1, last - 1, 1).getValues().map((r) => String(r[0])) : [];

    for (const row of msg.rows) {
      const id = String(row.id);
      // Skip a message that was overtaken by a newer one for the same lead
      if (Number(cache.get('seq' + id) || 0) > msg.seq) continue;
      cache.put('seq' + id, String(msg.seq), 21600);

      const at = ids.indexOf(id);
      if (msg.action === 'delete') {
        if (at >= 0) {
          sheet.deleteRow(at + 2);
          ids.splice(at, 1);
        }
        continue;
      }
      const values = COLUMNS.map((c) => cell_(row[c]));
      if (at >= 0) {
        sheet.getRange(at + 2, 1, 1, COLUMNS.length).setValues([values]);
      } else {
        const next = ids.length + 2;
        if (next > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 100);
        sheet.getRange(next, 1, 1, COLUMNS.length).setValues([values]);
        ids.push(id);
      }
    }
    SpreadsheetApp.flush();
    return reply_({ ok: true, rows: ids.length });
  } catch (err) {
    return reply_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Text goes in as text: keeps the + on phone numbers and stops visitors' input running as a formula. */
function cell_(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number' || typeof v === 'boolean') return v;
  if (Array.isArray(v)) v = v.join(', ');
  else if (typeof v === 'object') v = JSON.stringify(v);
  return v === '' ? '' : "'" + v;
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
