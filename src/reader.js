// Reader details, collections and hints: the rules, with no React and no DOM beyond localStorage, so they can be read
// alone (.ui-workflow/ia.md §9). A reader is New (never asked), Skipped, or Known (gave a name and a phone or email).
// Known opens Report and Collections. Nothing here can be verified without a server: the checks are on format only.
//
// Everything stays on this device under versioned keys. Only the details (and reports) are ever sent to the editor;
// collections never leave the phone.
// The reader: { id, name, phone, email, sent, via, again } or { skipped: true, gone? }. `sent` is false until the
// details have reached the editor; `via` is where they were given; `again` marks a change to details the editor
// already holds. `gone` is the id the editor still has to be asked to delete, after the reader removed their details.
export const READER_KEY = 'kalam-e-raza.reader.v1'
export const COLL_KEY = 'kalam-e-raza.collections.v1' // [{ id, title, k: [kalaam ids, in the reader's order], at }]
export const HINT_KEY = 'kalam-e-raza.hints.v1' // { off: [hint ids], quietUntil: epoch ms }
export const NAME_MAX = 80, PHONE_MAX = 24, EMAIL_MAX = 120, TITLE_MAX = 60
export const HINTS = ['invite', 'fav3', 'occasion', 'home']
export const VIAS = ['welcome', 'report', 'collections', 'details'] // where the details were given
const WEEK = 7 * 864e5

// Trim, fold runs of spaces and line breaks into one, and cut by whole characters (grapheme clusters), so an emoji
// or a letter with its marks is never halved
const chars = (s) => (typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter().segment(s)].map(x => x.segment) : [...s])
export const tidy = (v, max) => chars(String(v ?? '').replace(/\s+/g, ' ').trim()).slice(0, max).join('')
const digits = (v) => v.replace(/\D/g, '')
const rid = (p) => p + Math.random().toString(36).slice(2, 10)

// Name, plus a phone number or an email: at least one. Returns { name?, phone?, email?, contact? } messages.
export function checkReader({ name = '', phone = '', email = '' }) {
  const e = {}, n = tidy(name, NAME_MAX), p = tidy(phone, PHONE_MAX), m = tidy(email, EMAIL_MAX)
  if (chars(n).length < 2) e.name = 'Enter your name: 2 letters or more.'
  if (p && !(/^[+\d(][\d\s().-]*$/.test(p) && digits(p).length >= 7 && digits(p).length <= 15)) e.phone = 'Check the phone number: it needs 7 to 15 digits. Spaces, brackets, dots and dashes are fine.'
  if (m && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) e.email = 'Check the email: it needs a name, an @ and a domain, like name@example.com.'
  if (!p && !m) e.contact = 'Add a phone number or an email: one is enough.'
  return e
}

const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) } catch { return null } }
const write = (key, v) => { try { v == null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(v)) } catch { } } // storage blocked or full: kept for this visit only
const str = (v) => (typeof v === 'string' ? v : '')

export const isKnown = (r) => !!(r && r.name)
export const statusOf = (r) => (isKnown(r) ? 'known' : r && r.skipped ? 'skipped' : 'new')
export function readReader() {
  const r = read(READER_KEY)
  if (!r || typeof r !== 'object') return null
  if (r.skipped) return /^r[a-z0-9]{1,12}$/.test(str(r.gone)) ? { skipped: true, gone: r.gone } : { skipped: true }
  const known = { id: str(r.id) || rid('r'), name: tidy(r.name, NAME_MAX), phone: tidy(r.phone, PHONE_MAX), email: tidy(r.email, EMAIL_MAX), sent: !!r.sent, via: VIAS.includes(r.via) ? r.via : 'details', again: !!r.again }
  return Object.keys(checkReader(known)).length ? null : known // a damaged entry is treated as never asked
}
export const saveReader = (r) => write(READER_KEY, r)
// The details as stored, from what was typed; keeps the id when the reader only changes them. They are not yet
// sent. If the editor already holds an earlier version, this one is marked as replacing it.
export const makeReader = (f, was, via = 'details') => ({
  id: (was && was.id) || rid('r'), name: tidy(f.name, NAME_MAX), phone: tidy(f.phone, PHONE_MAX), email: tidy(f.email, EMAIL_MAX),
  sent: false, via: VIAS.includes(via) ? via : 'details', again: !!(isKnown(was) && (was.sent || was.again)),
})
// What is stored once the reader removes their details. If the editor holds them, the id is kept until the
// editor has been asked to delete them.
export const forgotten = (was) => (isKnown(was) && (was.sent || was.again) ? { skipped: true, gone: was.id } : { skipped: true })
// What the editor is owed, if anything: the details not yet sent, or a request to delete them
export const owed = (r) => (isKnown(r) ? !r.sent : !!(r && r.gone))
// The row for the editor's Sheet (scripts/report-sheet.gs, Readers tab)
export const readerRow = (r) => (isKnown(r)
  ? { kind: 'reader', rid: r.id, name: r.name, phone: r.phone, email: r.email, via: r.via || 'details', again: !!r.again }
  : { kind: 'reader', rid: r.gone, remove: true })
// The site's one way of writing to the editor's Sheet. The Apps Script web app answers a plain-text POST from any
// site only without CORS, so the reply can't be read: a request that leaves the phone counts as sent.
export const post = (url, body) => fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
export const contactOf = (r) => (r ? r.phone || r.email : '')

export function readCollections() {
  const a = read(COLL_KEY)
  if (!Array.isArray(a)) return []
  return a.filter(c => c && typeof c.id === 'string' && tidy(c.title, TITLE_MAX))
    .map(c => ({ id: c.id, title: tidy(c.title, TITLE_MAX), k: Array.isArray(c.k) ? [...new Set(c.k.filter(x => typeof x === 'string'))] : [], at: +c.at || 0 }))
}
export const saveCollections = (list) => write(COLL_KEY, list)
// Each returns a new list; none changes the one it was given. A title that tidies to nothing changes nothing.
export const collNew = (list, title, ks = []) => (tidy(title, TITLE_MAX) ? [...list, { id: rid('c'), title: tidy(title, TITLE_MAX), k: [...new Set(ks)], at: Date.now() }] : list)
export const collToggle = (list, cid, kid) => list.map(c => (c.id !== cid ? c : { ...c, k: c.k.includes(kid) ? c.k.filter(x => x !== kid) : [...c.k, kid] }))
export const collMove = (list, cid, kid, d) => list.map(c => {
  const i = c.k.indexOf(kid), j = i + d
  if (c.id !== cid || i < 0 || j < 0 || j >= c.k.length) return c
  const k = [...c.k];[k[i], k[j]] = [k[j], k[i]]
  return { ...c, k }
})
export const collRename = (list, cid, title) => (tidy(title, TITLE_MAX) ? list.map(c => (c.id === cid ? { ...c, title: tidy(title, TITLE_MAX) } : c)) : list)
export const collRemove = (list, cid) => list.filter(c => c.id !== cid)
export const kalaamCount = (n) => n + ' kalaam' // "kalaam" is its own plural (PRODUCT.md, Terms)

export function readHints() {
  const h = read(HINT_KEY)
  return { off: h && Array.isArray(h.off) ? h.off.filter(x => HINTS.includes(x)) : [], quietUntil: (h && +h.quietUntil) || 0 }
}
export const saveHints = (h) => write(HINT_KEY, h)
// Dismissing one card removes it for good and quiets the others for a week
export const hintDismiss = (h, id, now = Date.now()) => ({ off: [...new Set([...h.off, id])], quietUntil: now + WEEK })
export const hintsStop = () => ({ off: [...HINTS], quietUntil: 0 }) // the reader removed their details: they have said no
// Which hint card, if any, a place may show. At most one a page; none once Known; none inside a kalaam's couplets.
export function hintFor({ reader, favK, hints, now = Date.now() }, place) {
  const st = statusOf(reader)
  if (st === 'known' || now < hints.quietUntil) return null
  const on = (id) => !hints.off.includes(id)
  if (place === 'kalaam' && st === 'new' && on('invite')) return 'invite'
  if (place === 'fav' && favK >= 3 && on('fav3')) return 'fav3'
  if (place === 'occasion' && on('occasion')) return 'occasion'
  if (place === 'home' && st === 'skipped' && favK >= 3 && on('home')) return 'home'
  return null
}
