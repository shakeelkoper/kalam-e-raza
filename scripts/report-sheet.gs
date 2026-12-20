// Kalam-e-Raza: reader reports and reader details into a Google Sheet. The site stays static; this script is its only write path.
//
// Setup (once, about five minutes):
//  1. Create a Google Sheet (any name). Extensions → Apps Script. Replace the editor's contents with this file. Save.
//  2. Deploy → New deployment → type "Web app". Execute as: Me. Who has access: Anyone. Deploy, and allow access.
//  3. Copy the web app URL (https://script.google.com/macros/s/…/exec).
//  4. In the GitHub repo: Settings → Secrets and variables → Actions → Variables → New variable
//     REPORT_URL = that URL. (Or: gh variable set REPORT_URL --body "<url>".) The next deploy shows the Report buttons.
//  For a local build: VITE_REPORT_URL=<url> npm run build.
//
// After editing this script, Deploy → Manage deployments → edit → Version: New version, so the same URL serves it.
//
// Two tabs, made the first time each is needed:
//  - "Reports": one row per report, with who sent it. The Status column is yours: new, checked, fixed, not a problem.
//  - "Readers": one row each time a reader gives or changes their details (the site asks for a name and a phone
//    number or email before Report and Collections open). "Reader id" joins a report to its reader. A row whose
//    Note starts DELETE REQUEST means that reader removed their details: delete their rows by hand.
// The Sheet holds names, phone numbers and emails: keep its sharing on Restricted.
// The endpoint is public (the URL is in the site's code), so input is checked, capped and made formula-safe here.

const TAB = 'Reports'
const HEAD = ['Received', 'Kalaam id', 'Kalaam', 'Poet', 'Couplet', 'Verse', 'Link', 'Issue', 'Description', 'Name', 'Phone', 'Email', 'Reader id', 'Status']
const READERS = 'Readers'
const RHEAD = ['Received', 'Reader id', 'Name', 'Phone', 'Email', 'Came from', 'Note']
const VIAS = ['welcome', 'report', 'collections', 'details']
const ISSUES = ['Spelling or a wrong word', 'Missing or extra lines', 'Word meaning', 'Theme or subject', 'Something else']
// Links in the Sheet are built here from the kalaam id, never taken from the request, so a report can't plant a
// look-alike link to another site.
const SITE = 'https://shakeelkoper.github.io/kalam-e-raza/'
const PER_MINUTE = 30 // all readers together, reports and details; more than this in a minute is dropped (spam guard)

function doPost(e) {
  let d
  try { d = JSON.parse(e.postData.contents) } catch (err) { return reply('bad json') }
  if (!d || typeof d !== 'object') return reply('bad json')
  const reader = d.kind === 'reader'
  const row = reader ? readerRow(d) : reportRow(d)
  if (!row) return reply(reader ? 'bad reader' : 'bad report')

  const lock = LockService.getScriptLock()
  if (!lock.tryLock(10000)) return reply('busy')
  try {
    const cache = CacheService.getScriptCache() // counted inside the lock, so two requests at once can't both slip past
    const n = Number(cache.get('n') || 0)
    if (n >= PER_MINUTE) return reply('busy')
    cache.put('n', String(n + 1), 60)
    const ss = SpreadsheetApp.getActiveSpreadsheet()
    tab(ss, reader ? READERS : TAB, reader ? RHEAD : HEAD).appendRow(row)
  } finally { lock.releaseLock() }
  return reply('ok')
}

// A browser opening the URL sees this, so a wrong URL is easy to spot.
function doGet() { return reply('Kalam-e-Raza reports: send with POST') }

// Who a request is from: a reader id made on their phone, a name, and a phone number or an email. The site checks
// these before sending; the same checks here stop anything sent around the site. Nothing can prove a number is real.
function who(d) {
  const rid = String(d.rid || ''), name = clip(d.name, 80), phone = clip(d.phone, 24), email = clip(d.email, 120)
  if (!/^r[a-z0-9]{1,12}$/.test(rid) || name.length < 2 || (!phone && !email)) return null
  if (phone && !(/^[+\d(][\d\s().-]*$/.test(phone) && phone.replace(/\D/g, '').length >= 7)) return null
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null
  return { rid: rid, name: name, phone: phone, email: email }
}

// A report is refused without its reader: every row in Reports can be traced to a person.
function reportRow(d) {
  const id = String(d.id || ''), desc = clip(d.description, 1000), w = who(d)
  if (!/^[a-z]*-?\d+(-\d+)?$/.test(id) || desc.length < 5 || !w) return null
  const couplet = /^\d{1,3}$/.test(String(d.couplet || '')) ? Number(d.couplet) : 'whole kalaam'
  const link = SITE + '#k-' + id + (typeof couplet === 'number' ? '-s' + couplet : '')
  return [
    new Date(), text(id), safe(clip(d.title, 200)), safe(clip(d.poet, 100)), couplet, safe(clip(d.verse, 600)), safe(link),
    ISSUES.indexOf(d.issue) >= 0 ? d.issue : 'Something else', safe(desc), safe(w.name), text(w.phone), safe(w.email), text(w.rid), 'new',
  ]
}

function readerRow(d) {
  if (d.remove === true) {
    const rid = String(d.rid || '')
    if (!/^r[a-z0-9]{1,12}$/.test(rid)) return null
    return [new Date(), text(rid), '', '', '', '', 'DELETE REQUEST: this reader removed their details. Delete their rows in this tab, and their name, phone and email in Reports.']
  }
  const w = who(d)
  if (!w) return null
  return [new Date(), text(w.rid), safe(w.name), text(w.phone), safe(w.email), VIAS.indexOf(d.via) >= 0 ? d.via : 'details', d.again === true ? 'Replaces the earlier row for this reader id' : '']
}

// The tab, with its header row. A Reports tab from the first version of this script had one free-text Contact
// column where Name, Phone, Email and Reader id are now: three columns are added and the header rewritten, so old
// rows keep their place (their contact text sits under Name).
function tab(ss, name, head) {
  const sh = ss.getSheetByName(name) || ss.insertSheet(name)
  if (sh.getLastRow() === 0) { sh.appendRow(head); sh.setFrozenRows(1); sh.getRange(1, 1, 1, head.length).setFontWeight('bold'); return sh }
  if (name === TAB && sh.getRange(1, 10).getValue() === 'Contact') {
    sh.insertColumnsAfter(10, 3)
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold')
  }
  return sh
}

function clip(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) }
// A cell starting with = + - @ would run as a formula in the Sheet; the apostrophe keeps it as text.
function safe(v) { return /^[=+\-@\t\r]/.test(v) ? "'" + v : v }
// Ids and phone numbers are always kept as text: the Sheet would read "1-23" as a date and drop a phone's leading zero.
function text(v) { return v === '' ? '' : "'" + v }
function reply(s) { return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT) }
