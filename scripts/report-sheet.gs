// Kalam-e-Raza: reader reports into a Google Sheet. The site stays static; this script is its only write path.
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
// Each report becomes one row in the "Reports" tab. The Status column is yours: new, checked, fixed, not a problem.
// The endpoint is public (the URL is in the site's code), so input is checked, capped and made formula-safe here.

const TAB = 'Reports'
const HEAD = ['Received', 'Kalaam id', 'Kalaam', 'Poet', 'Couplet', 'Verse', 'Link', 'Issue', 'Description', 'Contact', 'Status']
const ISSUES = ['Spelling or a wrong word', 'Missing or extra lines', 'Word meaning', 'Theme or subject', 'Something else']
const PER_MINUTE = 20 // all readers together; more than this in a minute is dropped (spam guard)

function doPost(e) {
  let d
  try { d = JSON.parse(e.postData.contents) } catch (err) { return reply('bad json') }
  if (!d || typeof d !== 'object') return reply('bad json')
  const id = String(d.id || '')
  const desc = clip(d.description, 1000)
  if (!/^[a-z]*-?\d+(-\d+)?$/.test(id) || desc.length < 5) return reply('bad report')

  const cache = CacheService.getScriptCache()
  const n = Number(cache.get('n') || 0)
  if (n >= PER_MINUTE) return reply('busy')
  cache.put('n', String(n + 1), 60)

  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet()
    const sh = ss.getSheetByName(TAB) || ss.insertSheet(TAB)
    if (sh.getLastRow() === 0) { sh.appendRow(HEAD); sh.setFrozenRows(1); sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold') }
    const couplet = /^\d{1,3}$/.test(String(d.couplet || '')) ? Number(d.couplet) : 'whole kalaam'
    const link = /^https?:\/\/[^\s]+#k-[\w-]+$/.test(String(d.link || '')) ? clip(d.link, 300) : ''
    sh.appendRow([
      new Date(), safe(id), safe(clip(d.title, 200)), safe(clip(d.poet, 100)), couplet, safe(clip(d.verse, 600)), safe(link),
      ISSUES.indexOf(d.issue) >= 0 ? d.issue : 'Something else', safe(desc), safe(clip(d.contact, 120)), 'new',
    ])
  } finally { lock.releaseLock() }
  return reply('ok')
}

// A browser opening the URL sees this, so a wrong URL is easy to spot.
function doGet() { return reply('Kalam-e-Raza reports: send with POST') }

function clip(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) }
// A cell starting with = + - @ would run as a formula in the Sheet; the apostrophe keeps it as text.
function safe(v) { return /^[=+\-@\t\r]/.test(v) ? "'" + v : v }
function reply(s) { return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT) }
