/**
 * Keeps this spreadsheet and the Supabase leads table in step.
 * Supabase to sheet: doPost receives each new or changed lead; hourlyCheck picks up anything missed.
 * Sheet to Supabase: onSheetEdit sends edits in the EDITABLE columns; other columns are put back.
 * New leads: emailNewLeads_ sends Arkons an alert and the lead a reply for the form they used.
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

const ALERT_TO = 'arkons.in.contact@gmail.com';
const SITE = 'https://arkons.in';
const LOGO = SITE + '/brand/arkons-logo.png';
const PHONES = ['+91 9583817058', '+91 8260400048'];
const REPLY_EMAIL = 'arkons.in.official@gmail.com';
const SOCIAL = [
  ['LinkedIn', 'https://www.linkedin.com/in/arkons-india-355282438/'],
  ['Instagram', 'https://www.instagram.com/arkons.official/'],
  ['Facebook', 'https://www.facebook.com/share/1edUtyn4cr/'],
  ['YouTube', 'https://www.youtube.com/@Arkons-Official'],
];

/**
 * Emails each lead once: an alert to Arkons and a reply to the lead that matches the form they used.
 * Leads older than a day, or already in the sheet when setup ran, are never emailed.
 */
function emailNewLeads_(rows) {
  const props = PropertiesService.getScriptProperties();
  const lock = LockService.getScriptLock();
  const todo = [];
  lock.waitLock(25000); // the website's insert and its follow-up update can arrive together
  try {
    for (const row of rows) {
      const key = 'mailed_' + row.id;
      const age = Date.now() - new Date(row.submitted_at).getTime();
      if (props.getProperty(key) || !(age < 86400000)) continue;
      props.setProperty(key, '1');
      todo.push(row);
    }
  } finally {
    lock.releaseLock();
  }

  for (const row of todo) {
    let leadResult;
    try {
      leadResult = sendLeadEmail_(row);
    } catch (err) {
      leadResult = 'Not sent: ' + String(err.message || err);
      console.error('Lead email for ' + row.id + ' failed: ' + leadResult);
    }
    try {
      sendAlert_(row, leadResult);
    } catch (err) {
      console.error('Alert for lead ' + row.id + ' failed: ' + (err.message || err));
    }
  }
}

function sendLeadEmail_(row) {
  const to = String(row.email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return 'Not sent: the email address is not valid.';
  // Someone could type another person's address into the form; one email per address every 6 hours
  const cache = CacheService.getScriptCache();
  if (cache.get('to_' + to)) return 'Not sent: this address already got one in the last 6 hours.';
  if (MailApp.getRemainingDailyQuota() < 3) return 'Not sent: the daily Gmail sending limit was reached.';
  const mail = leadEmail_(row);
  MailApp.sendEmail({ to: to, subject: mail.subject, htmlBody: mail.html, body: mail.text, name: 'Arkons', replyTo: REPLY_EMAIL });
  cache.put('to_' + to, '1', 21600);
  return 'Sent to ' + to;
}

function sendAlert_(row, leadResult) {
  const mail = alertEmail_(row, leadResult);
  const options = { to: ALERT_TO, subject: mail.subject, htmlBody: mail.html, body: mail.text, name: 'Arkons Website' };
  if (/^[^@\s,<>"]+@[^@\s,<>"]+\.[^@\s,<>"]+$/.test(String(row.email || '').trim())) options.replyTo = String(row.email).trim();
  MailApp.sendEmail(options);
}

/** The reply a lead receives, worded for the form they used. */
function leadEmail_(row) {
  const first = oneLine_(row.name).split(' ')[0] || 'there';
  const services = bare_(row.services);
  if (row.form_type === 'consultation') {
    const when = [longDate_(row.preferred_date), oneLine_(row.preferred_time)].filter(String).join(', ');
    return {
      subject: 'Your consultation request with Arkons' + (longDate_(row.preferred_date) ? ': ' + longDate_(row.preferred_date) : ''),
      html: page_({
        preheader: 'We have your request. We will contact you to confirm the time.',
        label: 'Consultation requested',
        title: 'Thank you, ' + first + '. Your request is in.',
        intro: 'We have your business challenge and preferred time. We will contact you to confirm the slot. Nothing is booked until we confirm it with you.',
        summaryTitle: 'Your request',
        summary: [['Preferred time', when], ['Company', row.company], ['Website', row.website], ['Services', services], ['Your challenge', row.challenge]],
        steps: [
          ['We confirm a time', 'We contact you to agree a slot close to the date and time you chose.'],
          ['We prepare', 'We look at your website and the challenge you described before we speak.'],
          ['We talk it through', 'A focused conversation about your funnel, your data and the right next step.'],
        ],
        note: 'Need a different time? Reply to this email and tell us what suits you.',
        button: ['Explore our services', SITE + '/services'],
        reason: 'the consultation form',
      }),
      text: plainText_(first, 'We have your business challenge and preferred time' + (when ? ' (' + when + ')' : '') +
        '. We will contact you to confirm the slot. Nothing is booked until we confirm it with you.\n\n' +
        'What happens next:\n1. We confirm a time close to the date and time you chose.\n2. We look at your website and the challenge you described.\n3. We talk through your funnel, your data and the right next step.\n\n' +
        'Need a different time? Reply to this email.'),
    };
  }
  return {
    subject: 'Thanks for contacting Arkons, ' + first,
    html: page_({
      preheader: 'Your message has reached us. We will call you back.',
      label: 'Message received',
      title: 'Thank you, ' + first + '. We\u2019ll call you back.',
      intro: 'Your details have reached us. We will call you back to understand your business and how Arkons can help.',
      summaryTitle: 'What you sent us',
      summary: [['Phone', row.phone], ['Company', row.company], ['Interested in', services], ['Your message', row.message]],
      steps: [
        ['We read your message', 'We look at what you told us about your business and the services you\u2019re interested in.'],
        ['We call you back', 'On the number you gave us, to understand where your marketing is today.'],
        ['We suggest a next step', 'Usually a consultation or an audit, depending on what you need.'],
      ],
      note: 'Want to add something? Just reply to this email.',
      button: ['Book a consultation', SITE + '/consultation'],
      reason: 'the contact form',
    }),
    text: plainText_(first, 'Your details have reached us. We will call you back on ' + (oneLine_(row.phone) || 'the number you gave us') +
      ' to understand your business and how Arkons can help.\n\n' +
      'What happens next:\n1. We read your message.\n2. We call you back.\n3. We suggest a next step, usually a consultation or an audit.\n\n' +
      'Want to add something? Just reply to this email.'),
  };
}

/** The alert Arkons receives for each new lead. Replying goes straight to the lead. */
function alertEmail_(row, leadResult) {
  const consult = row.form_type === 'consultation';
  const name = oneLine_(row.name) || 'Someone';
  const company = oneLine_(row.company);
  const digits = String(row.phone || '').replace(/\D/g, '');
  const when = consult ? [longDate_(row.preferred_date), oneLine_(row.preferred_time)].filter(String).join(', ') : '';
  const source = [
    ['Campaign source', [row.utm_source, row.utm_medium, row.utm_campaign].map(oneLine_).filter(String).join(' / ')],
    ['Keyword or ad', [row.utm_term, row.utm_content].map(oneLine_).filter(String).join(' / ')],
    ['Google click id', row.gclid], ['Meta click id', row.fbclid],
    ['Heard about us', row.referral_source], ['Landing page', row.landing_page],
  ];
  const details = [
    ['Name', row.name], ['Email', row.email], ['Phone', row.phone], ['Company', row.company], ['Website', row.website],
    ['Services', bare_(row.services)], ['Preferred time', when], ['Challenge', row.challenge], ['Message', row.message],
  ];
  const buttons = [];
  if (digits) buttons.push(['Call', 'tel:+' + digits], ['WhatsApp', 'https://wa.me/' + digits]);
  buttons.push(['Open leads sheet', 'https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit']);

  const html = shell_('New lead from ' + name, `
    <tr><td style="padding:36px 40px 8px;">
      ${eyebrow_(consult ? 'New consultation request' : 'New contact enquiry')}
      <h1 style="margin:10px 0 4px;font-size:26px;line-height:1.25;color:#0a0f1c;font-weight:700;">${esc_(name)}</h1>
      ${company ? `<p style="margin:0;font-size:15px;color:#4a5468;">${esc_(company)}</p>` : ''}
      ${when ? `<p style="margin:14px 0 0;font-size:15px;color:#0a0f1c;"><strong>Wants to talk:</strong> ${esc_(when)}</p>` : ''}
      <p style="margin:14px 0 0;font-size:13px;color:#6b7488;">${esc_(longStamp_(row.submitted_at))} &middot; Lead #${esc_(row.id)} &middot; Reply to this email to write to the lead.</p>
    </td></tr>
    <tr><td style="padding:20px 40px 4px;">${buttons.map((b, i) => button_(b[0], b[1], i > 0)).join('&nbsp;&nbsp;')}</td></tr>
    <tr><td style="padding:24px 40px 0;">${table_('Lead details', details)}</td></tr>
    <tr><td style="padding:16px 40px 0;">${table_('Where they came from', source)}</td></tr>
    <tr><td style="padding:16px 40px 36px;font-size:13px;line-height:1.6;color:#4a5468;">
      <strong style="color:#0a0f1c;">Reply email to the lead:</strong> ${esc_(leadResult)}
    </td></tr>`);

  const text = (consult ? 'New consultation request' : 'New contact enquiry') + '\n\n' +
    details.concat(source).filter((d) => text_(d[1]).trim()).map((d) => d[0] + ': ' + text_(d[1])).join('\n') +
    '\n\nReply email to the lead: ' + leadResult;
  return {
    subject: (consult ? 'New consultation request: ' : 'New enquiry: ') + name + (company ? ' (' + company + ')' : ''),
    html: html,
    text: text,
  };
}

/** The branded layout shared by both lead emails. */
function page_(p) {
  const rows = p.summary.filter((s) => text_(s[1]).trim());
  return shell_(p.preheader, `
    <tr><td style="padding:40px 40px 0;">
      ${eyebrow_(p.label)}
      <h1 style="margin:12px 0 0;font-size:28px;line-height:1.25;color:#0a0f1c;font-weight:700;letter-spacing:-0.3px;">${esc_(p.title)}</h1>
      <p style="margin:16px 0 0;font-size:16px;line-height:1.65;color:#4a5468;">${esc_(p.intro)}</p>
    </td></tr>
    ${rows.length ? `<tr><td style="padding:28px 40px 0;">${table_(p.summaryTitle, rows)}</td></tr>` : ''}
    <tr><td style="padding:32px 40px 0;">
      <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#0a0f1c;">What happens next</p>
      ${p.steps.map((s, i) => `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #edeff4;">
        <tr>
          <td width="56" valign="top" style="padding:16px 0;font-size:14px;font-weight:700;color:#007bff;">0${i + 1}</td>
          <td style="padding:16px 0;">
            <p style="margin:0;font-size:16px;font-weight:700;color:#0a0f1c;">${esc_(s[0])}</p>
            <p style="margin:4px 0 0;font-size:15px;line-height:1.6;color:#4a5468;">${esc_(s[1])}</p>
          </td>
        </tr>
      </table>`).join('')}
    </td></tr>
    <tr><td style="padding:24px 40px 0;">${button_(p.button[0], p.button[1])}</td></tr>
    <tr><td style="padding:20px 40px 0;font-size:15px;line-height:1.6;color:#4a5468;">${esc_(p.note)}</td></tr>
    <tr><td style="padding:28px 40px 40px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e8f1ff;border-radius:10px;">
        <tr><td style="padding:20px 24px;font-size:15px;line-height:1.7;color:#0a0f1c;">
          <strong>Talk to us directly</strong><br>
          ${PHONES.map((n) => `<a href="tel:${n.replace(/\s/g, '')}" style="color:#0047cc;text-decoration:none;">${n}</a>`).join(' &nbsp;&middot;&nbsp; ')}<br>
          <a href="mailto:${REPLY_EMAIL}" style="color:#0047cc;text-decoration:none;">${REPLY_EMAIL}</a>
        </td></tr>
      </table>
    </td></tr>`, p.reason);
}

/** Navy header with the logo, white card, navy footer. Works in Gmail, Outlook and phone mail apps. */
function shell_(preheader, inner, reason) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>Arkons</title></head>
<body style="margin:0;padding:0;background:#f5f7fa;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc_(preheader)}${'&#847;&zwnj;&nbsp;'.repeat(80)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f7fa;">
<tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #edeff4;font-family:'General Sans','Helvetica Neue',Helvetica,Arial,sans-serif;">
  <tr><td style="background:#0a0f1c;padding:28px 40px;">
    <a href="${SITE}" style="text-decoration:none;"><img src="${LOGO}" width="160" height="28" alt="ARKONS" style="display:block;border:0;width:160px;height:auto;color:#ffffff;font-size:22px;font-weight:700;letter-spacing:4px;"></a>
  </td></tr>
  <tr><td style="height:4px;line-height:4px;font-size:0;background:#007bff;">&nbsp;</td></tr>
  ${inner}
  <tr><td style="background:#0a0f1c;padding:28px 40px;font-size:13px;line-height:1.7;color:#aab4c7;">
    <p style="margin:0;color:#ffffff;font-weight:700;letter-spacing:1px;">Strategy | Marketing | Growth</p>
    <p style="margin:8px 0 0;">${SOCIAL.map((s) => `<a href="${s[1]}" style="color:#aab4c7;text-decoration:underline;">${s[0]}</a>`).join(' &nbsp;&middot;&nbsp; ')}</p>
    <p style="margin:8px 0 0;">Arkons &middot; Bhubaneswar, Odisha, India &middot; <a href="${SITE}" style="color:#aab4c7;">arkons.in</a></p>
    ${reason ? `<p style="margin:12px 0 0;font-size:12px;color:#6b7488;">You are receiving this because you submitted ${reason} on arkons.in.</p>` : ''}
  </td></tr>
</table>
</td></tr></table></body></html>`;
}

function eyebrow_(label) {
  return `<p style="margin:0;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#007bff;">${esc_(label)}</p>`;
}

function button_(label, href, quiet) {
  const style = quiet ? 'background:#ffffff;color:#0047cc;border:1px solid #c9d6ea;' : 'background:#007bff;color:#ffffff;border:1px solid #007bff;';
  return `<a href="${esc_(href)}" style="${style}display:inline-block;padding:13px 24px;border-radius:999px;font-size:15px;font-weight:700;text-decoration:none;margin:0 0 8px;">${esc_(label)}</a>`;
}

function table_(title, rows) {
  const shown = rows.filter((r) => text_(r[1]).trim());
  if (!shown.length) return '';
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f7fa;border-radius:10px;">
    <tr><td colspan="2" style="padding:18px 24px 6px;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#0a0f1c;">${esc_(title)}</td></tr>
    ${shown.map((r) => `<tr>
      <td width="130" valign="top" style="padding:8px 12px 8px 24px;font-size:13px;color:#6b7488;">${esc_(r[0])}</td>
      <td valign="top" style="padding:8px 24px 8px 0;font-size:15px;line-height:1.55;color:#0a0f1c;word-break:break-word;">${esc_(text_(r[1])).replace(/\n/g, '<br>')}</td>
    </tr>`).join('')}
    <tr><td colspan="2" style="height:12px;font-size:0;line-height:0;">&nbsp;</td></tr>
  </table>`;
}

function plainText_(first, body) {
  return 'Hi ' + first + ',\n\n' + body + '\n\nTalk to us directly: ' + PHONES.join(' or ') + ', ' + REPLY_EMAIL +
    '\n\nArkons\nStrategy | Marketing | Growth\n' + SITE + '\nBhubaneswar, Odisha, India';
}

function esc_(v) {
  return text_(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function oneLine_(v) {
  return text_(v).replace(/\s+/g, ' ').trim().slice(0, 120);
}

/** 2026-12-28 becomes Monday, 28 December 2026. */
function longDate_(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(text_(v));
  if (!m) return oneLine_(v);
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return days[d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + months[d.getUTCMonth()] + ' ' + m[1];
}

function longStamp_(v) {
  const d = new Date(v);
  return isNaN(d) ? '' : Utilities.formatDate(d, 'Asia/Kolkata', "d MMM yyyy, h:mm a 'IST'");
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
