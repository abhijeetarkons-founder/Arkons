/**
 * Arkons lead emails. Runs in the arkons.in.contact@gmail.com account, so every email comes from that address.
 * The leads sheet's script sends each new lead here; this script emails the lead a reply for the form they used
 * and sends Arkons an alert. Each lead is emailed once.
 */
// SHA-256 of the key the sheet's script sends. The key itself exists only in that script's properties.
const KEY_SHA256 = '15d68e902348e0037536814b6b3c5ffda3a8edeacfd9bcf0fc3c96e4c2567dc4';
const SHEET_ID = '19xNGPbZptfHPTLf0nqZ2HBbPOiQySnFZGS6YAUVnyKo';

/** Run once by hand: asks Google for permission to send email. */
function setup() {
  console.log('Emails left today: ' + MailApp.getRemainingDailyQuota());
}

function doPost(e) {
  try {
    const msg = JSON.parse(e.postData.contents);
    if (sha256_(String(msg.key)) !== KEY_SHA256) return reply_({ ok: false, error: 'not authorised' });
    emailNewLeads_(msg.rows || []);
    return reply_({ ok: true });
  } catch (err) {
    return reply_({ ok: false, error: String(err) });
  }
}

/* ---------- Emails ---------- */

const ALERT_TO = 'arkons.in.official@gmail.com';
const SITE = 'https://arkons.in';
const LOGO = SITE + '/brand/arkons-logo.png';
const PHONES = ['+91 9583817058', '+91 8260400048'];
const REPLY_EMAIL = 'arkons.in.contact@gmail.com'; // this account: lead replies come back here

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
  MailApp.sendEmail({ to: to, subject: mail.subject, htmlBody: mail.html, body: mail.text, name: 'Arkons' });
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
    <tr><td style="padding:20px 40px 0;font-size:15px;line-height:1.6;color:#4a5468;">${esc_(p.note)}<br><br>Warm regards,<br><strong style="color:#0a0f1c;">Team Arkons</strong></td></tr>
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
function shell_(title, inner, reason) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>${esc_(title)}</title></head>
<body style="margin:0;padding:0;background:#f5f7fa;">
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
    '\n\nWarm regards,\nTeam Arkons\nStrategy | Marketing | Growth\n' + SITE + '\nBhubaneswar, Odisha, India';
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

function bare_(v) {
  if (v === null || v === undefined) return '';
  if (Array.isArray(v)) return v.join(', ');
  if (typeof v === 'object') return JSON.stringify(v);
  return v;
}

function text_(v) {
  return String(bare_(v));
}

function sha256_(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text)
    .map((b) => ((b + 256) % 256).toString(16).padStart(2, '0')).join('');
}

function reply_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
