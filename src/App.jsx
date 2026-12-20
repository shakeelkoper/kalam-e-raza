import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, Fragment } from 'react'
import { flushSync } from 'react-dom'
import MiniSearch from 'minisearch'
import { norm, WORD, words } from './norm.js'
import { NAME_MAX, PHONE_MAX, EMAIL_MAX, TITLE_MAX, tidy, checkReader, isKnown, statusOf, readReader, saveReader, makeReader, contactOf,
  forgotten, owed, readerRow, post, readCollections, saveCollections, collNew, collToggle, collMove, collRename, collRemove, kalaamCount,
  readHints, saveHints, hintDismiss, hintsStop, hintFor } from './reader.js'

const ROUTE = () => decodeURIComponent(location.hash.replace(/^#/, ''))
const go = (h) => { location.hash = h }
// Navigation history (ia.md §8.3). Each history entry records the route it was opened from and the tab it
// belongs to, so Back can name where it goes and the tab bar always shows where you are. The page a visit
// starts on is marked `entry`: it has no earlier page of ours, so Back there goes up to the parent instead.
if (!history.state) history.replaceState({ entry: true }, '')
if ('scrollRestoration' in history) history.scrollRestoration = 'manual' // the app restores list positions itself
let lastRoute = ROUTE()
let collsNow = [] // the reader's collections, so a collection's route can be named (routeName)
// Stepping through a collection (Previous/Next in collection on a kalaam): the next kalaam takes this one's place
// in history, so Back still returns to the collection. Set by the tap, used once by the route change.
let collStep = null // { id, from }
let lastSeg = 'occasions' // the Library section last opened, so the Library tab returns to it; a new reader starts at Occasions (Phase 8, owner)
const scrollAt = {} // route -> scroll position when it was left, restored on Back
// A tapped Library tile asks for one View Transition into its page: the tile's title becomes the page heading
// (DESIGN.md Motion). Skipped where the API is missing or the reader asks for reduced motion.
let tileMorph = null, tileAt = 0, vt = null
const morphFrom = (e) => {
  tileMorph?.style.removeProperty('view-transition-name'); tileMorph = null
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return // a new tab is not this page changing
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  tileMorph = e.currentTarget.querySelector('.tn'); tileMorph.style.viewTransitionName = 'kr-title'; tileAt = performance.now()
}
const SEGS = [['occasions', 'Occasions'], ['subjects', 'Subjects'], ['poets', 'Poets'], ['themes', 'Themes']] // job order: a gathering first
// The tab a route belongs to. A kalaam has none of its own (it keeps the tab it was opened from); an unknown
// route belongs to none, so a Not found page doesn't claim a tab.
const tabOf = (r) => r === '' || r === 'about' || r === 'features' || r === 'details' ? 'home' : r === 'search' || r === 'fav' ? r
  : r === 'collections' || r.startsWith('collection-') ? 'collections'
  : SEGS.some(([id]) => id === r) || /^(poet|subject|theme)-/.test(r) ? 'library' : null
const tabNow = (route) => history.state?.tab || tabOf(route) || (route.startsWith('k-') ? 'library' : null)
// The page above this one: kalaam -> its poet, poet/subject/theme -> its Library section. Tab roots have none.
function upOf(db, r) {
  const k = r.match(/^k-(\w+-\d+)/)
  if (k) return db.byId[k[1]] ? 'poet-' + db.byId[k[1]].c : 'poets'
  if (r.startsWith('poet-')) return 'poets'
  if (r.startsWith('subject-')) return db.subject[r.slice(8) === 'durood' ? 'salam' : r.slice(8)] ? 'subjects' : 'themes'
  if (r.startsWith('theme-')) return db.theme[ALIAS[r.slice(6)] || r.slice(6)]?.g === 'Occasions' ? 'occasions' : 'themes'
  if (r === 'about' || r === 'features' || r === 'details') return ''
  if (r.startsWith('collection-')) return 'collections'
  return null
}

// A modal layer (meaning sheet, Recite): everything outside it is inert while it is open, so Tab and screen
// readers stay inside (WCAG 2.4.3). Focus moves to `first` and returns to where it was on close.
// Inert is lifted before focus returns, so the trigger can take it back; nested layers restore in order.
function useModal(ref, first) {
  useEffect(() => {
    const back = document.activeElement, set = []
    for (let el = ref.current; el?.parentElement && el !== document.body; el = el.parentElement)
      for (const sib of el.parentElement.children) if (sib !== el && !sib.inert) { sib.inert = true; set.push(sib) }
    first.current?.focus()
    return () => { set.forEach(s => { s.inert = false }); back?.focus?.() }
  }, [ref, first])
}
// Theme ids that were renamed, and old subjects that are now themes, so earlier links still open
const ALIAS = { love: 'ishq', intercession: 'shafaat', longing: 'gham-e-madina', 'death-grave': 'maut', 'urs-ala-hazrat': 'ala-hazrat', 'yawm-e-raza': 'ala-hazrat', maa: 'maa-baap' }
const Icon = {
  search: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>,
  tag: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12V4h8l10 10-8 8L3 12Z" /><circle cx="7.5" cy="7.5" r="1.5" /></svg>,
  book: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z" /><path d="M4 19a2 2 0 0 1 2-2h13" /></svg>,
  back: <svg className="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg>,
  next: <svg className="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>,
  more: <svg className="more-ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>,
  close: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6 6 18" /></svg>,
}

const NAV_ICON = {
  home: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z" /></svg>,
}
const Heart = ({ on }) => <svg viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.1C1.4 8 3.3 4.5 6.9 4.5c2 0 3.7 1 5.1 2.9 1.4-1.9 3.1-2.9 5.1-2.9 3.6 0 5.5 3.5 4.2 6.9-1.8 4.5-9.3 9.1-9.3 9.1Z" /></svg>

// Favourites live only in this browser's localStorage: s = couplet ids ("1-1-s3"), k = kalaam ids ("1-1"), newest first.
const NO_WORDS = {}
// Where a kalaam comes from, named as navigation names poets: "Ala Hazrat, Vol 1", "Hasan Raza"
const fromName = (db, p) => db.coll[p.c].short + (p.c === 'hb' ? ', Vol ' + p.v : '')
const couplets = (n) => n + (n === 1 ? ' couplet' : ' couplets') // counts always say what they count (T15) // Recite: verse with no tappable words
const FAV_KEY = 'kalam-e-raza.fav.v1'
const FavCtx = createContext(null)
const idList = (a) => (Array.isArray(a) ? [...new Set(a.filter(x => typeof x === 'string'))] : [])
const readFavs = () => {
  try { const f = JSON.parse(localStorage.getItem(FAV_KEY)) || {}; return { s: idList(f.s), k: idList(f.k) } } catch { return { s: [], k: [] } }
}
function useFavStore() {
  const [favs, setFavs] = useState(readFavs)
  useEffect(() => {
    const on = (e) => { if (e.key === FAV_KEY || e.key === null) setFavs(readFavs()) }
    addEventListener('storage', on)
    return () => removeEventListener('storage', on)
  }, [])
  const toggle = useCallback((kind, id) => setFavs(f => {
    const next = { ...f, [kind]: f[kind].includes(id) ? f[kind].filter(x => x !== id) : [id, ...f[kind]] }
    try { localStorage.setItem(FAV_KEY, JSON.stringify(next)) } catch { } // storage blocked or full: keep it for this visit only
    return next
  }), [])
  return useMemo(() => ({ favs, toggle }), [favs, toggle])
}

// Recently opened kalaam and the couplet the reader was on, newest first, kept on this device only (ia.md §8.5).
const RECENT_KEY = 'kalam-e-raza.recent.v1'
const readRecent = () => {
  try { const r = JSON.parse(localStorage.getItem(RECENT_KEY)); return Array.isArray(r) ? r.filter(x => x && typeof x.id === 'string' && x.s > 0) : [] } catch { return [] }
}
const saveRecent = (id, s) => {
  try { localStorage.setItem(RECENT_KEY, JSON.stringify([{ id, s }, ...readRecent().filter(x => x.id !== id)].slice(0, 6))) } catch { } // storage blocked: nothing is remembered
}
// The couplet across the middle of the screen; near the top of the page, the linked one or the first.
function middleCouplet(count, t) {
  if (scrollY < 80) return t ? Math.min(+t, count) - 1 : 0
  const mid = innerHeight / 2, all = [...document.querySelectorAll('main .sher')]
  const hit = all.findIndex(el => { const r = el.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid })
  if (hit >= 0) return hit
  const below = all.findIndex(el => el.getBoundingClientRect().top > mid) // between couplets: the next one down
  return below >= 0 ? below : Math.max(all.length - 1, 0) // past the last couplet: the last
}

// Verse text size, kept on this device only: a multiplier on the verse type (DESIGN.md Verse), set as --vs on <html>.
const SIZE_KEY = 'kalam-e-raza.size.v1'
const SIZES = [1, 1.15, 1.3, 1.5]
function useVerseSize() {
  const [i, setI] = useState(() => { try { return Math.max(0, SIZES.indexOf(+localStorage.getItem(SIZE_KEY))) } catch { return 0 } })
  useEffect(() => {
    document.documentElement.style.setProperty('--vs', SIZES[i])
    try { localStorage.setItem(SIZE_KEY, SIZES[i]) } catch { } // storage blocked: the size holds for this visit only
  }, [i])
  return [i, setI]
}
function SizeCtl({ size: [i, setI] }) {
  return <div className="sizectl" role="group" aria-label="Verse text size">
    <button className="btn" disabled={i === 0} onClick={() => setI(i - 1)}><span className="a-sm">A</span>−<span className="vh"> smaller verse text</span></button>
    <button className="btn" disabled={i === SIZES.length - 1} onClick={() => setI(i + 1)}><span className="a-lg">A</span>+<span className="vh"> larger verse text</span></button>
  </div>
}

// Theme: Auto (follows the phone), Light or Dark, kept on this device only. index.html applies the saved one
// before the first paint with window.krTheme, the one function that sets it (data-theme on <html>, theme-color).
const THEME_KEY = 'kalam-e-raza.theme.v1'
const THEMES = [['auto', 'Auto', 'Follows your phone'], ['light', 'Light'], ['dark', 'Dark']]
const THEME_IC = {
  auto: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" /></svg>,
  light: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>,
  dark: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" /></svg>,
}
// A disclosure in the top bar: the button names the current theme, the menu is three radios. Arrow keys
// preview a theme in place; a tap, Enter or Esc closes it, and so does tapping outside or a page change.
function ThemeMenu({ route }) {
  const [t, setT] = useState(() => document.documentElement.dataset.theme || 'auto')
  const [open, setOpen] = useState(false)
  const ref = useRef(null), btn = useRef(null)
  const close = (refocus) => { setOpen(false); if (refocus) btn.current?.focus() }
  const pick = (v) => {
    setT(window.krTheme ? window.krTheme(v) : v)
    try { v === 'auto' ? localStorage.removeItem(THEME_KEY) : localStorage.setItem(THEME_KEY, v) } catch { } // storage blocked: the theme holds for this visit only
  }
  useEffect(() => setOpen(false), [route])
  useEffect(() => {
    if (!open) return
    ref.current.querySelector('input:checked')?.focus()
    const out = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const key = (e) => { if (e.key === 'Escape') close(true) }
    addEventListener('pointerdown', out); addEventListener('keydown', key)
    return () => { removeEventListener('pointerdown', out); removeEventListener('keydown', key) }
  }, [open])
  const name = THEMES.find(x => x[0] === t)[1]
  return <div className="thwrap" ref={ref} onBlur={e => { if (e.relatedTarget && !ref.current.contains(e.relatedTarget)) setOpen(false) }}>
    <button ref={btn} className="nb thbtn" aria-expanded={open} aria-controls="thmenu" aria-label={`Theme: ${name}`} title="Theme" onClick={() => setOpen(!open)}>{THEME_IC[t]}</button>
    {open && <fieldset className="thmenu" id="thmenu">
      <legend>Theme</legend>
      {THEMES.map(([v, n, d]) => <label key={v} className="thopt">
        {/* a keyboard arrow also fires click (detail 0): it previews; a real tap (detail > 0) chooses and closes */}
        <input type="radio" name="kr-theme" value={v} checked={t === v} onChange={() => pick(v)}
          onClick={e => { if (e.detail) close(true) }} onKeyDown={e => { if (e.key === 'Enter') close(true) }} />
        {THEME_IC[v]}<span>{n}{d && <small>{d}</small>}</span>
      </label>)}
    </fieldset>}
  </div>
}

function FavBtn({ kind, id, label }) {
  const { favs, toggle } = useContext(FavCtx)
  const [pop, setPop] = useState(false)
  const on = favs[kind].includes(id)
  return <button className={'btn fav' + (on ? ' on' : '') + (pop && on ? ' pop' : '') + (label ? ' txt' : '')} aria-pressed={on}
    aria-label={kind === 'k' ? 'Fav this kalaam' : 'Fav this couplet'} title={on ? 'Remove from Fav' : 'Add to Fav'}
    onClick={() => { setPop(!on); toggle(kind, id) }}><Heart on={on} />{label && <span>{on ? 'In Fav' : label}</span>}</button>
}

// Dev only: ?data=worst adds a collection, kalaam and dictionary entry built from the realistic worst case of
// every rendered value (.ui-workflow/components.md). Never active in a production build.
function worstCase(d) {
  if (!import.meta.env.DEV || new URLSearchParams(location.search).get('data') !== 'worst') return d
  const long = 'Shabbar-Faatima-Haidar-o-Hasnain-e-Kareemain'
  const w = { id: d.dict.length, w: long, o: 'Persian and Arabic compound', m: ['Hazrat Imam Hasan (Shabbar), Hazrat Fatima Zahra and Hazrat Ali (Haidar), the noble household of the Prophet ﷺ', 'a name invoking the Ahl-e-Bait together', 'the two grandsons, Imam Hasan and Imam Husain', 'used in manqabat as a single honorific chain'] }
  const idx = { ...d.idx, [norm(long)]: w.id }
  const coll = { id: 'zz', name: 'Kalaam-e-Ameer-e-Ahle-Sunnat-o-Jamaat', short: 'Worst case', poet: 'Ameer-e-Ahle-Sunnat Hazrat Allama Maulana Abu Bilal Muhammad Ilyas Attar Qadri Razavi Ziyai', years: 'born 1950', credit: 'Dev fixture: worst-case values for every field the kalaam components render.' }
  const one = { id: 'zz-1', c: 'zz', v: null, n: 1, page: null, url: 'https://www.naat-hindi.com/2026/12/shajrah-shareef-ya-ilaahi-rahm-farma-mustafa-ke-waaste-ya-rasoolallah-karam-kijiye-khuda-ke-waaste.html',
    title: "Shajrah Shareef – Ya Ilaahi Rahm Farma Mustafa Ke Waaste Ya Rasool'Allah Karam Kijiye Khuda Ke Waaste",
    sub: ['hamd', 'naat', 'manqabat', 'munajat', 'salam', 'nasheed'], ht: ['awsaf', 'ishq', 'shafaat', 'gham-e-madina', 'ghaus', 'karbala', 'milad', 'madina'], th: ['awsaf', 'ishq', 'shafaat', 'gham-e-madina', 'ghaus', 'karbala', 'milad', 'madina'],
    s: [{ l: ['Lab Par Aa Jaata Hai Jab Naame Janaab Munh Me Ghul Jaata He Shahd e Nayaab, ' + long + ' Ke Sadqe', 'Wajd Me Hoke Ham Ay Jaan Bekaraar Jaan Kahne Lage Pari, ' + long], t: ['generosity', 'beauty', 'light', 'sins', 'love', 'longing', 'madina', 'maqta'] }] }
  const empty = { id: 'zz-2', c: 'zz', v: null, n: 2, page: null, url: null, title: 'Ya', sub: [], ht: [], th: [], s: [] }
  return { ...d, dict: [...d.dict, w], idx, collections: [...d.collections, coll], poems: [...d.poems, one, empty] }
}

export default function App() {
  const favStore = useFavStore()
  const store = useReaderStore()
  const [say, toasts] = useToast()
  const readerCtx = useMemo(() => ({ ...store, say }), [store, say])
  const size = useVerseSize()
  const [data, setData] = useState(null)
  const [err, setErr] = useState(null)
  const [route, setRoute] = useState(ROUTE())
  const [word, setWord] = useState(null) // {entry, key}
  const [query, setQuery] = useState('')
  const [online, setOnline] = useState(navigator.onLine)
  const [tries, setTries] = useState(0) // bumped by Try again to fetch the data again
  const [away, setAway] = useState(false) // tab bar slid away while reading a kalaam
  const [titled, setTitled] = useState(false) // the page heading has scrolled under the bar
  const revisit = useRef(false) // this route change is Back or Forward to a page seen before
  const welcomeOn = useRef(false), skipNow = useRef() // the first-open page is showing; leaving it any way but Save counts as Skip
  skipNow.current = store.skip

  useEffect(() => {
    const on = () => {
      scrollAt[lastRoute] = scrollY
      if (welcomeOn.current) skipNow.current() // Back, or a link, away from the first-open page: asked once, answered no
      const r = ROUTE()
      revisit.current = !!history.state // entries we have stamped before are Back/Forward visits
      if (history.state && !history.state.seen) history.replaceState({ ...history.state, seen: true }, '')
      if (!history.state) {
        // A kalaam opened from a collection remembers which, so it can offer the next one in the reader's order
        const step = collStep, coll = !r.startsWith('k-') ? undefined : step ? step.id : lastRoute.startsWith('collection-') ? lastRoute.slice(11) : undefined
        history.replaceState({ from: step ? step.from : lastRoute, tab: coll ? 'collections' : r.startsWith('k-') ? tabNow(lastRoute) : tabOf(r), coll }, '')
      }
      collStep = null
      lastRoute = r
      const apply = () => { setRoute(r); setWord(null); setAway(false) }
      vt?.skipTransition() // Back during a morph ends it at once rather than flying the wrong heading
      const t = tileMorph; tileMorph = null
      if (t && performance.now() - tileAt > 500) t.style.removeProperty('view-transition-name') // a stale request
      if (!t || !t.isConnected || performance.now() - tileAt > 500) return apply()
      const run = vt = document.startViewTransition(() => {
        t.style.removeProperty('view-transition-name'); document.documentElement.classList.add('vt-in')
        flushSync(apply); scrollTo(0, 0)
      })
      run.finished.finally(() => { if (vt === run) { document.documentElement.classList.remove('vt-in'); vt = null } })
    }
    const net = () => setOnline(navigator.onLine)
    addEventListener('hashchange', on); addEventListener('online', net); addEventListener('offline', net)
    return () => { removeEventListener('hashchange', on); removeEventListener('online', net); removeEventListener('offline', net) }
  }, [])
  useEffect(() => {
    setErr(null)
    fetch('./data.json').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json() }).then(d => setData(worstCase(d))).catch(e => setErr(String(e)))
  }, [tries])

  const db = useMemo(() => data && buildDb(data), [data])
  // First open (ia.md §9.4 F1): a reader who was never asked sees the details page once, in place of the first
  // page that is not a kalaam. A shared verse is never behind it.
  const welcome = !!db && store.status === 'new' && !route.startsWith('k-') && !(import.meta.env.DEV && route === 'dev-components')
  welcomeOn.current = welcome
  collsNow = store.colls // before the title is worked out: a collection's page is named by its title, and a rename shows at once
  useEffect(() => { document.title = !db ? 'Kalam-e-Raza' : welcome ? 'Welcome · Kalam-e-Raza' : pageTitle(db, route) }, [db, route, welcome, store.colls])
  const hadWelcome = useRef(false)
  useEffect(() => { // Save or Skip: the page asked for takes its place, from the top, and its heading takes focus
    if (hadWelcome.current && !welcome) { scrollTo(0, 0); focusHeading() }
    hadWelcome.current = welcome
  }, [welcome])

  useEffect(() => {
    const m = route.match(/^k-(\w+-\d+)-s(\d+)$/)
    if (revisit.current && scrollAt[route] != null) { const y = scrollAt[route]; requestAnimationFrame(() => scrollTo(0, y)) } // Back: same place
    else if (m) setTimeout(() => document.getElementById('s' + m[2])?.scrollIntoView({ block: 'center' }), 60)
    else scrollTo(0, 0)
  }, [route, db])
  useEffect(() => {
    const on = () => setTitled(scrollY > 160)
    on(); addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [route])
  // While reading a kalaam the tab bar slides away on scroll down and returns on scroll up or at the end.
  useEffect(() => {
    if (!route.startsWith('k-')) return
    let y = scrollY
    const on = () => {
      const d = scrollY - y
      if (Math.abs(d) < 8) return
      const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 40
      setAway(d > 0 && scrollY > 120 && !end); y = scrollY
    }
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [route])

  if (err) return <div className="wrap state" role="alert">
    <h1>The kalaam didn't load</h1>
    <p>{online ? 'The connection may be slow or the site busy. Try again in a moment.' : "You're offline, and this device hasn't saved the kalaam yet. Connect once and they stay available offline."}</p>
    <button className="btn" onClick={() => setTries(t => t + 1)}>Try again</button>
    <p className="lbl">Details: {err}</p>
  </div>
  if (!db) return <p className="wrap state" role="status">Opening the kalaam…</p>

  const openWord = (key, id) => setWord({ entry: db.dict[id], key })
  const search = (q) => { setQuery(q); go('search') }
  // One place for the four destinations: bottom tabs on phones, the top bar on wide screens (ia.md §8.3).
  if (SEGS.some(([id]) => id === route)) lastSeg = route
  const tab = tabNow(route), inner = !welcome && upOf(db, route) !== null
  const tabLinks = navLinks(tab, lastSeg, store.known ? 'open' : 'locked')
  let view
  const k = route.match(/^k-(\w+-\d+)(?:-s(\d+))?$/)
  if (welcome) view = <Details />
  else if (k) view = <Poem db={db} poem={db.byId[k[1]]} target={k[2]} word={word} onWord={openWord} size={size} />
  else if (SEGS.some(([id]) => id === route)) view = <Library db={db} seg={route} onSearch={search} />
  else if (route.startsWith('theme-')) view = <Theme db={db} id={ALIAS[route.slice(6)] || route.slice(6)} word={word} onWord={openWord} />
  else if (route.startsWith('poet-')) view = <Poet db={db} id={route.slice(5)} />
  else if (route.startsWith('subject-')) {
    const id = route.slice(8) === 'durood' ? 'salam' : route.slice(8)
    view = db.subject[id] ? <Subject db={db} id={id} /> : <Theme db={db} id={ALIAS[id] || id} word={word} onWord={openWord} />
  }
  else if (route === 'fav') view = <Favs db={db} word={word} onWord={openWord} />
  else if (route === 'about') view = <About db={db} />
  else if (route === 'features') view = <Features db={db} />
  else if (route === 'details') view = <Details />
  else if (route === 'collections') view = <Collections db={db} />
  else if (route.startsWith('collection-')) view = <Collection key={route} db={db} id={route.slice(11)} />
  else if (route === 'search') view = <Search db={db} q={query} setQ={setQuery} word={word} onWord={openWord} />
  else if (route === '') view = <Home db={db} word={word} onWord={openWord} />
  else if (import.meta.env.DEV && route === 'dev-components') view = <DevGallery db={db} />
  else view = <NotFound what="Page" />

  return <FavCtx.Provider value={favStore}><ReaderCtx.Provider value={readerCtx}>
    <a className="skip" href="#" onClick={e => { e.preventDefault(); const m = document.querySelector('main'); m.tabIndex = -1; m.focus() }}>Skip to the page</a>
    <header className={'top' + (inner ? ' inner' : '')}>
      {inner && <Back db={db} route={route} />}
      {inner && <span className={'bartitle' + (titled ? ' on' : '')} aria-hidden="true">{routeName(db, route)}</span>}
      <a className="brand" href="#">Kalam-e-Raza<small>Ala Hazrat & other poets · Roman Urdu</small></a>
      {welcome ? <button className="nb skipb" onClick={() => { store.skip(); leaveDetails() }}>Skip</button> : <nav className="topnav" aria-label="Main">{tabLinks}</nav>}
      <ThemeMenu route={route} />
    </header>
    {!online && <p className="offline" role="status">You're offline. Every kalaam still opens; source and Rekhta links need a connection.</p>}
    <main>{inner && <div className="wrap backrow"><Back db={db} route={route} /></div>}{view}</main>
    <footer className="wrap">
      <p>Prototype for review: subjects, theme tags and word meanings are drafts awaiting scholarly checking.</p>
      {!welcome && <div className="flinks"><a className="flink" href="#about" aria-current={route === 'about' ? 'page' : undefined}>About this site</a><a className="flink" href="#features" aria-current={route === 'features' ? 'page' : undefined}>Features</a><a className="flink" href="#details" aria-current={route === 'details' ? 'page' : undefined}>Your details</a></div>}
      {/* Every collection's credit stays in the footer, folded so it doesn't fill the phone under each page (user decision, 13 Dec) */}
      <details className="credits"><summary>Sources and credits</summary>
        {db.collections.map(c => <p key={c.id}><b>{c.name}</b>: poetry of {c.poet} ({c.years}). {c.credit}</p>)}
        {db.dict.some(e => e.r) && <p><b>Word meanings</b>: many are shortened from <a href="https://www.rekhtadictionary.com/" target="_blank" rel="noopener">Rekhta Dictionary</a> (Rekhta Foundation); each of those links to its full entry there.</p>}
      </details>
    </footer>
    {!welcome && <nav className={'tabbar' + (away ? ' away' : '')} aria-label="Main">{tabLinks}</nav>}
    {word && <WordSheet w={word} onClose={() => setWord(null)} onFind={(q) => { setWord(null); search(q) }} />}
    {toasts}
  </ReaderCtx.Provider></FavCtx.Provider>
}

// The name of the page a route opens: the tab title, Back's label and the Home rows all use it.
function routeName(db, route) {
  const k = route.match(/^k-(\w+-\d+)(?:-s(\d+))?$/), id = (p) => ALIAS[route.slice(p)] || route.slice(p)
  return k ? db.byId[k[1]]?.title
    : route.startsWith('theme-') ? db.theme[id(6)]?.name
    : route.startsWith('subject-') ? (db.subject[route.slice(8) === 'durood' ? 'salam' : route.slice(8)] || db.theme[id(8)])?.name
    : route.startsWith('poet-') ? db.coll[route.slice(5)]?.short
    : route.startsWith('collection-') ? collsNow.find(c => c.id === route.slice(11))?.title
    : { details: 'Your details', collections: 'Collections', '': 'Home', search: 'Search', fav: 'Fav', about: 'About', features: 'Features', poets: 'Poets', subjects: 'Subjects', occasions: 'Occasions', themes: 'Themes' }[route]
}
function pageTitle(db, route) {
  const c = route.match(/-s(\d+)$/), name = routeName(db, route)
  if (!route) return 'Kalam-e-Raza'
  return name ? (c && route.startsWith('k-') ? `Couplet ${c[1]} · ` : '') + name + (SEGS.some(([id]) => id === route) ? ' · Library' : '') + ' · Kalam-e-Raza' : 'Not found · Kalam-e-Raza'
}

// Back (ia.md §8.3): one control, always labelled with where it goes. Within a visit it returns to the page
// you came from; on a page opened from a link it goes up to the parent page instead.
function Back({ db, route }) {
  const from = history.state?.from, up = upOf(db, route)
  const back = from !== undefined && from !== route, to = back ? from : up
  if (to === null || to === undefined) return null
  return <a className="back" href={'#' + to} onClick={e => { if (back) { e.preventDefault(); history.back() } }}>
    {Icon.back}<span>{routeName(db, to) || 'Back'}</span>
  </a>
}

function buildDb(data) {
  const byId = {}, shers = []
  data.poems.forEach((p, pi) => {
    byId[p.id] = p
    p.s.forEach((s, si) => shers.push({ id: `${p.id}-s${si + 1}`, p, si, s }))
  })
  const ms = new MiniSearch({
    fields: ['text'], storeFields: [],
    tokenize: (t) => words(t), processTerm: (t) => norm(t) || null,
    searchOptions: { prefix: (t) => t.length >= 4, fuzzy: (t) => (t.length > 5 ? 0.2 : 0) },
  })
  ms.addAll(shers.map((x, i) => ({ id: i, text: x.s.l.join(' ') })))
  // A theme holds the kalaam tagged with it by hand (poems) and the couplets its keywords matched (c);
  // n counts every kalaam it touches either way.
  const themes = data.themes.map(t => {
    const poems = data.poems.filter(p => p.ht.includes(t.id))
    const touched = new Set(poems.map(p => p.id))
    let c = 0
    shers.forEach(x => { if (x.s.t.includes(t.id)) { c++; touched.add(x.p.id) } })
    return { ...t, poems, c, n: touched.size, keys: [t.name, ...t.k].map(phrase) }
  }).filter(t => t.n)
  const theme = Object.fromEntries(themes.map(t => [t.id, t]))
  const sherById = Object.fromEntries(shers.map(x => [x.id, x]))
  const coll = Object.fromEntries(data.collections.map(c => [c.id, c]))
  data.poems.forEach(p => { p.poet = coll[p.c].poet; p.short = p.c === 'hb' ? 'Hadaiq ' + p.v : coll[p.c].short })
  const subjects = (data.subjects || []).map(su => ({ ...su, poems: data.poems.filter(p => (p.sub || []).includes(su.id)), keys: [su.name, ...su.k].map(phrase) }))
  const subject = Object.fromEntries(subjects.map(su => [su.id, su]))
  return { ...data, coll, byId, shers, sherById, ms, themes, theme, subjects, subject }
}

// Subject search: "eid e milad naat ala hazrat" should land on the Milad subject, so filler words are dropped
// and the rest is compared with each subject's names in normalised Roman Urdu.
const FILLER = new Set(['nat', 'nats', 'kalam', 'ala', 'hazrat', 'ahmed', 'ahmad', 'raza', 'khan', 'ki', 'ke', 'ka', 'par', 'pe', 'on', 'of', 'the', 'about', 'for', 'poem', 'poems', 'manqabat', 'sharif'])
const phrase = (t) => words(t).map(norm).filter(w => w && w !== 'e').join(' ')
// Themes win over subjects: "naat" or "salam" opens that subject, but "ghaus e azam manqabat" opens the
// Ghaus-e-Azam theme. Subject words like naat and manqabat are fillers, so only the full query is checked for them.
function matchSubjects(db, q) {
  const raw = q.trim().toLowerCase()
  if (raw.length < 3) return []
  const pw = POET_WORDS[poetIn(q)] || []
  const all = words(q).map(norm).filter(w => w && w !== 'e' && !pw.includes(w))
  const qp = all.filter(w => !FILLER.has(w)).join(' ')
  const hindi = (x) => x.hi && raw.includes(x.hi.replace(/ ?\(.*\)| ﷺ/g, ''))
  const themes = db.themes.filter(t => t.poems.length && (hindi(t) ||
    (qp.length >= 3 && t.keys.some(k => (' ' + qp + ' ').includes(' ' + k + ' ') || (qp.length >= 4 && k.startsWith(qp))))))
  if (themes.length) return themes.map(t => ({ ...t, kind: 'theme' }))
  const qa = ' ' + all.join(' ') + ' '
  return db.subjects.filter(su => su.poems.length && (hindi(su) || su.keys.some(k => qa.includes(' ' + k + ' ')))).map(su => ({ ...su, kind: 'subject' }))
}

function Verse({ lines, word, onWord, idx }) {
  return <p className="v">{lines.map((l, i) => <span className="ln" key={i}>{l.split(WORD).map((part, j) => {
    if (j % 2 === 0) return <Fragment key={j}>{part}</Fragment>
    const key = norm(part), id = idx[key]
    if (id === undefined) return <Fragment key={j}>{part}</Fragment>
    const on = word && word.key === key + '@' + i + '@' + j + '@' + lines[0]
    return <button key={j} className={'w' + (on ? ' on' : '')} onClick={() => onWord(key + '@' + i + '@' + j + '@' + lines[0], id)}>{part}</button>
  })}</span>)}</p>
}

// On a kalaam page (onPick given) Fav, Copy and Share show only under the picked couplet: the linked one, or the one the
// reader tapped or opened with its number. Lists of single couplets (search, Fav, themes) always show them.
function Sher({ db, x, n, word, onWord, showFrom, target, open = true, onPick }) {
  const { favs } = useContext(FavCtx)
  const sid = `${x.p.id}-s${x.si + 1}`
  const tags = x.s.t.filter(t => db.theme[t] && (showFrom || !x.p.th.includes(t))) // unknown or renamed ids never show as empty pills
  const [copied, setCopied] = useState('') // '', 'Copied' or the failure note
  const [report, setReport] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(x.s.l.join('\n') + '\n— ' + x.p.poet + ', ' + x.p.title); setCopied('Copied') }
    catch { setCopied("Couldn't copy: select the text instead") } // clipboard blocked (old browser, insecure page, permission)
    setTimeout(() => setCopied(''), 2500)
  }
  // Share: the verse, who wrote it, and the couplet's own link (#k-<id>-s<n>, which opens the kalaam at this
  // couplet), as one text. The link goes inside the text, not in share()'s url field, because some apps (WhatsApp
  // on iPhone) keep only the url and drop the text. Where the browser can't share, that same text is copied.
  const share = async () => {
    const text = x.s.l.join('\n') + '\n— ' + x.p.poet + ', ' + x.p.title + '\n' + location.href.split('#')[0] + `#k-${x.p.id}-s${x.si + 1}`
    if (navigator.share) {
      try { await navigator.share({ title: x.p.title, text }); return }
      catch (e) { if (e.name === 'AbortError') return } // the reader closed the share sheet: nothing to say
    }
    try { await navigator.clipboard.writeText(text); setCopied('Link copied') }
    catch { setCopied("Couldn't copy: select the text instead") }
    setTimeout(() => setCopied(''), 2500)
  }
  const pickTap = (ev) => { if (onPick && !open && !ev.target.closest('button,a')) onPick() }
  return <article className={'sher' + (target ? ' target' : '') + (onPick && open ? ' picked' : '')} id={'s' + n} onClick={pickTap}>
    <Verse lines={x.s.l} word={word} onWord={onWord} idx={db.idx} />
    {showFrom && <div className="from">from <a href={`#k-${x.p.id}-s${n}`}>{x.p.title}</a> · {db.coll[x.p.c].short}</div>}
    {tags.length > 0 && <div className="stags">{tags.map(t => <a className="tag" key={t} href={'#' + 'theme-' + t}>{db.theme[t]?.name}</a>)}</div>}
    <div className="sfoot">
      {onPick
        ? <button className="sno pick" aria-expanded={open} aria-label={`Couplet ${n}: Fav, copy, share or report`} onClick={onPick}>{n}{Icon.more}</button>
        : <span className="sno">{showFrom ? '' : n}</span>}
      {!open && favs.s.includes(sid) && <span className="saved"><Heart on /><span className="vh">In Fav</span></span>}
      {open && copied && copied !== 'Copied' && copied !== 'Link copied' && <span className="lbl" role="status">{copied}</span>}
      {open && <FavBtn kind="s" id={sid} />}
      {open && <button className="btn" onClick={copy}><span aria-live="polite">{copied === 'Copied' ? 'Copied' : 'Copy'}</span></button>}
      {open && <button className="btn" onClick={share} aria-label={copied === 'Link copied' ? undefined : `Share couplet ${n}`}><span aria-live="polite">{copied === 'Link copied' ? 'Copied with link' : 'Share'}</span></button>}
      {open && REPORT_URL && <button className="btn rflag" aria-label={`Report a problem with couplet ${n}`} onClick={() => setReport(true)}>{FLAG}</button>}
    </div>
    {report && <ReportSheet poem={x.p} n={x.si + 1} onClose={() => setReport(false)} />}
  </article>
}

// Home (ia.md §8.5): a short launchpad. Pick up where you left off, the Sher of the day, and the ways into
// the Library. The full lists live on the Library and poet pages.
function Home({ db, word, onWord }) {
  const [recent] = useState(() => readRecent().map(x => ({ ...x, p: db.byId[x.id] })).filter(x => x.p && x.s <= x.p.s.length))
  const [cont, ...others] = recent
  const occasions = db.themes.filter(t => t.g === 'Occasions')
  const now = new Date()
  const day = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(now.getFullYear(), 0, 0)) / 864e5)
  const daily = db.shers[(day * 37) % db.shers.length]
  return <>
    <section className={'hero' + (cont ? ' slim' : '')}><div className="wrap">
      <h1>The na’at of Ala Hazrat and the poets who followed him, in Roman Urdu</h1>
      <p>Read {db.poems.length} kalaam by Ala Hazrat and {db.collections.length - 1} poets of his tradition. Tap an underlined word for its meaning.</p>
      <a className="sbox go" href="#search">{Icon.search}<span>Search a line, a word or a poet</span></a>
    </div></section>
    <div className="wrap">
      {cont && <a className="cont" href={`#k-${cont.p.id}-s${cont.s}`}>
        <span className="lbl">Continue reading</span>
        <span className="t">{cont.p.title}</span>
        <span className="c">{fromName(db, cont.p)} · couplet {cont.s} of {cont.p.s.length}</span>
      </a>}
      {others.length > 0 && <>
        <h2 className="sec">Recently opened</h2>
        {others.slice(0, 4).map(x => <a key={x.id} className="row" href={`#k-${x.p.id}-s${x.s}`}><span className="t">{x.p.title}</span><span className="c">{fromName(db, x.p)}</span></a>)}
      </>}
      <h2 className="sec">For an occasion</h2>
      <div className="chips">{occasions.map(t => <a key={t.id} className="chip" href={'#' + 'theme-' + t.id}>{t.name}<b>{themeShort(t)}</b></a>)}</div>
      <div className="daily">
        <div className="lbl">Sher of the day</div>
        <Sher db={db} x={daily} n={daily.si + 1} word={word} onWord={onWord} showFrom />
      </div>
      <Hint place="home" db={db} />
    </div>
  </>
}

// Recite ("Mehfil lamp", DESIGN.md): verse at lectern size, one couplet lit, screen kept awake.
function NotFound({ what }) {
  return <div className="wrap state">
    <h1>{what} not found</h1>
    <p>The link may be old or mistyped.</p>
    <div className="chips"><a className="btn" href={'#search'}>Search</a><a className="btn" href={'#poets'}>Library</a><a className="btn" href={'#'}>Home</a></div>
  </div>
}

function Recite({ db, poem, start, size, word, onWord, onClose }) {
  const n = poem.s.length
  const [i, setI] = useState(Math.min(start, Math.max(n - 1, 0)))
  const [awake, setAwake] = useState(null) // true: held awake; false: the browser can't
  const doneRef = useRef(), listRef = useRef(), rootRef = useRef()
  useModal(rootRef, doneRef)
  const step = useCallback((d) => setI(x => Math.min(n - 1, Math.max(0, x + d))), [n])
  useEffect(() => {
    let lock = null, alive = true
    const hold = async () => {
      if (!('wakeLock' in navigator)) { setAwake(false); return }
      try { if (document.visibilityState === 'visible') { lock = await navigator.wakeLock.request('screen'); if (alive) setAwake(true) } } catch { if (alive) setAwake(false) }
    }
    hold()
    const onVis = () => { if (document.visibilityState === 'visible') hold() } // the lock is dropped whenever the page is hidden
    document.addEventListener('visibilitychange', onVis)
    return () => { alive = false; document.removeEventListener('visibilitychange', onVis); lock?.release?.() }
  }, [])
  useEffect(() => {
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = overflow }
  }, [])
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    listRef.current?.querySelector(`[data-i="${i}"]`)?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
  }, [i])
  useEffect(() => {
    const onKey = (ev) => {
      if (word) return // the meaning sheet is open and owns the keys
      const onButton = ev.target.closest && ev.target.closest('button')
      if (ev.key === 'Escape') { ev.preventDefault(); onClose(i) }
      else if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(ev.key) || (ev.key === ' ' && !onButton)) { ev.preventDefault(); step(1) }
      else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(ev.key)) { ev.preventDefault(); step(-1) }
      else if (ev.key === 'Home') { ev.preventDefault(); setI(0) }
      else if (ev.key === 'End') { ev.preventDefault(); setI(Math.max(n - 1, 0)) }
    }
    addEventListener('keydown', onKey); return () => removeEventListener('keydown', onKey)
  }, [word, i, n, step, onClose])
  // A tap on a couplet lights it, so the light keeps the reader's place; a tap on the lit couplet (away from a word)
  // moves on to the next. Only the lit couplet's words open meanings, so a tap on any other couplet never opens the
  // dictionary. Previous/Next and the keys make the same moves without touch.
  const tap = (ev) => {
    if (ev.target.closest('button')) return
    const c = ev.target.closest('[data-i]'); if (!c) return
    const si = +c.dataset.i
    si === i ? step(1) : setI(si)
  }
  return <div className="recite" ref={rootRef} role="dialog" aria-modal="true" aria-label={'Recite: ' + poem.title}>
    <div className="rbar">
      <button ref={doneRef} className="btn" onClick={() => onClose(i)}>{Icon.back}Done</button>
      <SizeCtl size={size} />
      <span className="rtitle">{poem.title}</span>
      <span className="rcount" aria-live="polite">{n ? `${i + 1} / ${n}` : '0 / 0'}</span>
    </div>
    {awake === false && <p className="rnote">This browser can't keep the screen on. Turn off auto-lock while you recite.</p>}
    {n === 0
      ? <p className="empty">This kalaam has no couplets yet.</p>
      : <div className="rlist" ref={listRef} onClick={tap}>
        {poem.s.map((s, si) => <div key={si} data-i={si} className={'rsher' + (si === i ? ' on' : '')} aria-current={si === i ? 'step' : undefined}>
          <Verse lines={s.l} word={word} onWord={onWord} idx={si === i ? db.idx : NO_WORDS} />
        </div>)}
        <p className="rend">{i === n - 1 ? 'End of the kalaam' : ''}</p>
      </div>}
    <div className="rnav">
      <button className="btn" disabled={i <= 0} onClick={() => step(-1)}>{Icon.back}Previous</button>
      <button className="btn" disabled={i >= n - 1} onClick={() => step(1)}>Next{Icon.next}</button>
    </div>
  </div>
}

function Poem({ db, poem, target, word, onWord, size }) {
  const { known, colls } = useContext(ReaderCtx)
  const [recite, setRecite] = useState(null) // index of the couplet Recite opened at, or null
  const [report, setReport] = useState(false)
  const [add, setAdd] = useState('') // '', 'unlock' (the details sheet first) or 'add' (the Add to collection sheet)
  const [pick, setPick] = useState(target) // couplet number whose Fav, Copy and Share show; starts on the linked one
  const [seen, setSeen] = useState(poem?.id + '/' + target)
  if (seen !== poem?.id + '/' + target) { setSeen(poem?.id + '/' + target); setPick(target) } // new kalaam or link: reset
  const closeRecite = useCallback((at) => { setRecite(null); if (poem) saveRecent(poem.id, at + 1); setTimeout(() => document.getElementById('s' + (at + 1))?.scrollIntoView({ block: 'center' }), 0) }, [poem])
  // Remember this kalaam and the couplet in view, for Continue reading on Home.
  useEffect(() => {
    if (!poem) return
    saveRecent(poem.id, target ? Math.min(+target, poem.s.length || 1) : readRecent().find(x => x.id === poem.id)?.s || 1)
    let t
    const on = () => { clearTimeout(t); t = setTimeout(() => { if (scrollY > 80 && poem.s.length) saveRecent(poem.id, middleCouplet(poem.s.length, target) + 1) }, 400) }
    addEventListener('scroll', on, { passive: true })
    return () => { clearTimeout(t); removeEventListener('scroll', on) }
  }, [poem, target])
  if (!poem) return <NotFound what="Kalaam" />
  // Opened from a collection (the history entry says which): Previous and Next follow the reader's order there
  const cid = history.state?.coll, coll = cid && colls.find(c => c.id === cid)
  const order = coll ? coll.k.filter(id => db.byId[id]) : [], at = order.indexOf(poem.id), inColl = at >= 0
  const i = db.poems.indexOf(poem), prev = inColl ? db.byId[order[at - 1]] : db.poems[i - 1], next = inColl ? db.byId[order[at + 1]] : db.poems[i + 1]
  const plain = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey // a new tab is not this page changing
  const step = inColl ? (e) => { if (!plain(e)) return; e.preventDefault(); collStep = { id: cid, from: history.state?.from }; location.replace(e.currentTarget.getAttribute('href')) } : undefined
  const nearest = (t) => middleCouplet(poem.s.length, t) // the couplet the reader is looking at
  return <div className="wrap">
    <div className="ph">
      <p className="kfrom"><a href={'#poet-' + poem.c}>{fromName(db, poem)}</a> · Kalaam {poem.n}</p>
      <h1>{poem.title}</h1>
      <div className="meta"><span>{poem.poet}</span><span>{poem.s.length} {poem.s.length === 1 ? 'couplet' : 'couplets'}</span>{poem.page && <span>Book page {poem.page}</span>}{poem.url && <a href={poem.url} target="_blank" rel="noopener">Source</a>}</div>
      <div className="phbar">
        <span className="acts"><button className="btn recite-btn" disabled={!poem.s.length} onClick={() => setRecite(nearest(target))}>Recite</button><SizeCtl size={size} /><FavBtn kind="k" id={poem.id} label="Fav" /><AddBtn poem={poem} onOpen={() => setAdd(known ? 'add' : 'unlock')} /></span>
      </div>
    </div>
    {poem.s.length === 0 && <p className="empty">The couplets of this kalaam haven't been added yet.</p>}
    {poem.s.map((s, si) => <Sher key={si} db={db} x={{ s, p: poem, si }} n={si + 1} target={String(si + 1) === target} open={pick === String(si + 1)} onPick={() => setPick(p => p === String(si + 1) ? '' : String(si + 1))} word={word} onWord={onWord} />)}
    {((poem.sub || []).length > 0 || poem.th.length > 0) && <>
      <h2 className="sec">Subject and themes</h2>
      <div className="chips wrapc">
        {(poem.sub || []).map(t => <a key={t} className="chip subj" href={'#' + 'subject-' + t}>{db.subject[t].name}</a>)}
        {poem.th.filter(t => db.theme[t]).map(t => <a key={t} className="chip" href={'#' + 'theme-' + t}>{db.theme[t].name}</a>)}
      </div>
    </>}
    {(poem.th.length > 0 || poem.s.some(x => x.t.length)) && <p className="draft">Themes are drafts, awaiting review.</p>}
    {REPORT_URL && <p className="rline">Something wrong in this kalaam? <button className="btn link" onClick={() => setReport(true)}>{FLAG}Report a problem</button></p>}
    <Hint place="kalaam" db={db} />
    {inColl && <p className="cnav">
      <a href={'#collection-' + cid} onClick={e => { if (plain(e) && history.state?.from === 'collection-' + cid) { e.preventDefault(); history.back() } }}>{STACK}<bdi>{coll.title}</bdi></a>
      <span>{at + 1} of {order.length}</span>
    </p>}
    <div className="chips pn">
      {prev ? <a className="btn pnb" href={'#' + 'k-' + prev.id} onClick={step}>{Icon.back}<span><small>Previous{inColl && <span className="vh">in collection</span>}</small>{prev.title}</span></a> : <span />}
      {next && <a className="btn pnb nx" href={'#' + 'k-' + next.id} onClick={step}><span><small>Next{inColl && <span className="vh">in collection</span>}</small>{next.title}</span>{Icon.next}</a>}
    </div>
    {report && <ReportSheet poem={poem} n={pick ? +pick : 0} onClose={() => setReport(false)} />}
    {add === 'unlock' && <DetailsSheet why="add" onDone={() => setAdd('add')} onClose={() => setAdd('')} />}
    {add === 'add' && known && <AddSheet poem={poem} onClose={() => setAdd('')} />}
    {recite !== null && <Recite db={db} poem={poem} start={recite} size={size} word={word} onWord={onWord} onClose={closeRecite} />}
  </div>
}

function Favs({ db, word, onWord }) {
  const { favs } = useContext(FavCtx)
  // The list is fixed while the page is open, so a couplet un-hearted by mistake stays put and can be hearted again.
  const [shown] = useState(favs)
  const shers = useMemo(() => shown.s.map(id => db.sherById[id]).filter(Boolean), [db, shown])
  const poems = useMemo(() => shown.k.map(id => db.byId[id]).filter(Boolean), [db, shown])
  const [tab, setTab] = useState(shers.length || !poems.length ? 's' : 'k')
  const count = { s: favs.s.filter(id => db.sherById[id]).length, k: favs.k.filter(id => db.byId[id]).length }
  const tabs = [['s', 'Couplets'], ['k', 'Kalaam']]
  return <div className="wrap">
    <div className="ph">
      <h1 className="favh"><Heart on />Fav</h1>
      <div className="meta">Your saved couplets and kalaam. They are kept on this device only, in this browser.</div>
    </div>
    <Hint place="fav" db={db} />
    {shers.length + poems.length === 0
      ? <div className="empty favempty"><Heart /><p><b>Nothing in Fav yet</b></p><p>Tap the heart under any couplet, or at the top of a kalaam, to keep it here.</p><a className="btn" href={'#poets'}>Open the library</a></div>
      : <>
        <div className="tabs" role="tablist">{tabs.map(([id, name]) => <button key={id} role="tab" aria-selected={tab === id} className={'tab' + (tab === id ? ' on' : '')} onClick={() => setTab(id)}>{name} · {count[id]}</button>)}</div>
        {tab === 's' && (shers.length
          ? <Paged items={shers} render={x => <Sher key={x.id} db={db} x={x} n={x.si + 1} word={word} onWord={onWord} showFrom />} />
          : <p className="empty">No couplets saved yet. Tap the heart under a couplet.</p>)}
        {tab === 'k' && (poems.length
          ? poems.map(p => <div className="frow" key={p.id}><a className="row" href={'#' + 'k-' + p.id}><span className="t">{p.title}</span><span className="c">{p.short} · {couplets(p.s.length)}</span></a><FavBtn kind="k" id={p.id} /></div>)
          : <p className="empty">No kalaam saved yet. Open a kalaam and tap Fav at the top.</p>)}
      </>}
  </div>
}

// Library (ia.md §8.5, redesigned 14 Dec): every way of browsing in one place, one section at a time. Each
// section is its own route (#poets, #subjects, #occasions, #themes), so a section can be linked and Back
// returns to it. Sections are switched from a menu, not a tab strip: a drawer on phones (the "Sections" button
// beside the title) and a sticky side menu on wide screens. Themes are folded into their groups, and the menu
// lists the groups too, so the one nested section can be entered at the right group.
const MENU_IC = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
const CHEV_DOWN = <svg className="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
const SEC_LEAD = {
  poets: 'Ala Hazrat’s Hadaiq-e-Bakhshish and the poets who follow him.',
  subjects: 'What kind of kalaam it is: Hamd, Naat, Manqabat, Munajaat, Salaam or Nasheed.',
  occasions: 'Kalaam for a gathering, by occasion.',
  themes: 'What a kalaam talks about.',
}
const slug = (g) => g.toLowerCase().replace(/[^a-z]+/g, '-')
// A theme's count, in the same figures its own page shows: hand-tagged kalaam, then keyword-matched couplets
// One shape on every row and tile, so a column compares; the non-zero figures are set in full ink so the real number leads (a dimmed zero would fail AA)
const themeCount = (t) => <>{[t.poems.length + ' kalaam', couplets(t.c)].map((x, i) => <Fragment key={i}>{i ? ' · ' : ''}<span className={x.startsWith('0 ') ? undefined : 'nz'}>{x}</span></Fragment>)}</>
const themeShort = (t) => t.poems.length ? t.poems.length + ' kalaam' : couplets(t.c) // for chips: the page's first figure
let pendingGroup = null // a theme group picked from the menu while on another section
// Back/Forward entries have been stamped before; the hashchange handler stamps a fresh one. A list the reader
// returns to is shown settled, so the entrance plays only when they switch section (DESIGN.md Motion).
const revisitLib = () => !!history.state?.seen


function libCounts(db) {
  const groups = [...new Set(db.themes.map(t => t.g))].filter(g => g !== 'Occasions')
  const themes = db.themes.filter(t => t.g !== 'Occasions').length
  return {
    poets: `${db.collections.length} poets`, subjects: `${db.subjects.filter(su => su.poems.length).length} subjects`,
    occasions: `${db.themes.filter(t => t.g === 'Occasions').length} occasions`,
    themes: `${themes} themes in ${groups.length} groups`, groups, nThemes: themes,
  }
}

// The section menu: one list for the phone drawer and the desktop side menu.
function LibNav({ db, seg, onPick, onGroup }) {
  const n = libCounts(db)
  return <ul className="libnav">{SEGS.map(([id, name]) => <li key={id}>
    <a href={'#' + id} className={'lni' + (seg === id ? ' on' : '')} aria-current={seg === id ? 'page' : undefined} onClick={onPick}>
      <span className="lt">{name}<small>{n[id]}</small></span>
    </a>
    {id === 'themes' && <ul className="lsub" aria-label="Theme groups">{n.groups.map(g =>
      <li key={g}><button className="lsi" onClick={() => onGroup(g)}>{g}</button></li>)}</ul>}
  </li>)}</ul>
}

function LibDrawer({ db, seg, onClose, onGroup }) {
  const root = useRef(), first = useRef()
  useModal(root, first)
  useEffect(() => {
    const k = (ev) => ev.key === 'Escape' && onClose()
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [onClose])
  return <div ref={root}>
    <div className="drawer-bg" onClick={onClose} />
    <div className="drawer" role="dialog" aria-modal="true" aria-label="Library sections">
      <div className="dhead"><span>Library</span><button ref={first} className="ib" aria-label="Close" onClick={onClose}>{Icon.close}</button></div>
      <LibNav db={db} seg={seg} onPick={onClose} onGroup={onGroup} />
    </div>
  </div>
}

function Library({ db, seg, onSearch }) {
  const n = libCounts(db)
  const [menu, setMenu] = useState(false)
  const [openG, setOpenG] = useState(() => new Set([n.groups[0]]))
  const [focusG, setFocusG] = useState(null)
  const [q, setQ] = useState('')
  const name = SEGS.find(([id]) => id === seg)[1]
  const close = useCallback(() => setMenu(false), [])
  // The entrance plays once, when the reader switches section, then is switched off so the filter and the
  // groups re-rendering never replay it (before paint, so the list never flashes in settled first)
  const [enter, setEnter] = useState(false)
  useLayoutEffect(() => {
    if (!SEGS.some(([id]) => id === history.state?.from && id !== seg) || revisitLib()) return setEnter(false)
    setEnter(true); const t = setTimeout(() => setEnter(false), 400) // --dur-sheet + 3 × --stagger, rounded up
    return () => clearTimeout(t)
  }, [seg])
  useEffect(() => setMenu(false), [seg]) // Back (or any route change) closes the drawer instead of leaving it over the new section
  // A group picked from the menu opens and scrolls into view, from any section
  const pickGroup = (g) => {
    setMenu(false); setQ('')
    setOpenG(s => new Set(s).add(g)); setFocusG({ g })
    if (seg !== 'themes') { pendingGroup = g; go('themes') }
  }
  useEffect(() => {
    if (seg === 'themes' && pendingGroup) { const g = pendingGroup; pendingGroup = null; setOpenG(s => new Set(s).add(g)); setFocusG({ g }) }
  }, [seg])
  useEffect(() => {
    if (!focusG || seg !== 'themes') return
    const t = setTimeout(() => {
      const el = document.getElementById('g-' + slug(focusG.g))
      el?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
      el?.querySelector('button')?.focus({ preventScroll: true })
    }, 80)
    return () => clearTimeout(t)
  }, [focusG, seg])

  const tile = (href, title, hi, desc, count) => <a key={href} className="tile" href={'#' + href} onClick={morphFrom}>
    <span className="tn">{title}</span>{hi && <span className="th hi">{hi}</span>}
    <span className="td">{desc}</span><span className="tc">{count}{Icon.next}</span>
  </a>
  const themeRow = (t, grp) => <a key={t.id} className="row" href={'#' + 'theme-' + t.id}><span className="t">{t.name}<div className="lbl">{grp ? grp + ' · ' : ''}{t.desc}</div></span><span className="c">{themeCount(t)}</span></a>
  const nq = q.trim().toLowerCase()
  const found = nq ? db.themes.filter(t => (t.name + ' ' + t.desc + ' ' + (t.hi || '')).toLowerCase().includes(nq)) : null

  return <div className="wrap wide">
    <div className="libgrid">
      <aside className="libside" aria-label="Library sections"><LibNav db={db} seg={seg} onGroup={pickGroup} /></aside>
      <div className="libmain">
        <div className="ph lib">
          <div className="libhead">
            <h1>{name}</h1>
            <button className="btn secbtn" aria-haspopup="dialog" aria-expanded={menu} onClick={() => setMenu(true)}>{MENU_IC}<span>Sections</span></button>
          </div>
          <p className="meta lead">{SEC_LEAD[seg]}</p>
        </div>
        <div className={'libbody' + (enter ? ' enter' : '')} key={seg}>
          {seg === 'poets' && <div className="plist">{db.collections.map(c => <PoetRow key={c.id} db={db} c={c} />)}</div>}
          {seg === 'subjects' && <>
            <div className="tiles">{db.subjects.filter(su => su.poems.length).map(su => tile('subject-' + su.id, su.name, su.hi, su.desc, su.poems.length + ' kalaam'))}</div>
            <p className="draft"><b>Draft:</b> Subjects follow how naat-hindi.com, Dawat-e-Islami or musjidulhaq.com label each kalaam. Where no source gives one, it was judged from the text; all are awaiting review.</p>
          </>}
          {seg === 'occasions' && <>
            <div className="tiles occ">{db.themes.filter(t => t.g === 'Occasions').map(t => tile('theme-' + t.id, t.name, t.hi, t.desc, themeCount(t)))}</div>
            <p className="draft"><b>Draft:</b> Occasions are draft themes, made by reading each kalaam and from keyword rules, and still need review by a scholar.</p>
          </>}
          {seg === 'themes' && <>
            <div className="tfilter">
              <label className="sbox boxed">{Icon.search}<span className="vh">Filter themes</span><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Filter themes and occasions" /></label>
            </div>
            {found ? <div className="flist">
              <p className="hint" role="status">{found.length ? `${found.length} ${found.length === 1 ? 'theme' : 'themes'}` : <>No theme or occasion by that name. <a href="#search" data-nokb onClick={(e) => { e.preventDefault(); onSearch(q.trim()) }}>Search the verse for “{q.trim()}”</a></>}</p>
              {found.map(t => themeRow(t, t.g))}
            </div>
              : <div className="acc">{n.groups.map(g => {
                const list = db.themes.filter(t => t.g === g), on = openG.has(g), id = slug(g)
                return <section key={g} id={'g-' + id} className={'grp' + (on ? ' on' : '')}>
                  <h2><button aria-expanded={on} aria-controls={'gp-' + id} onClick={() => setOpenG(s => { const x = new Set(s); on ? x.delete(g) : x.add(g); return x })}>
                    <span className="gt">{g}</span><span className="gc">{list.length} {list.length === 1 ? 'theme' : 'themes'}</span>{CHEV_DOWN}
                  </button></h2>
                  <div className="gp" id={'gp-' + id}><div className="gpi">{list.map(t => themeRow(t))}</div></div>
                </section>
              })}</div>}
            <p className="draft">Theme tags are drafts, made by reading each kalaam and from keyword rules, and still need review by a scholar.</p>
          </>}
        </div>
      </div>
    </div>
    {menu && <LibDrawer db={db} seg={seg} onClose={close} onGroup={pickGroup} />}
  </div>
}

// Poet filter for long lists (ia.md §8.5, N7): only poets present in the list, each with its count.
function PoetChips({ db, poems, value, set }) {
  const cs = db.collections.map(c => [c, poems.filter(p => p.c === c.id).length]).filter(([, n]) => n)
  if (cs.length < 2) return null
  return <div className="chips mt3" role="group" aria-label="Filter by poet">
    <button className={'chip' + (!value ? ' on' : '')} aria-pressed={!value} onClick={() => set('')}>All poets<b>{poems.length}<span className="vh"> kalaam</span></b></button>
    {cs.map(([c, n]) => <button key={c.id} className={'chip' + (value === c.id ? ' on' : '')} aria-pressed={value === c.id} onClick={e => { set(value === c.id ? '' : c.id); e.currentTarget.scrollIntoView({ inline: 'nearest', block: 'nearest' }) }}>{c.short}<b>{n}<span className="vh"> kalaam</span></b></button>)}
  </div>
}

function PoetRow({ db, c }) {
  return <a className="row prow" href={'#' + 'poet-' + c.id}><span className="mono" aria-hidden="true">{c.short.split(/[\s-]+/).filter(w => w.length > 1).slice(0, 2).map(w => w[0]).join('')}</span><span className="t">{c.short}<div className="lbl">{c.name} · {c.poet}</div></span><span className="c">{db.poems.filter(p => p.c === c.id).length} kalaam</span></a>
}

function Poet({ db, id }) {
  const c = db.coll[id]
  if (!c) return <NotFound what="Poet" />
  const poems = db.poems.filter(p => p.c === id)
  const parts = id === 'hb' ? [['Volume 1', poems.filter(p => p.v === 1)], ['Volume 2', poems.filter(p => p.v === 2)]] : [['', poems]]
  return <div className="wrap">
    <div className="ph">
      <h1>{c.short}</h1><div className="meta"><span>{c.name}</span><span>{c.poet}</span><span>{c.years}</span><span>{poems.length} kalaam</span></div>
    </div>
    {parts.map(([name, list]) => <Fragment key={name}>
      {name && <h2 className="sec">{name}</h2>}
      {list.map(p => <div className="frow" key={p.id}><a className="row" href={'#' + 'k-' + p.id}><span className="num">{p.n}</span><span className="t">{p.title}<div className="lbl">{p.sub.map(x => db.subject[x].name).join(' · ')}</div></span><span className="c">{couplets(p.s.length)}</span></a><FavBtn kind="k" id={p.id} /></div>)}
    </Fragment>)}
    <p className="draft">{c.credit}</p>
  </div>
}

function Subject({ db, id }) {
  const su = db.subject[id]
  const [poet, setPoet] = useState('')
  if (!su) return <NotFound what="Subject" />
  return <div className="wrap">
    <div className="ph">
      <h1>{su.name}</h1><div className="meta"><span className="hi">{su.hi}</span><span>{su.desc}</span><span>{poet ? `${su.poems.filter(p => p.c === poet).length} of ${su.poems.length}` : su.poems.length} kalaam</span></div>
      <PoetChips db={db} poems={su.poems} value={poet} set={setPoet} />
    </div>
    {su.poems.filter(p => !poet || p.c === poet).map(p => <div className="frow" key={p.id}><a className="row" href={'#' + 'k-' + p.id}><span className="t">{p.title}<div className="lbl">{[...p.sub.filter(x => x !== su.id).map(x => db.subject[x].name), ...p.ht.map(x => db.theme[x]?.name)].filter(Boolean).join(' · ')}</div></span><span className="c">{poet ? '' : p.short + ' · '}{couplets(p.s.length)}</span></a><FavBtn kind="k" id={p.id} /></div>)}
    <p className="draft">Draft tagging, awaiting review.</p>
  </div>
}

// About (#about, linked from the footer): what the site is, who it covers, how to use it and how far to trust it.
// Every fact comes from data.json or PRODUCT.md; counts are read from the data so they never go stale.
function About({ db }) {
  const rekhta = db.dict.filter(e => e.r).length
  return <div className="wrap about">
    <div className="ph">
      <h1>About Kalam-e-Raza</h1>
      <div className="meta">What this site is, how to use it, and how far to trust it.</div>
    </div>
    <p>Kalam-e-Raza is a reader for the na’at, manqabat, munajat and salaam of Ala Hazrat Imam Ahmad Raza Khan and the poets who follow him, in Roman Urdu. It is for anyone who loves this kalaam but cannot read Urdu script: to find a kalaam, recite it correctly and understand it.</p>
    <p>It is free, with no ads, no account and no password. Reading needs nothing. Your name and a phone number or email, given once, open Collections and Report a problem; they go to the site’s editor and to no one else. Your Fav, collections, text size and theme are kept on this device only.</p>

    <h2 className="sec">Poets and collections</h2>
    <p>{db.poems.length} kalaam by Ala Hazrat and {db.collections.length - 1} poets of his tradition.</p>
    {db.collections.map(c => <PoetRow key={c.id} db={db} c={c} />)}

    <h2 className="sec">How to use it</h2>
    <dl className="howto">
      <dt>Word meanings</dt>
      <dd>Tap a word with a dotted underline and its meaning rises from the foot of the screen, with the verse still in place behind it. Close it, or swipe it down, to read on. “Find in all kalaam” searches for that word everywhere.</dd>
      <dt>Search</dt>
      <dd>Type a line or a word you remember. Spelling doesn’t need to be exact: <i>kabr</i> finds <i>qabr</i>, <i>Madeena</i> finds <i>Madina</i>. English works too: try <i>grave</i>, <i>intercession</i> or <i>moon</i>. You can narrow the results to one poet, or open the <a href="#poets">Library</a> to go by poet, subject, occasion or theme.</dd>
      <dt>Recite</dt>
      <dd>On any kalaam, Recite sets the verse large and lights one couplet at a time. Tap the lit couplet, or Next, to move on; tap any other couplet to light it. The screen is kept awake where the browser allows it. Done brings you back to the same couplet.</dd>
      <dt>Text size</dt>
      <dd>A− and A+ make the verse smaller or larger. The size is remembered on this device for every kalaam.</dd>
      <dt>Fav</dt>
      <dd>On a kalaam, tap a couplet or its number to show its Fav, Copy and Share buttons, or tap Fav at the top to keep the whole kalaam. Everything you keep is in <a href="#fav">Fav</a>, on this device and in this browser only, so it doesn’t follow you to another phone.</dd>
      <dt>Sharing</dt>
      <dd>Each kalaam and each couplet has its own link. Share under a couplet sends the verse with its link, or copies both, and the link opens at that exact couplet.</dd>
    </dl>
    <p><a href="#features">Every feature, in detail</a>, including the light and dark theme.</p>

    <h2 className="sec">How far to trust it</h2>
    <dl className="howto">
      <dt>The text</dt>
      <dd>The text of Hadaiq-e-Bakhshish, with its volume, kalaam and page numbers, comes from one published source: {db.coll.hb?.credit} The other {db.collections.length - 1} collections were gathered from naat-hindi.com and set in this site’s Roman spelling, and each of those kalaam links to its source. Reciters’ medleys and repeated refrains are left out on purpose.</dd>
      <dt>Subjects</dt>
      <dd>Most follow how naat-hindi.com, Dawat-e-Islami or musjidulhaq.com label each kalaam. Where no source names one, the subject was judged from the text.</dd>
      <dt>Themes and occasions</dt>
      <dd>Drafts, made by reading each kalaam and from keyword rules.</dd>
      <dt>Word meanings</dt>
      <dd>{rekhta} of the {db.dict.length} meanings are shortened from <a href="https://www.rekhtadictionary.com/" target="_blank" rel="noopener">Rekhta Dictionary</a>, and each of those links to its full entry. The rest are drafts.</dd>
    </dl>
    <p className="draft">This is a prototype for review. Theme tags, subjects judged from the text and draft meanings are awaiting checking by a scholar, and are labelled as drafts where they appear.</p>
    <p>Full credits for each collection are under “Sources and credits” at the foot of every page.</p>
    <div className="chips mt3"><a className="btn" href={'#search'}>Search</a><a className="btn" href={'#poets'}>Library</a><a className="btn" href={'#'}>Home</a></div>
  </div>
}

// Features (#features, linked from the footer and About): everything the app does, in detail, for a reader
// deciding whether it will serve them. Counts and names come from the data, so the page can't drift from it.
function Features({ db }) {
  const occ = db.themes.filter(t => t.g === 'Occasions').map(t => t.name)
  const subs = db.subjects.filter(s => s.poems.length).map(s => s.name)
  const nThemes = db.themes.filter(t => t.g !== 'Occasions').length
  const rekhta = db.dict.filter(e => e.r).length
  const list = (a) => a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]
  return <div className="wrap about feat">
    <div className="ph">
      <h1>Features</h1>
      <div className="meta">Everything Kalam-e-Raza can do, and where to find it.</div>
    </div>
    <p>{db.poems.length} kalaam by Ala Hazrat and {db.collections.length - 1} poets of his tradition, in Roman Urdu. Free, with no ads and no account, on a phone or a computer.</p>

    <h2 className="sec">Find a kalaam</h2>
    <dl className="howto">
      <dt>Search by what you remember</dt>
      <dd>Type a line, a word or a poet’s name in the <a href="#search">Search</a> tab, or the search box on Home. Spelling doesn’t need to be exact: <i>kabr</i> finds <i>qabr</i>, <i>Madeena</i> finds <i>Madina</i>. English works too: try <i>grave</i>, <i>intercession</i> or <i>moon</i>. Results show matching themes, kalaam and single couplets, and the poet chips narrow them to one poet. Your last 5 searches wait under the empty box, on this device only, and Clear removes them.</dd>
      <dt>For an occasion</dt>
      <dd>The <a href="#occasions">Library</a> opens on {occ.length} occasions: {list(occ)}. Each shows its kalaam, and the single couplets that speak of it, with counts that match the page they open. They are also the chips on Home.</dd>
      <dt>By subject, poet or theme</dt>
      <dd>The Sections menu in the Library (a drawer on phones, a side menu on wide screens) switches between Occasions, <a href="#subjects">Subjects</a> ({list(subs)}), <a href="#poets">Poets</a> (each collection, with its own page) and <a href="#themes">Themes</a>: {nThemes} themes in groups that fold open, with a filter to find one by name.</dd>
      <dt>Pick up where you left off</dt>
      <dd>Home’s Continue reading card reopens the last kalaam at the couplet you were on, and up to four more you opened recently are listed under Recently opened.</dd>
      <dt>Sher of the day</dt>
      <dd>A different couplet on Home each day, with the kalaam it comes from.</dd>
    </dl>

    <h2 className="sec">Read and understand</h2>
    <dl className="howto">
      <dt>Word meanings</dt>
      <dd>A word with a dotted underline has a meaning. Tap it and the meaning rises from the foot of the screen, with the verse still in place behind it; close it or swipe it down to read on. “Find in all kalaam” searches for that word everywhere. {rekhta} of the {db.dict.length} meanings are shortened from Rekhta Dictionary and link to the full entry there; the rest are drafts.</dd>
      <dt>Couplet themes</dt>
      <dd>Where a couplet speaks of a theme beyond its kalaam’s own, a small tag under it names that theme, and opens it with its other couplets.</dd>
      <dt>Text size</dt>
      <dd>On any kalaam, A− and A+ set the verse in one of four sizes. The size is kept on this device for every kalaam.</dd>
      <dt>Light and dark theme</dt>
      <dd>The theme button at the top right of every page offers Auto, which follows your phone’s setting, Light or Dark. Your choice is kept on this device and applies as soon as the site opens.</dd>
    </dl>

    <h2 className="sec">Recite</h2>
    <dl className="howto">
      <dt>One couplet at a time</dt>
      <dd>On any kalaam, Recite fills the screen with the verse at reading-stand size and lights one couplet. Tap the lit couplet, or Next, to move on; tap any other couplet to light it.</dd>
      <dt>Screen kept awake</dt>
      <dd>While you recite, the screen stays on where the browser allows it, so it doesn’t dim mid-kalaam.</dd>
      <dt>Back to your place</dt>
      <dd>Done returns you to the kalaam at the couplet you reached.</dd>
    </dl>

    <h2 className="sec">Keep and share</h2>
    <dl className="howto">
      <dt>Fav</dt>
      <dd>Keep a whole kalaam with Fav at its top, or a single couplet: tap the couplet or its number (with the ⋯) to show its Fav, Copy and Share buttons. Everything you keep is in the <a href="#fav">Fav</a> tab.</dd>
      <dt>Copy a couplet</dt>
      <dd>Copy puts the couplet on your clipboard with the poet and the kalaam’s name, ready to paste into a message.</dd>
      <dt>Links to the exact couplet</dt>
      <dd>Every couplet has its own link. Tap a couplet, or its number with the ⋯, then Share: on a phone this opens your share sheet (WhatsApp and the rest) with the verse, the poet and kalaam’s name, and the link, as one message; elsewhere that same text is copied, ready to paste. Whoever opens it lands on that couplet in its kalaam, and Back still leads into the site. A kalaam’s own link is the address of its page.</dd>
      {REPORT_URL && <><dt>Report a problem</dt>
      <dd>Spotted a wrong word, a missing line or a meaning that doesn’t fit? Tap the flag under a couplet, or Report a problem at the end of a kalaam. Choose the couplet (or the whole kalaam), what’s wrong, and describe it in a few words. The report goes straight to the site’s editor with the kalaam’s name and the couplet’s link, so it can be checked against the source. The first time, it asks for your name and a phone number or email, so the editor can ask you about it.</dd></>}
      <dt>Collections</dt>
      <dd>Your own programme for a gathering: a title, and the kalaam you will recite, in your order. Make as many as you like in the <a href="#collections">Collections</a> tab, add a kalaam with Add to collection at its top, and move kalaam up or down inside a collection. A kalaam opened from a collection ends with Next in collection, so you can recite the programme through without going back to the list. Collections open once you add your name and a phone number or email. They are private: kept on this device, never sent anywhere.</dd>
    </dl>

    <h2 className="sec">Offline and private</h2>
    <dl className="howto">
      <dt>Works offline</dt>
      <dd>After one visit with a connection, every kalaam opens without one. Source and Rekhta links still need a connection.</dd>
      <dt>Kept on your device</dt>
      <dd>There is no account and no password. Your Fav, collections, recent reading, recent searches, text size and theme are stored in this browser on this device only, so they don’t follow you to another phone and are cleared if you clear the browser’s site data. Two things leave your phone, and only if you choose: your details and a problem report. Both go to the site’s editor and to no one else.</dd>
      <dt>Your details</dt>
      <dd>A name and a phone number or email, asked once, open Collections and Report a problem. The editor would like to know who reads the site, and to be able to reach you about a report. You can skip it and still read everything. Change or remove them at any time from <a href="#details">Your details</a> at the foot of every page; removing them asks the editor to delete them too.</dd>
    </dl>
    <p className="draft"><b>Draft:</b> theme and occasion tags, subjects judged from the text and many word meanings are awaiting checking by a scholar. <a href="#about">How far to trust it</a></p>
    <div className="chips mt3"><a className="btn" href={'#search'}>Search</a><a className="btn" href={'#occasions'}>Library</a><a className="btn" href={'#about'}>About</a></div>
  </div>
}

function Paged({ items, render }) {
  const [n, setN] = useState(25)
  useEffect(() => setN(25), [items])
  return <>{items.slice(0, n).map(render)}{items.length > n && <button className="btn more" onClick={() => setN(n + 25)}>Show more ({items.length - n} left)</button>}</>
}

function Theme({ db, id, word, onWord }) {
  const t = db.theme[id]
  const all = useMemo(() => db.shers.filter(x => x.s.t.includes(id)), [db, id])
  const [poet, setPoet] = useState('')
  const [view, setView] = useState('k')
  const items = useMemo(() => all.filter(x => !poet || x.p.c === poet), [all, poet])
  if (!t) return <NotFound what="Theme" />
  const both = t.poems.length > 0 && all.length > 0, show = both ? view : t.poems.length ? 'k' : 'c'
  const poems = t.poems.filter(p => !poet || p.c === poet)
  return <div className="wrap">
    <div className="ph">
      <h1>{t.name}</h1><div className="meta">{t.hi && <span className="hi">{t.hi}</span>}<span>{t.desc}</span>{t.poems.length > 0 && <span>{t.poems.length} kalaam</span>}{items.length > 0 && <span>{items.length} couplets</span>}</div>
    </div>
    <p className="draft">Draft theme: kalaam tagged by reading them and couplets matched by keyword, awaiting review by a scholar.</p>
    {both && <div className="tabs" role="tablist" aria-label="Show">
      {[['k', 'Kalaam', t.poems.length], ['c', 'Couplets', all.length]].map(([v, name, n]) => <button key={v} role="tab" aria-selected={show === v} className={'tab' + (show === v ? ' on' : '')} onClick={() => setView(v)}>{name} · {n}</button>)}
    </div>}
    <PoetChips db={db} poems={show === 'k' ? t.poems : all.map(x => x.p)} value={poet} set={setPoet} />
    {show === 'k' && <>
      {!both && <h2 className="sec">Kalaam</h2>}
      {poems.map(p => <div className="frow" key={p.id}><a className="row" href={'#' + 'k-' + p.id}><span className="t">{p.title}<div className="lbl">{p.sub.map(x => db.subject[x].name).join(' · ')}</div></span><span className="c">{poet ? '' : p.short + ' · '}{couplets(p.s.length)}</span></a><FavBtn kind="k" id={p.id} /></div>)}
    </>}
    {show === 'c' && <>
      {!both && <h2 className="sec">Couplets</h2>}
      <Paged items={items} render={x => <Sher key={x.id} db={db} x={x} n={x.si + 1} word={word} onWord={onWord} showFrom />} />
    </>}
    {t.g === 'Occasions' && <Hint place="occasion" db={db} />}
  </div>
}

// English words in the query are matched against dictionary meanings, so "grave" also searches qabr, lahad, gor, turbat.
function expand(db, q) {
  const eng = q.toLowerCase().match(/[a-z]+/g) || []
  const hits = new Set()
  for (const w of eng) {
    if (w.length < 4) continue
    const re = new RegExp('\\b' + w + '\\b')
    db.dict.forEach(e => { if (e.m.some(m => re.test(m.toLowerCase()))) hits.add(e.w) })
  }
  return [...hits].slice(0, 8)
}

// Words that only name the poet, dropped from the text search once the poet is recognised.
const POET_WORDS = { hb: ['maulana', 'molana'], hr: ['hasan', 'maulana', 'molana'], mr: ['mustafa', 'mufti', 'azam', 'hind', 'maulana', 'molana'], ia: ['ilyas', 'atar', 'kadri', 'amir', 'ahle', 'sunat', 'muhamad', 'maulana', 'molana'], or: ['ovais', 'avais', 'uvais', 'ubaid', 'obaid', 'raza', 'kadri', 'alhaj', 'muhamad'], nn: ['nasir', 'nasirudin', 'udin', 'pir', 'sayed', 'syed', 'shah', 'gilani', 'jilani', 'golra', 'golarvi', 'sharif'], ak: ['akhtar', 'raza', 'khan', 'mufti', 'azhari', 'tajush', 'shariah', 'tajushariah', 'miya', 'miyan', 'maulana', 'molana'] }
function poetIn(q) {
  const w = words(q).map(norm)
  if (w.includes('mustafa') && w.some(x => ['raza', 'khan'].includes(x)) || w.includes('mufti') && w.includes('azam')) return 'mr'
  // these are spelled as norm() leaves them: attar -> atar, qadri -> kadri, ameer -> amir, sunnat -> sunat
  if (w.includes('ilyas') || w.includes('atar') && w.some(x => ['kadri', 'amir', 'maulana', 'molana'].includes(x)) || w.includes('amir') && w.includes('sunat')) return 'ia'
  if (w.some(x => ['ovais', 'avais', 'uvais', 'ubaid', 'obaid'].includes(x))) return 'or' // owais -> ovais
  // "naseer" alone stays a plain word search: it is also an ordinary word (helper)
  if (w.includes('nasirudin') || w.includes('nasir') && w.some(x => ['pir', 'udin', 'sayed', 'syed', 'shah', 'gilani', 'golra', 'golarvi'].includes(x))) return 'nn'
  // "akhtar" alone stays a plain word search: it is also an ordinary word (star)
  if (w.includes('akhtar') && w.some(x => ['raza', 'khan', 'mufti', 'azhari'].includes(x)) || w.includes('tajushariah') || w.includes('tajush') && w.includes('shariah')) return 'ak'
  if (w.includes('hasan') && w.some(x => ['raza', 'khan', 'maulana', 'molana', 'mulana'].includes(x))) return 'hr'
  if (w.some(x => ['ala', 'aala', 'alahazrat'].includes(x)) && w.includes('hazrat') || w.includes('alahazrat')) return 'hb'
  return ''
}
// Recent searches, kept on this device only (ia.md §8.5): saved on Enter or when a result is opened.
const QUERY_KEY = 'kalam-e-raza.searches.v1'
const readQueries = () => { try { const r = JSON.parse(localStorage.getItem(QUERY_KEY)); return Array.isArray(r) ? r.filter(x => typeof x === 'string') : [] } catch { return [] } }
const writeQueries = (list) => { try { localStorage.setItem(QUERY_KEY, JSON.stringify(list)) } catch { } }

// A tap on any search link opens the keyboard at once. iPhone Safari raises the keyboard only for a focus() made
// inside the tap itself, and the Search box doesn't exist yet at that moment. So the tap focuses a hidden stand-in
// field (the keyboard rises), and the Search box takes focus from it when it mounts: iOS keeps the keyboard up
// when focus moves from one text field to another. Already on Search, the tap focuses the box directly.
// Arriving without a tap (Back, a shared link, "Find in all kalaam") focuses only where there is no touch
// keyboard, so on a phone the keyboard never covers results the reader came back to.
let searchTap = -Infinity // no tap yet; 0 would read as "tapped at page load" for the first 1.5s
const finePointer = () => matchMedia('(pointer: fine)').matches
addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href="#search"]')
  if (!a || a.hasAttribute('data-nokb') || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const box = document.querySelector('.res input[name=q]')
  if (box) { box.focus(); return }
  let px = document.getElementById('kbproxy')
  if (!px) {
    px = Object.assign(document.createElement('input'), { id: 'kbproxy', type: 'text', tabIndex: -1, className: 'kbproxy' })
    px.setAttribute('aria-hidden', 'true'); document.body.append(px)
  }
  px.focus({ preventScroll: true }); searchTap = performance.now()
  setTimeout(() => { if (document.activeElement === px) px.blur() }, 1500) // the page never came: let the keyboard go
}, true)

function Search({ db, q, setQ, word, onWord }) {
  const [past, setPast] = useState(readQueries)
  const remember = () => { const t = q.trim(); if (t.length < 2) return; const next = [t, ...past.filter(x => x.toLowerCase() !== t.toLowerCase())].slice(0, 5); setPast(next); writeQueries(next) }
  const [pick, setPick] = useState('')
  const poet = pick || poetIn(q)
  const inp = useRef()
  useEffect(() => { // tapped here (see searchTap above), or a mouse and keyboard, where focus costs nothing
    if (performance.now() - searchTap < 1500 || finePointer()) inp.current?.focus({ preventScroll: true })
    searchTap = -Infinity
  }, [])
  const ex = useMemo(() => (q.trim() ? expand(db, q) : []), [db, q])
  const results = useMemo(() => {
    const toks = words(q).filter(w => norm(w).length > 1)
    const core = toks.length > 1 ? toks.filter(w => !FILLER.has(norm(w)) && !(POET_WORDS[poetIn(q)] || []).includes(norm(w))) : toks
    const text = [...core, ...ex].join(' ').trim()
    let r = text ? db.ms.search(text).map(h => db.shers[h.id]) : []
    if (!text && poet) r = db.shers
    if (poet) r = r.filter(x => x.p.c === poet)
    return r
  }, [db, q, ex, poet])
  const titles = useMemo(() => {
    const t = words(q).map(norm).filter(Boolean)
    return t.length ? db.poems.filter(p => t.every(w => norm(p.title.replace(/[^A-Za-zñ’' ]/g, '')).replace(/\s/g, '').includes(w))).slice(0, 5) : []
  }, [db, q])
  const subs = useMemo(() => matchSubjects(db, q).map(su => poet ? { ...su, poems: su.poems.filter(p => p.c === poet) } : su).filter(su => su.poems.length), [db, q, poet])
  const ql = q.toLowerCase()
  const themeHits = db.themes.filter(t => ql.length > 3 && (t.name + ' ' + t.desc).toLowerCase().includes(ql) && !subs.some(su => su.id === t.id))
  return <div className="wrap res" onClick={e => { if (e.target.closest('a.row, .from a')) remember() }}>
    <div className="ph">
      <h1 className="vh">Search</h1>
      <form className="sbox boxed" role="search" onSubmit={e => { e.preventDefault(); remember(); inp.current.blur() }}>
        {Icon.search}
        <input ref={inp} name="q" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search a line, a word or a poet" aria-label="Search" enterKeyHint="search" />
        {q && <button type="button" className="ib" aria-label="Clear" onClick={() => setQ('')}>{Icon.close}</button>}
      </form>
      <div className="chips mt3">
        <button className={'chip' + (!poet ? ' on' : '')} aria-pressed={!poet} onClick={() => setPick('')}>All poets</button>
        {db.collections.map(({ id, short: name }) => <button key={id} className={'chip' + (poet === id ? ' on' : '')} aria-pressed={poet === id} onClick={() => setPick(poet === id ? '' : id)}>{name}</button>)}
      </div>
      {ex.length > 0 && <div className="expand">Also searching words that mean this: <b>{ex.join(', ')}</b></div>}
    </div>
    {!q && past.length > 0 && <>
      <h2 className="sec">Recent searches <button className="btn link" onClick={() => { setPast([]); writeQueries([]) }}>Clear</button></h2>
      {past.map(x => <button key={x} className="row qrow" onClick={() => setQ(x)}>{Icon.search}<span className="t">{x}</span></button>)}
    </>}
    {!q && !poet && <p className="hint">Spelling doesn’t need to be exact: <i>kabr</i> finds <i>qabr</i>, <i>Madeena</i> finds <i>Madina</i>. English works too: try <i>grave</i>, <i>intercession</i> or <i>moon</i>.</p>}
    {themeHits.length > 0 && <div className="chips wrapc mt3">{themeHits.map(t => <a key={t.id} className="chip" href={'#' + 'theme-' + t.id}>Theme: {t.name}<b>{themeShort(t)}</b></a>)}</div>}
    {subs.map(su => <Fragment key={su.id}>
      <h2 className="sec">{su.kind === 'theme' ? 'Theme' : 'Subject'}: {su.name} <span className="lbl">· {su.poems.length} kalaam</span></h2>
      {su.poems.slice(0, 6).map(p => <a key={p.id} className="row" href={'#' + 'k-' + p.id}><span className="t">{p.title}</span><span className="c">{p.short}</span></a>)}
      {su.poems.length > 6 && <a className="btn more" href={'#' + ((su.kind === 'theme' ? 'theme-' : 'subject-') + su.id)}>See all {su.poems.length} kalaam on {su.name}</a>}
    </Fragment>)}
    {titles.length > 0 && <><h2 className="sec">Kalaam</h2>{titles.map(p => <a key={p.id} className="row" href={'#' + 'k-' + p.id}><span className="t">{p.title}</span><span className="c">{p.short}</span></a>)}</>}
    {(q || poet) && (results.length > 0 || subs.length === 0) && <h2 className="sec">Couplets <span className="lbl">· {results.length}</span></h2>}
    {(q || poet) && results.length === 0 && subs.length === 0 && <p className="empty">No couplets found. Try a different spelling or an English word.</p>}
    <Paged items={results} render={x => <Sher key={x.id} db={db} x={x} n={x.si + 1} word={word} onWord={onWord} showFrom />} />
  </div>
}

function WordSheet({ w, onClose, onFind }) {
  const e = w.entry
  const closeRef = useRef(), rootRef = useRef(), sheetRef = useRef(), drag = useRef(null)
  useModal(rootRef, closeRef)
  useEffect(() => {
    const k = (ev) => ev.key === 'Escape' && onClose()
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [onClose])
  // Swipe the handle or heading down to close, as the grab handle promises. The sheet follows the finger;
  // a pull past 80px or a quick flick closes it, anything less settles back. Close and Esc do the same by key.
  const down = (ev) => {
    if (ev.button > 0 || ev.target.closest('button')) return
    drag.current = { y0: ev.clientY, y: ev.clientY, t: ev.timeStamp, v: 0 }
    try { ev.currentTarget.setPointerCapture(ev.pointerId) } catch { } // keep following the finger off the handle
    sheetRef.current.style.transition = 'none'
  }
  const move = (ev) => {
    const d = drag.current; if (!d) return
    d.v = (ev.clientY - d.y) / Math.max(1, ev.timeStamp - d.t); d.y = ev.clientY; d.t = ev.timeStamp
    sheetRef.current.style.transform = `translateY(${Math.max(0, ev.clientY - d.y0)}px)`
  }
  const up = (ev) => {
    const d = drag.current; drag.current = null; if (!d) return
    const s = sheetRef.current.style
    if (ev.type === 'pointerup' && (ev.clientY - d.y0 > 80 || d.v > 0.6)) { onClose(); return }
    s.transition = ''; s.transform = '' // .sheet's transform transition carries it back from where it is
  }
  return <div ref={rootRef}>
    <div className="sheet-bg" onClick={onClose} />
    <div className="sheet" ref={sheetRef} role="dialog" aria-modal="true" aria-label={'Meaning of ' + e.w}>
      <div className="sdrag" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div className="grab" />
        <div className="shead">
          <div className="shead-t"><h2>{e.w}</h2><div className="o">{e.o}</div></div>
          <button ref={closeRef} className="ib" aria-label="Close" onClick={onClose}>{Icon.close}</button>
        </div>
      </div>
      <ul>{e.m.map((m, i) => <li key={i}>{m}</li>)}</ul>
      <div className="acts"><button className="btn" onClick={() => onFind(e.w)}>Find in all kalaam</button></div>
      {e.r
        ? <p className="draft">Meaning from Rekhta Dictionary, shortened. <a href={'https://www.rekhtadictionary.com/' + e.r} target="_blank" rel="noopener">See the full entry</a></p>
        : <p className="draft">Draft meaning, awaiting review.</p>}
    </div>
  </div>
}

// Report a problem with a kalaam or one couplet. Reports go to the editor's Google Sheet through a Google Apps Script
// web app (scripts/report-sheet.gs; its URL is VITE_REPORT_URL at build time), so the site keeps no server and no
// database. Without that URL the Report buttons don't show. The request is no-cors, so its reply can't be read: once
// it leaves the browser it counts as sent; a network failure keeps what was written, for a retry.
const REPORT_URL = import.meta.env.VITE_REPORT_URL || ''
const ISSUES = ['Spelling or a wrong word', 'Missing or extra lines', 'Word meaning', 'Theme or subject', 'Something else']
const FLAG = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M5 21V4h12l-2.5 4L17 12H5" /></svg>

// Report asks who is reporting first (ia.md §9.4 F3). A reader who hasn't given their details gets the details
// sheet; when they save, the report form opens for the same couplet.
function ReportSheet(props) {
  const { known } = useContext(ReaderCtx)
  return known ? <ReportForm {...props} /> : <DetailsSheet why="report" onDone={() => { }} onClose={props.onClose} />
}
function ReportForm({ poem, n, onClose }) {
  const { reader } = useContext(ReaderCtx)
  const rootRef = useRef(), closeRef = useRef(), descRef = useRef(), doneRef = useRef()
  useModal(rootRef, closeRef)
  const [who, setWho] = useState(false) // Change: the details are edited in this same sheet, and the report's words wait
  const wasWho = useRef(false)
  useEffect(() => {
    if (who) rootRef.current.querySelector('#rw-name')?.focus()
    else if (wasWho.current) rootRef.current.querySelector('.as .btn')?.focus()
    wasWho.current = who
  }, [who])
  const [at, setAt] = useState(n ? String(n) : '')
  const [issue, setIssue] = useState(ISSUES[0])
  const [text, setText] = useState('')
  const [state, setState] = useState('') // '', 'short', 'sending', 'failed' or 'sent'
  useEffect(() => {
    const k = (ev) => ev.key === 'Escape' && onClose()
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [onClose])
  useEffect(() => { if (state === 'sent') doneRef.current?.focus() }, [state])
  const s = at ? poem.s[at - 1] : null
  const send = async (ev) => {
    ev.preventDefault()
    if (state === 'sending') return
    if (ev.currentTarget.website.value) { setState('sent'); return } // the hidden field only a bot fills in
    if (text.trim().length < 5) { setState('short'); descRef.current.focus(); return }
    setState('sending')
    const body = {
      id: poem.id, title: poem.title, poet: poem.poet, couplet: at, verse: s ? s.l.join(' / ') : '',
      link: location.href.split('#')[0] + '#k-' + poem.id + (at ? '-s' + at : ''), issue, description: text.trim(),
      rid: reader.id, name: reader.name, phone: reader.phone, email: reader.email, // who it is from, so the editor can ask about it
    }
    try {
      await post(REPORT_URL, body)
      setState('sent')
    } catch { setState('failed') }
  }
  return <div ref={rootRef}>
    <div className="sheet-bg" onClick={onClose} />
    <div className="sheet report" role="dialog" aria-modal="true" aria-labelledby="rp-h">
      <div className="shead">
        <div className="shead-t"><h2 id="rp-h">Report a problem</h2><div className="o">{poem.title} · {poem.poet}</div></div>
        <button ref={closeRef} className="ib" aria-label="Close" onClick={onClose}>{Icon.close}</button>
      </div>
      {state === 'sent'
        ? <div className="rdone" role="status">
          <p><b>Thank you.</b> Your report was sent to the site’s editor, who checks each one against the source.</p>
          <button ref={doneRef} className="btn recite-btn" onClick={onClose}>Done</button>
        </div>
        : who ? <>
          <p className="lead">Change who this report is from. What you wrote is kept.</p>
          <DetailsForm idp="rw" via="report" primary="Save and go back" secondary="Cancel" onSaved={() => setWho(false)} onSecondary={() => setWho(false)} />
        </>
        : <form onSubmit={send} noValidate>
          <label className="fld"><span>Where</span>
            <select value={at} onChange={e => setAt(e.target.value)}>
              <option value="">The whole kalaam</option>
              {poem.s.map((_, i) => <option key={i} value={i + 1}>Couplet {i + 1}</option>)}
            </select>
          </label>
          {s && <p className="rq">{s.l.map((l, i) => <span className="ln" key={i}>{l}</span>)}</p>}
          <label className="fld"><span>What’s wrong</span>
            <select value={issue} onChange={e => setIssue(e.target.value)}>{ISSUES.map(x => <option key={x}>{x}</option>)}</select>
          </label>
          <label className="fld"><span>Describe it</span>
            <textarea ref={descRef} rows={4} maxLength={1000} value={text} placeholder="For example: the second line should read …"
              aria-invalid={state === 'short' || undefined} aria-describedby={state === 'short' ? 'rp-err' : undefined}
              onChange={e => { setText(e.target.value); if (state === 'short') setState('') }} />
          </label>
          {state === 'short' && <p className="ferr" id="rp-err">Write a few words about what’s wrong.</p>}
          <ReportingAs onChange={() => setWho(true)} />
          <input name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          {state === 'failed' && <p className="ferr" role="alert">Couldn’t send. Check your connection and try again; what you wrote is kept.</p>}
          <div className="acts"><button className="btn recite-btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send report'}</button></div>
          <p className="draft">The report goes to the site’s editor with this kalaam’s name, the couplet, its link, and your name and phone or email.</p>
        </form>}
    </div>
  </div>
}

// ───────── Reader details, the Report gate and Collections: the components (ia.md §9; the rules are in reader.js) ─────────
const LOCK = <svg className="lk" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
const STACK = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M12 4 3 8.5l9 4.5 9-4.5L12 4Z" /><path d="m3 13 9 4.5 9-4.5" /></svg>
const line = (d) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
const PLUS = line('M12 5v14M5 12h14'), CHECK = line('m5 12.5 4.5 4.5L19 7.5'), UP = line('m6 14 6-6 6 6'), DOWN = line('m6 10 6 6 6-6')

// The destinations, for the bottom tab bar and the wide top bar. `coll` adds the fifth, Collections: 'locked' puts a
// small gold lock on its icon and says so to a screen reader; 'open' shows it plain. Left out, the bar has four.
function navLinks(tab, lastSeg, coll) {
  const links = [['home', '', 'Home', NAV_ICON.home], ['library', lastSeg, 'Library', Icon.book], ['search', 'search', 'Search', Icon.search], ['fav', 'fav', 'Fav', <Heart on={tab === 'fav'} />]]
  if (coll) links.push(['collections', 'collections', 'Collections', STACK])
  return links.map(([id, h, name, ic]) => <a key={id} className="nb" href={'#' + h} aria-current={tab === id ? 'page' : undefined}>
    {ic}{id === 'collections' && coll === 'locked' && <span className="lkm">{LOCK}</span>}
    <span>{name}{id === 'collections' && coll === 'locked' && <span className="vh">(locked)</span>}</span></a>)
}

// The reader's details, collections and dismissed hints, kept on this device. With a `seed` (the dev gallery) it
// holds them in memory only and never touches what the real reader has stored.
const ReaderCtx = createContext(null)
function useReaderStore(seed) {
  const keep = !seed
  const [reader, setReader] = useState(() => (seed ? seed.reader : readReader()))
  const [colls, setColls] = useState(() => (seed ? seed.colls : readCollections()))
  const [hints, setHints] = useState(() => (seed ? seed.hints : readHints()))
  const cur = useRef(reader), busy = useRef(null) // the reader as it is right now, and the one being sent
  const put = useCallback((r) => { cur.current = r; if (keep) saveReader(r); setReader(r) }, [keep])
  useEffect(() => {
    if (!keep) return
    const on = () => { const r = readReader(); cur.current = r; setReader(r); setColls(readCollections()); setHints(readHints()) } // another tab changed them
    addEventListener('storage', on)
    return () => removeEventListener('storage', on)
  }, [keep])
  // What the editor is owed (the details, or a request to delete them) goes in the background, and is tried again
  // on the next open or when the connection returns. Saving unlocks at once: a reader with no signal isn't kept out.
  useEffect(() => {
    if (!keep || !REPORT_URL) return
    const run = () => {
      const r = cur.current
      if (!owed(r) || busy.current === r) return
      busy.current = r
      post(REPORT_URL, readerRow(r)).then(() => { if (cur.current === r) put(isKnown(r) ? { ...r, sent: true } : { skipped: true }) }, () => { busy.current = null })
    }
    run(); addEventListener('online', run)
    return () => removeEventListener('online', run)
  }, [keep, reader, put])
  return useMemo(() => {
    const known = isKnown(reader)
    return {
      reader, known, status: statusOf(reader), colls, hints,
      give: (f, via) => { const r = makeReader(f, cur.current, via); put(r); return r },
      skip: () => { if (!cur.current) put({ skipped: true }) }, // only a reader who was never asked becomes Skipped
      // Removing: Report and Collections lock again, the collections stay on the phone, and the hint cards stop.
      // Details that are on their way to the editor count as held, so the request to delete them follows.
      forget: () => { const was = cur.current; put(forgotten(busy.current === was ? { ...was, again: true } : was)); if (keep) saveHints(hintsStop()); setHints(hintsStop()) },
      change: (fn) => { if (known) setColls(l => { const next = fn(l); if (keep) saveCollections(next); return next }) }, // locked collections can be read, not changed
      dismiss: (id) => setHints(h => { const next = hintDismiss(h, id); if (keep) saveHints(next); return next }),
    }
  }, [reader, colls, hints, keep, put])
}

// One short message above the tab bar; with `undo` it stays longer and carries the way back. It waits while the
// pointer or focus is on it. Layers that make the page inert (sheets) say their own news inside themselves.
function useToast() {
  const [t, setT] = useState(null)
  const timer = useRef()
  const arm = useCallback((ms) => { clearTimeout(timer.current); timer.current = setTimeout(() => setT(null), ms) }, [])
  const box = useRef()
  const say = useCallback((text, undo) => {
    setT({ text, undo, n: Date.now() }); arm(undo ? 7000 : 3500)
    // The control that did it may be gone (a deleted collection): then focus would be lost, so Undo takes it
    if (undo) requestAnimationFrame(() => { if (!document.activeElement || document.activeElement === document.body) box.current?.querySelector('button')?.focus() })
  }, [arm])
  useEffect(() => () => clearTimeout(timer.current), [])
  const hold = () => clearTimeout(timer.current), go = () => arm(3000)
  const node = <div className="toasts" role="status" ref={box}>
    {t && <div className="toast" key={t.n} onMouseEnter={hold} onMouseLeave={go} onFocus={hold} onBlur={go}>
      <span>{t.text}</span>
      {t.undo && <button className="btn link" onClick={() => { t.undo(); clearTimeout(timer.current); setT(null) }}>Undo</button>}
    </div>}
  </div>
  return [say, node]
}

// A labelled input. Its error sits under it and is tied to it, so focus on the field reads the reason.
function Field({ id, label, note, error, invalid, describedBy, ...input }) {
  const by = [error && id + '-err', describedBy].filter(Boolean).join(' ')
  return <div className="fld">
    <label htmlFor={id}>{label}{note && <small> {note}</small>}</label>
    <input id={id} {...input} aria-invalid={error || invalid ? true : undefined} aria-describedby={by || undefined} />
    {error && <p className="ferr" id={id + '-err'}>{error}</p>}
  </div>
}

// A title and one button: a new collection, or a rename. `wide` stacks them and fills the button (the shelf).
function TitleForm({ id, label, initial = '', cta, placeholder, wide, onSave, children }) {
  const [v, setV] = useState(initial), [err, setErr] = useState('')
  const inp = useRef()
  const save = (ev) => {
    ev.preventDefault()
    const t = tidy(v, TITLE_MAX)
    if (!t) { setErr('Give it a title first.'); inp.current.focus(); return null }
    setErr(''); if (!initial) setV('')
    return t
  }
  return <form className={'tform' + (wide ? ' wide' : '')} onSubmit={ev => { const t = save(ev); if (t) onSave(t) }} noValidate>
    <label htmlFor={id}>{label}</label>
    <input ref={inp} id={id} value={v} maxLength={TITLE_MAX} placeholder={placeholder} autoComplete="off" enterKeyHint="done"
      aria-invalid={err ? true : undefined} aria-describedby={err ? id + '-err' : undefined} onChange={e => { setV(e.target.value); if (err) setErr('') }} />
    <button className={'btn' + (wide ? ' pri' : '')}>{cta}</button>
    {err && <p className="ferr" id={id + '-err'}>{err}</p>}
    {children && children(save)}
  </form>
}

const WhyAsk = () => <p className="why"><b>Why ask?</b> The editor would like to know who reads the site, and to be able to reach you about a report. Collections is the thank-you.</p>

// The details form: a name, and a phone number or an email. One form for the first-open page, the sheet before a
// report and the sheet that unlocks Collections. What was typed is kept when a check fails, and focus goes to the
// first field that needs fixing.
function DetailsForm({ idp = 'rd', via, primary, secondary, onSaved, onSecondary }) {
  const { reader, give } = useContext(ReaderCtx)
  const [f, setF] = useState({ name: reader?.name || '', phone: reader?.phone || '', email: reader?.email || '' })
  const [err, setErr] = useState({})
  const form = useRef()
  const set = (k) => (e) => { setF(v => ({ ...v, [k]: e.target.value })); setErr(x => ({ ...x, [k]: undefined, contact: k === 'name' ? x.contact : undefined })) }
  const submit = (ev) => {
    ev.preventDefault()
    const e = checkReader(f)
    if (Object.keys(e).length) { setErr(e); form.current.querySelector(`#${idp}-${e.name ? 'name' : e.phone ? 'phone' : e.email ? 'email' : 'phone'}`).focus(); return }
    onSaved(give(f, via))
  }
  return <form ref={form} className="dform" onSubmit={submit} noValidate>
    <Field id={idp + '-name'} label="Your name" value={f.name} onChange={set('name')} error={err.name} autoComplete="name" maxLength={NAME_MAX} enterKeyHint="next" />
    <fieldset className="fset">
      <legend>Phone or email <small>one is enough</small></legend>
      <Field id={idp + '-phone'} label="Phone number" note="(WhatsApp, if you have it)" type="tel" inputMode="tel" autoComplete="tel" maxLength={PHONE_MAX} enterKeyHint="next"
        value={f.phone} onChange={set('phone')} error={err.phone} invalid={!!err.contact} describedBy={err.contact && idp + '-contact'} />
      <Field id={idp + '-email'} label="Email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={EMAIL_MAX} enterKeyHint="done"
        value={f.email} onChange={set('email')} error={err.email} invalid={!!err.contact} describedBy={err.contact && idp + '-contact'} />
      {err.contact && <p className="ferr" id={idp + '-contact'}>{err.contact}</p>}
    </fieldset>
    <p className="note">Sent to the site’s editor when you save, and to no one else. No password. The editor contacts you only about something you reported. Your collections never leave this phone.</p>
    <div className="acts two"><button className="btn pri">{primary}</button>{secondary && <button type="button" className="btn" onClick={onSecondary}>{secondary}</button>}</div>
  </form>
}

// A bottom sheet for a short task: a title, an optional line under it, Close, and the task. Esc, Close and a tap on
// the dimmed page close it; focus stays inside and returns to where it was (useModal).
function Sheet({ title, sub, onClose, children }) {
  const rootRef = useRef(), closeRef = useRef(), hid = useId()
  useModal(rootRef, closeRef)
  useEffect(() => {
    const k = (ev) => ev.key === 'Escape' && onClose()
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [onClose])
  return <div ref={rootRef}>
    <div className="sheet-bg" onClick={onClose} />
    <div className="sheet form" role="dialog" aria-modal="true" aria-labelledby={hid}>
      <div className="shead">
        <div className="shead-t"><h2 id={hid}>{title}</h2>{sub && <div className="o"><bdi>{sub}</bdi></div>}</div>
        <button ref={closeRef} className="ib" aria-label="Close" onClick={onClose}>{Icon.close}</button>
      </div>
      {children}
    </div>
  </div>
}

// The details sheet names why it is asking: before a report, to unlock Collections, or to add this kalaam to one
const DETAILS_FOR = {
  report: ['Who is reporting?', 'The editor may need to ask you about it. Asked once; your report comes next. This also unlocks Collections.', 'Continue to the report'],
  collections: ['Unlock Collections', 'Asked once. Then make as many collections as you like.', 'Unlock'],
  add: ['Unlock Collections', 'Asked once. Then choose where this kalaam goes.', 'Unlock'],
}
function DetailsSheet({ why, onDone, onClose }) {
  const [title, sub, cta] = DETAILS_FOR[why]
  return <Sheet title={title} onClose={onClose}>
    <p className="lead">{sub}</p>
    {why !== 'report' && <WhyAsk />}
    <DetailsForm idp="ds" via={why === 'report' ? 'report' : 'collections'} primary={cta} onSaved={onDone} />
  </Sheet>
}

// A question with two answers. The safe one is the filled button; Close and Esc mean the safe one too.
function Confirm({ title, keep, go, onKeep, onGo, children }) {
  return <Sheet title={title} onClose={onKeep}>
    {children}
    <div className="acts two"><button className="btn pri" onClick={onKeep}>{keep}</button><button className="btn danger" onClick={onGo}>{go}</button></div>
  </Sheet>
}

// The shelf: kalaam listed as one collection on Green Tint, under a gold thread. Locked, it is the reader's own Fav
// kalaam, readable (never blurred), as the first collection they would get; open, the same card takes a title
// (children). With no Fav it shows a labelled example. Long lists stop at five and say how many more.
function Shelf({ poems, example, locked, children }) {
  const hid = useId(), shown = poems.slice(0, 5)
  return <section className="shelf" aria-labelledby={hid}>
    <h2 id={hid}>{example ? 'Milad at the masjid' : 'Your first collection'}</h2>
    <p className="shm">{locked && LOCK}<span>{example ? 'An example' : 'From your Fav'} · {kalaamCount(poems.length)}{locked && <span className="vh">, locked</span>}</span></p>
    <ol className="shl">{shown.map(p => <li key={p.id}>{p.title}</li>)}</ol>
    {poems.length > shown.length && <p className="shmore">and {poems.length - shown.length} more</p>}
    {children}
  </section>
}

// A hint toward Collections: one a page at most, never inside the verse, and gone for good once dismissed
function Tip({ lead, children, to, toLabel, locked, onDismiss }) {
  return <aside className="tip" aria-label="Tip">
    <p><b>{lead}</b>{children}</p>
    <a className="btn link" href={to}>{locked && LOCK}{toLabel}</a>
    <button className="ib tipx" aria-label="Dismiss this tip" onClick={ev => {
      const h = ev.currentTarget.closest('main')?.querySelector('h1') // the card goes: focus moves to the page heading, not nowhere
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) }
      onDismiss()
    }}>{Icon.close}</button>
  </aside>
}

// Add to collection, on a kalaam. It says where things stand: locked, not in any, or in how many.
// `compact` is the icon alone, for a crowded kalaam header on a small phone.
function AddBtn({ poem, compact, onOpen }) {
  const { known, colls } = useContext(ReaderCtx)
  const n = colls.filter(c => c.k.includes(poem.id)).length, inSome = known && n > 0
  const text = inSome ? `In ${n} ${n === 1 ? 'collection' : 'collections'}` : 'Add to collection'
  return <button className={'btn addc' + (inSome ? ' on' : '') + (compact ? ' ic' : '')} aria-haspopup="dialog" title={compact ? text : undefined}
    aria-label={known ? (compact ? text : undefined) : 'Add to collection (locked: needs your details)'} onClick={onOpen}>
    {!known ? LOCK : inSome ? CHECK : PLUS}{!compact && <span>{text}</span>}
  </button>
}

// The sheet behind Add to collection: tick the collections this kalaam belongs to, or name a new one and add it there
function AddSheet({ poem, onClose }) {
  const { colls, change } = useContext(ReaderCtx)
  const [said, setSaid] = useState('')
  const flip = (c) => { change(l => collToggle(l, c.id, poem.id)); setSaid((c.k.includes(poem.id) ? 'Removed from “' : 'Added to “') + c.title + '”') }
  return <Sheet title="Add to collection" sub={poem.title} onClose={onClose}>
    {colls.length > 0
      ? <ul className="clist">{colls.map(c => <li key={c.id}><label className="chk">
        <input type="checkbox" checked={c.k.includes(poem.id)} onChange={() => flip(c)} />
        <span className="ct"><bdi>{c.title}</bdi><small>{kalaamCount(c.k.length)}</small></span>
      </label></li>)}</ul>
      : <p className="lead">You have no collections yet. Name the first one.</p>}
    <TitleForm id="as-title" label={colls.length ? 'New collection' : 'Title'} placeholder="e.g. Milad at the masjid" cta="Create and add"
      onSave={t => { change(l => collNew(l, t, [poem.id])); setSaid('Added to “' + t + '”') }} />
    <p className="said" role="status">{said}</p>
    <div className="acts"><button className="btn pri wide" onClick={onClose}>Done</button></div>
  </Sheet>
}

// A collection in the Collections list: its title, how many kalaam, and the first two
function CollRow({ c, db }) {
  const poems = c.k.map(id => db.byId[id]).filter(Boolean) // a kalaam that left the data is not counted or shown
  return <a className="row crow" href={'#collection-' + c.id}>
    <span className="t"><bdi>{c.title}</bdi><span className="lbl">{kalaamCount(poems.length)}{poems.length > 0 && ' · ' + poems.slice(0, 2).map(p => p.title).join(', ')}</span></span>{Icon.next}
  </a>
}

// A collection's kalaam, numbered in the reader's order. With `edit`, each row gets move up, move down and remove.
// After a move, focus stays with the kalaam that moved; at either end it goes to the control that still works.
// A removed kalaam leaves "Removed … Undo" in its place, and Undo takes focus, so the way back is one key away
// (a toast at the end of the page would be a long Tab from here). It goes when focus leaves it or the list changes.
function OrderList({ c, db, edit }) {
  const { change } = useContext(ReaderCtx)
  const poems = c.k.map(id => db.byId[id]).filter(Boolean)
  const [live, setLive] = useState('')
  const [gone, setGone] = useState(null) // { p, at, before }: the kalaam just removed, where it was, and the order before
  const list = useRef(), undoBtn = useRef()
  useEffect(() => { if (gone) undoBtn.current?.focus() }, [gone])
  const back = gone && !c.k.includes(gone.p.id) ? gone : null
  const undo = () => {
    change(l => l.map(x => (x.id === c.id ? { ...x, k: back.before } : x))); setGone(null); setLive(`${back.p.title} is back`)
    requestAnimationFrame(() => list.current?.querySelector(`[data-k="${back.p.id}"] .rm`)?.focus())
  }
  const move = (p, i, d) => {
    setGone(null); change(l => collMove(l, c.id, p.id, d)); setLive(`${p.title} is now ${i + d + 1} of ${poems.length}`)
    requestAnimationFrame(() => {
      const row = list.current?.querySelector(`[data-k="${p.id}"]`)
      ;(row?.querySelector((d < 0 ? '.up' : '.dn') + ':not(:disabled)') || row?.querySelector('.up:not(:disabled),.dn:not(:disabled)'))?.focus()
    })
  }
  const remove = (p, i) => { setGone({ p, at: i, before: c.k }); change(l => collToggle(l, c.id, p.id)); setLive(`Removed ${p.title}. Undo is next.`) }
  const undoRow = back && <li key="undo" className="orow gone"><span className="gonet">Removed “{back.p.title}”</span><button ref={undoBtn} className="btn link" onClick={undo} onBlur={() => setGone(null)}>Undo</button></li>
  return <>
    <ol className="olist" ref={list}>{poems.length === 0 && undoRow}{poems.map((p, i) => <Fragment key={p.id}>{back && back.at === i && undoRow}<li data-k={p.id} className={'orow' + (edit ? ' edit' : '')}>
      <span className="num">{i + 1}</span>
      <a className="ot" href={'#k-' + p.id}><span className="t">{p.title}</span><span className="lbl">{p.short}{!edit && ' · ' + couplets(p.s.length)}</span></a>
      {edit && <span className="ord">
        <button className="ib up" aria-label={`Move ${p.title} up`} disabled={i === 0} onClick={() => move(p, i, -1)}>{UP}</button>
        <button className="ib dn" aria-label={`Move ${p.title} down`} disabled={i === poems.length - 1} onClick={() => move(p, i, 1)}>{DOWN}</button>
        <button className="ib rm" aria-label={`Remove ${p.title}`} onClick={() => remove(p, i)}>{Icon.close}</button>
      </span>}
    </li>{back && back.at > i && i === poems.length - 1 && undoRow}</Fragment>)}</ol>
    <p className="vh" role="status">{live}</p>
  </>
}

// Who a report is from, with a way to change it without losing the report
const ReportingAs = ({ onChange }) => {
  const { reader } = useContext(ReaderCtx)
  return <p className="as"><span>Reporting as <b><bdi>{reader.name}</bdi></b> · <bdi>{contactOf(reader)}</bdi></span><button type="button" className="btn link" onClick={onChange}>Change</button></p>
}

// ───────── Reader details and Collections: the screens (ia.md §9.6) ─────────
const focusHeading = () => requestAnimationFrame(() => { const h = document.querySelector('main h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } })
// Leaving the details page: back to where the reader came from, or Home when the visit started on it
const leaveDetails = () => { if (ROUTE() === 'details') { if (history.state?.from !== undefined) history.back(); else go('') } }
const UNLOCKED = 'Collections and Report a problem are unlocked'

// The one hint card a place may show (which, and whether, is decided in reader.js hintFor)
function Hint({ place, db }) {
  const { reader, hints, dismiss, skip } = useContext(ReaderCtx)
  const { favs } = useContext(FavCtx)
  const n = favs.k.filter(id => db.byId[id]).length
  const id = hintFor({ reader, favK: n, hints }, place)
  if (!id) return null
  // The invitation under a shared kalaam. Dismissing it is a no: the first-open page won't follow.
  if (id === 'invite') return <Tip lead="New here?" to="#details" toLabel="Add your details" onDismiss={() => { dismiss(id); skip() }}>Keep kalaam for a gathering in your own collections, and tell the editor when a word looks wrong.</Tip>
  const [lead, text] = {
    fav3: [`${n} kalaam kept.`, 'That is a programme. Give it a title and an order in Collections.'],
    occasion: ['Reciting at a gathering?', 'Keep the kalaam you choose together, in your order, as a collection.'],
    home: [`${n} kalaam in your Fav.`, 'Put them in order for your next mehfil.'],
  }[id]
  return <Tip lead={lead} to="#collections" toLabel="See Collections" locked onDismiss={() => dismiss(id)}>{text}</Tip>
}

// Details (#details). For a reader who was never asked this is the first-open page: Save or Skip, and Esc is
// Skip. Later it is where the details are added, changed or removed. Removing says what happens before it does.
function Details() {
  const { status, known, reader, colls, skip, forget, say } = useContext(ReaderCtx)
  const [ask, setAsk] = useState(false)
  const first = status === 'new'
  useEffect(() => {
    if (!first) return
    const k = (ev) => { if (ev.key === 'Escape' && !document.querySelector('.thmenu')) { skip(); leaveDetails() } }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [first, skip])
  const held = known && (reader.sent || reader.again) // the editor has them
  return <div className="wrap dpage">
    <div className="ph">
      <h1>{known ? 'Your details' : first ? 'Welcome. Who is reading?' : 'Add your details'}</h1>
      <div className="meta">{known ? 'Collections and Report a problem are unlocked.' : 'Reading is free and needs nothing. This is asked once, and you can skip it.'}</div>
    </div>
    {!known && <>
      <p className="dlead">Your name and a phone number or email open two more things:</p>
      <dl className="howto doors">
        <dt>Collections</dt><dd>Your own titled lists of kalaam, one for each gathering, as many as you like.</dd>
        <dt>Report a problem</dt><dd>Tell the editor about a wrong word or a missing line.</dd>
      </dl>
      <WhyAsk />
    </>}
    <DetailsForm key={status} idp="dp" via={first ? 'welcome' : 'details'} primary={known ? 'Save changes' : 'Save and continue'} secondary={known ? 'Remove my details' : first ? 'Skip for now' : 'Not now'}
      onSaved={() => { say(known ? 'Details saved' : UNLOCKED); if (first) leaveDetails() }}
      onSecondary={() => { if (known) return setAsk(true); skip(); leaveDetails() }} />
    {first && <p className="dafter">If you skip, nothing is lost: add them later from the Collections tab, or from Your details at the foot of any page.</p>}
    {ask && <Confirm title="Remove your details?" keep="Keep my details" go="Remove" onKeep={() => setAsk(false)}
      onGo={() => { forget(); setAsk(false); say(held ? 'Details removed. The editor is asked to delete them too.' : 'Details removed from this phone'); focusHeading() }}>
      <ul className="clean">
        <li>Report a problem and Collections lock again.</li>
        <li>{colls.length ? <>Your {colls.length === 1 ? 'collection' : colls.length + ' collections'} ({colls.slice(0, 3).map((c, i) => <Fragment key={c.id}>{i > 0 && ', '}<bdi>{c.title}</bdi></Fragment>)}{colls.length > 3 && ` and ${colls.length - 3} more`}) stay on this phone. You can still open them, but not change them.</> : 'Nothing else on this phone changes.'}</li>
        <li>{held ? 'The editor is asked to delete your name, phone and email from their records.' : 'Your details hadn’t reached the editor yet, and now won’t be sent.'}</li>
      </ul>
    </Confirm>}
  </div>
}

// Collections (#collections), the fifth tab. Locked, it shows what a collection is with the reader's own Fav
// kalaam as the first one (the shelf), or the collections they already have, readable. Open, the same shelf
// takes a title; after that it is the list and a title field for the next.
function Collections({ db }) {
  const { known, colls, change, say } = useContext(ReaderCtx)
  const { favs } = useContext(FavCtx)
  const [unlock, setUnlock] = useState(false)
  const favP = favs.k.map(id => db.byId[id]).filter(Boolean)
  const make = (t, ks) => { change(l => collNew(l, t, ks)); say(`Created “${t}”`) }
  const first = (t, ks) => { make(t, ks); requestAnimationFrame(() => document.querySelector('main .crow')?.focus()) } // the shelf goes: focus moves to the new collection
  if (!known) return <div className="wrap">
    <div className="ph"><h1>Collections</h1><div className="meta">{colls.length ? 'Locked. Your collections are still on this phone.' : 'Locked until you add your details.'}</div></div>
    {colls.length > 0 ? <>
      <p className="note lockn">{LOCK}<span>You can still open your collections. Unlock to change them or make new ones.</span></p>
      {colls.map(c => <CollRow key={c.id} c={c} db={db} />)}
    </> : <>
      <p className="dlead">A collection is your own programme for a gathering: the kalaam you will recite, in your order, under a title you choose. Make as many as you like.</p>
      {favP.length > 0
        ? <Shelf poems={favP} locked><p className="shn">These are ready. Unlock to give them a title and put them in order.</p></Shelf>
        : <Shelf poems={(db.theme.milad?.poems || db.poems).slice(0, 3)} example locked><p className="shn">Keep kalaam in Fav and they will be listed here, ready to become your first collection.</p></Shelf>}
    </>}
    <button className="btn pri wide unlockb" onClick={() => setUnlock(true)}>{LOCK}Unlock Collections</button>
    <p className="dafter">It takes your name and a phone number or email. The collections themselves stay private, on this phone.</p>
    <WhyAsk />
    {unlock && <DetailsSheet why="collections" onDone={() => { setUnlock(false); say(UNLOCKED); focusHeading() }} onClose={() => setUnlock(false)} />}
  </div>
  return <div className="wrap">
    <div className="ph"><h1>Collections</h1><div className="meta">Private: kept on this phone only.</div></div>
    {colls.map(c => <CollRow key={c.id} c={c} db={db} />)}
    {!colls.length && favP.length > 0
      ? <Shelf poems={favP}>
        <TitleForm id="nc-title" label="Title" placeholder="e.g. Friday mehfil" wide cta={`Create with these ${kalaamCount(favP.length)}`} onSave={t => first(t, favP.map(p => p.id))}>
          {save => <button type="button" className="btn link" onClick={ev => { const t = save(ev); if (t) first(t) }}>or start an empty one with this title</button>}
        </TitleForm>
      </Shelf>
      : <>
        {!colls.length && <div className="empty favempty cempty">{STACK}<p><b>No collections yet</b></p><p>Give your first one a title: the gathering, the date, or anything you like.</p></div>}
        <TitleForm id="nc-title" label="New collection" placeholder="e.g. Milad at the masjid" cta="Create" onSave={t => make(t)} />
      </>}
    <p className="dafter">To add a kalaam, open it and tap Add to collection, or add from your Fav inside a collection.</p>
    <p className="dlinks"><a className="flink" href="#details">Your details</a></p>
  </div>
}

// One collection (#collection-<id>): its kalaam, numbered in the reader's order. Edit shows move up, move down and
// remove on each row, with Rename and Delete under the list. Under that, the Fav kalaam not yet in it, to add.
// Locked, it can be read and not changed. An id that isn't on this phone gets a page that says so.
function Collection({ db, id }) {
  const { known, colls, change, say } = useContext(ReaderCtx)
  const { favs } = useContext(FavCtx)
  const [edit, setEdit] = useState(false), [sheet, setSheet] = useState('')
  const addRef = useRef()
  const c = colls.find(x => x.id === id)
  if (!c) return <div className="wrap state">
    <h1>This collection isn’t on this phone</h1>
    <p>Collections are private and stay on the phone that made them.</p>
    <a className="btn" href="#collections">Collections</a>
  </div>
  const n = c.k.filter(k => db.byId[k]).length
  const rest = favs.k.filter(k => !c.k.includes(k)).map(k => db.byId[k]).filter(Boolean)
  const add = (p, ev) => {
    const rows = [...addRef.current.querySelectorAll('.addk')], i = rows.indexOf(ev.currentTarget), next = rows[i + 1] || rows[i - 1]
    change(l => collToggle(l, c.id, p.id)); say(`Added “${p.title}”`)
    requestAnimationFrame(() => (next?.isConnected ? next : addRef.current?.querySelector('h2'))?.focus()) // its row goes: focus moves to the next one
  }
  const del = () => {
    const before = colls
    change(l => collRemove(l, c.id)); setSheet('')
    say(`Deleted “${c.title}”`, () => change(() => before))
    if (history.state?.from === 'collections') history.back(); else location.replace('#collections')
  }
  return <div className="wrap">
    <div className="ph">
      <h1><bdi>{c.title}</bdi></h1>
      <div className="meta"><span>Collection</span><span>{kalaamCount(n)}</span><span>Private, on this phone</span></div>
      {known && <div className="phbar"><span className="acts"><button className="btn" onClick={() => setEdit(e => !e)}>{edit ? 'Done' : n > 1 ? 'Edit and reorder' : 'Edit'}</button></span></div>}
    </div>
    {!known && <p className="note lockn">{LOCK}<span>Locked: you can read this collection, but not change it.</span></p>}
    {n === 0 && <p className="empty">{known ? 'Empty so far. Add from your Fav below, or open any kalaam and tap Add to collection.' : 'This collection is empty.'}</p>}
    <OrderList c={c} db={db} edit={edit && known} />
    {edit && known && <div className="cedit">
      <TitleForm id="cr-title" label="Rename" initial={c.title} cta="Save" onSave={t => { change(l => collRename(l, c.id, t)); say('Renamed') }} />
      <button className="btn danger" onClick={() => setSheet('delete')}>Delete this collection</button>
    </div>}
    {known && <section ref={addRef}>
      <h2 className="sec" tabIndex={-1}>Add kalaam</h2>
      {rest.length > 0
        ? rest.map(p => <div className="frow" key={p.id}><a className="row" href={'#k-' + p.id}><span className="t">{p.title}<div className="lbl">In your Fav · {p.short}</div></span></a><button className="btn addk" aria-label={`Add ${p.title}`} onClick={ev => add(p, ev)}>{PLUS}Add</button></div>)
        : <p className="dafter">{favs.k.length ? 'Every kalaam in your Fav is already here.' : 'Kalaam you keep in Fav are offered here.'} To add any other, open it and tap Add to collection.</p>}
      <p className="dlinks"><a className="btn" href={'#' + lastSeg}>Find more in the Library</a></p>
    </section>}
    {!known && <button className="btn pri wide unlockb" onClick={() => setSheet('unlock')}>{LOCK}Unlock Collections</button>}
    {sheet === 'unlock' && <DetailsSheet why="collections" onDone={() => { setSheet(''); say(UNLOCKED); focusHeading() }} onClose={() => setSheet('')} />}
    {sheet === 'delete' && <Confirm title="Delete this collection?" keep="Keep it" go="Delete" onKeep={() => setSheet('')} onGo={del}>
      <p className="lead"><bdi>{c.title}</bdi>, {kalaamCount(n)}. The kalaam themselves stay in the Library, and your Fav is not changed.</p>
    </Confirm>}
  </div>
}

// Dev only (#dev-components): every component above, in every state, on demo and worst-case data (the break-ui
// toggle; .ui-workflow/components.md). The fixture and the reader's state ride in the query string, so a reload
// keeps them. It holds everything in memory and never reads or writes the real reader's storage.
function galleryFixture(db, fx, rd) {
  const ids = (a, b) => db.poems.slice(a, b).map(p => p.id)
  const longest = [...db.poems].sort((a, b) => b.title.length - a.title.length).slice(0, 3).map(p => p.id)
  const C = (title, k, i) => ({ id: 'g' + i, title: tidy(title, TITLE_MAX), k, at: 0 })
  const known = {
    demo: { id: 'r1', name: 'Bilal Ahmed', phone: '+91 98765 43210', email: '', sent: true },
    worst: { id: 'r1', name: 'Ameer-e-Ahle-Sunnat Hazrat Allama Maulana Abu Bilal Muhammad Ilyas Attar Qadri', phone: '', email: 'bartholomew.fitzgerald@northwind-industries-holdings.example.com', sent: true },
    one: { id: 'r1', name: 'Jo', phone: '', email: 'a@b.test', sent: true },
  }
  const colls = {
    demo: [C('Milad at the masjid', ids(0, 3), 1), C('Friday mehfil', ids(3, 8), 2)],
    worst: [C('Jashn-e-Eid-e-Miladunnabi-Sallallahu-Alaihi-Wasallam-Jaame-Masjid-Ghausia', [...longest, 'zz-99'], 1), C('محفلِ میلاد، جامع مسجد غوثیہ، بریلی شریف', ids(0, 2), 2),
      C('🕌 Urs-e-Razvi 2026 · Bareilly Shareef · raat ki mehfil', ids(0, 12), 3), C('A', [], 4), C('Friday mehfil', ids(0, 1), 5), C('Friday mehfil', ids(1, 2), 6), C('<b>Milad</b> &amp; **Urs**', ids(2, 3), 7)],
    empty: [], one: [C('Urs', ids(0, 1), 1)],
    many: [C('Every kalaam', db.poems.map(p => p.id), 1), ...Array.from({ length: 49 }, (_, i) => C('Mehfil ' + (i + 1), ids(0, i % 7), i + 2))],
  }[fx]
  const favs = { demo: ids(0, 3), worst: [...longest, ...ids(0, 9)], empty: [], one: ids(0, 1), many: ids(0, 40) }[fx]
  return { reader: rd === 'known' ? known[fx] || known.demo : rd === 'skipped' ? { skipped: true } : null, colls, hints: { off: [], quietUntil: 0 }, favs }
}
const GX = { fx: [['demo', 'Demo data'], ['worst', 'Worst case'], ['empty', 'Empty'], ['one', 'One'], ['many', '50 collections']], rd: [['known', 'Known'], ['skipped', 'Skipped'], ['new', 'New']] }
const GX_CSS = `.gx{margin:28px 0;padding-top:16px;border-top:1px solid var(--line)}.gx>h2{font:600 13px/1.3 system-ui;letter-spacing:.06em;text-transform:uppercase;color:var(--text-soft);margin:0 0 12px}
.gallery{padding-bottom:120px}.gx .tabbar.demo{position:static;display:grid;border-block:1px solid var(--line);margin-inline:calc(-1*max(4vw,16px));view-transition-name:none;padding-bottom:0}.gx .top.demo{position:static;view-transition-name:none;margin-top:12px}@media(max-width:899px){.gx .top.demo{display:none}}.gx .top.demo .topnav{display:flex;gap:4px}
.gxbar{position:fixed;left:50%;bottom:calc(var(--tabbar-h) + 10px);transform:translateX(-50%);z-index:70;display:grid;gap:4px;padding:4px;border-radius:12px;background:#d9d9d9;font:12px/1 system-ui;max-width:calc(100vw - 16px)}
.gxbar div{display:flex;gap:2px;overflow-x:auto}.gxbar button{flex:none;border:0;background:none;border-radius:8px;padding:6px 8px;color:#222;cursor:pointer}.gxbar button[aria-pressed=true]{background:#fff}`
function DevGallery({ db }) {
  const q0 = new URLSearchParams(location.search)
  const [fx, setFx] = useState(q0.get('fx') || 'demo'), [rd, setRd] = useState(q0.get('rd') || 'known')
  const pick = (k, v, set) => { const q = new URLSearchParams(location.search); q.set(k, v); history.replaceState(history.state, '', '?' + q + location.hash); set(v) }
  const seed = useMemo(() => galleryFixture(db, fx, rd), [db, fx, rd])
  return <div className="wrap gallery"><style>{GX_CSS}</style>
    <div className="ph"><h1>Components</h1><p className="meta">Dev only. Reader details, the Report gate and Collections, on real kalaam. Nothing here is saved.</p></div>
    <GalleryBody key={fx + rd} db={db} seed={seed} />
    <div className="gxbar" role="group" aria-label="Fixture">
      <div>{GX.fx.map(([v, n]) => <button key={v} aria-pressed={fx === v} onClick={() => pick('fx', v, setFx)}>{n}</button>)}</div>
      <div>{GX.rd.map(([v, n]) => <button key={v} aria-pressed={rd === v} onClick={() => pick('rd', v, setRd)}>Reader: {n}</button>)}</div>
    </div>
  </div>
}
function GalleryBody({ db, seed }) {
  const store = useReaderStore(seed), [say, toasts] = useToast()
  const { known, colls, change, forget } = store
  const [sheet, setSheet] = useState(null), [edit, setEdit] = useState(true), [off, setOff] = useState([])
  const favP = seed.favs.map(id => db.byId[id]).filter(Boolean), poem = favP[0] || db.poems[0]
  const example = (db.theme.milad?.poems || db.poems).slice(0, 3), c0 = colls[0]
  const close = () => setSheet(null)
  const tips = [['fav3', `${favP.length} kalaam kept.`, 'That is a programme. Give it a title and an order in Collections.'], ['occasion', 'Reciting at a Milad?', 'Keep the kalaam you choose together, in your order, as a collection.'], ['home', `${favP.length} kalaam in your Fav.`, 'Put them in order for your next mehfil.']]
  return <ReaderCtx.Provider value={store}>
    <section className="gx"><h2>Tab bar, five destinations</h2>
      <nav className="tabbar demo" aria-label="Demo: locked">{navLinks('collections', 'occasions', 'locked')}</nav>
      <nav className="tabbar demo" aria-label="Demo: open">{navLinks('home', 'occasions', 'open')}</nav>
      <div className="top demo"><span className="brand">Kalam-e-Raza<small>Ala Hazrat & other poets · Roman Urdu</small></span><nav className="topnav" aria-label="Demo: wide, locked">{navLinks('library', 'occasions', 'locked')}</nav></div>
    </section>
    <section className="gx"><h2>Details form (the first-open page)</h2>
      <WhyAsk />
      <DetailsForm idp="gp" primary={known ? 'Save changes' : 'Save and continue'} secondary={known ? 'Remove my details' : 'Skip for now'} onSaved={r => say(`Saved: ${r.name}`)} onSecondary={() => (known ? setSheet('forget') : say('Skipped'))} />
    </section>
    <section className="gx"><h2>Add to collection (button, in a kalaam header)</h2>
      <div className="phbar"><span className="acts"><button className="btn recite-btn">Recite</button><SizeCtl size={[1, () => { }]} /><FavBtn kind="k" id={poem.id} label="Fav" /><AddBtn poem={poem} onOpen={() => setSheet(known ? 'add' : 'unlock-add')} /></span></div>
      <p className="acts mt3"><AddBtn poem={poem} compact onOpen={() => setSheet(known ? 'add' : 'unlock-add')} /><AddBtn poem={db.poems[db.poems.length - 1]} onOpen={() => setSheet(known ? 'add' : 'unlock-add')} /></p>
    </section>
    <section className="gx"><h2>Shelf</h2>
      {favP.length > 0 && <Shelf poems={favP} locked={!known}>
        {known ? <TitleForm id="gs-title" label="Title" placeholder="e.g. Friday mehfil" wide cta={`Create with these ${kalaamCount(favP.length)}`} onSave={t => { change(l => collNew(l, t, favP.map(p => p.id))); say(`Created “${t}”`) }}>
          {save => <button type="button" className="btn link" onClick={ev => { const t = save(ev); if (t) { change(l => collNew(l, t)); say(`Created “${t}”`) } }}>or start an empty one with this title</button>}
        </TitleForm> : <p className="shn">These are ready. Unlock to give them a title and put them in order.</p>}
      </Shelf>}
      <Shelf poems={example} example locked><p className="shn">Keep kalaam in Fav and they will be listed here, ready to become your first collection.</p></Shelf>
      {!known && <><button className="btn pri wide" onClick={() => setSheet('unlock')}>{LOCK}Unlock Collections</button><WhyAsk /></>}
    </section>
    <section className="gx"><h2>Hint cards</h2>
      {tips.filter(([id]) => !off.includes(id)).map(([id, lead, text]) => <Tip key={id} lead={lead} to="#collections" toLabel="See Collections" locked={!known} onDismiss={() => setOff(o => [...o, id])}>{text}</Tip>)}
      {off.length === tips.length && <button className="btn" onClick={() => setOff([])}>Show the hint cards again</button>}
    </section>
    <section className="gx"><h2>Collections list, and a new one</h2>
      {colls.length ? colls.map(c => <CollRow key={c.id} c={c} db={db} />)
        : <div className="empty favempty cempty">{STACK}<p><b>No collections yet</b></p><p>Give your first one a title: the gathering, the date, or anything you like.</p></div>}
      <TitleForm id="gn-title" label="New collection" placeholder="e.g. Milad at the masjid" cta="Create" onSave={t => { change(l => collNew(l, t)); say(`Created “${t}”`) }} />
      {!known && <p className="note lockn">{LOCK}<span>Your collections are kept on this phone and you can still open them. Unlock to change them or make new ones.</span></p>}
    </section>
    <section className="gx"><h2>A collection’s kalaam, in order</h2>
      <p className="acts"><button className="btn" aria-pressed={edit} onClick={() => setEdit(e => !e)}>{edit ? 'Done' : 'Edit'}</button>{c0 && <button className="btn danger" onClick={() => setSheet('delete')}>Delete</button>}</p>
      {c0 ? (c0.k.length || known ? <OrderList c={c0} db={db} edit={edit && known} /> : <p className="empty">Empty so far. Add from your Fav, or open any kalaam and tap Add to collection.</p>) : <p className="empty">No collection in this fixture.</p>}
      {c0 && <TitleForm key={c0.title} id="gr-title" label="Rename" initial={c0.title} cta="Save" onSave={t => { change(l => l.map(x => (x.id === c0.id ? { ...x, title: t } : x))); say('Renamed') }} />}
    </section>
    <section className="gx"><h2>Sheets and messages</h2>
      <p className="chips wrapc">
        <button className="btn" onClick={() => setSheet('who')}>Who is reporting?</button><button className="btn" onClick={() => setSheet('unlock')}>Unlock Collections</button>
        <button className="btn" onClick={() => setSheet('add')}>Add to collection</button><button className="btn" onClick={() => setSheet('forget')}>Remove details?</button>
        <button className="btn" onClick={() => setSheet('delete')}>Delete collection?</button><button className="btn" onClick={() => say('Collections and Report are unlocked')}>Toast</button>
        <button className="btn" onClick={() => say(`Removed “${poem.title}”`, () => say('Put back'))}>Toast with Undo</button>
      </p>
      {known && <ReportingAs onChange={() => setSheet('who')} />}
    </section>
    {sheet === 'who' && <DetailsSheet why="report" onDone={() => { close(); say('Details saved') }} onClose={close} />}
    {sheet === 'unlock' && <DetailsSheet why="collections" onDone={() => { close(); say('Collections unlocked') }} onClose={close} />}
    {sheet === 'unlock-add' && <DetailsSheet why="add" onDone={() => setSheet('add')} onClose={close} />}
    {sheet === 'add' && <AddSheet poem={poem} onClose={close} />}
    {sheet === 'forget' && <Confirm title="Remove your details?" keep="Keep my details" go="Remove" onKeep={close} onGo={() => { forget(); close(); say('Details removed. The editor has been asked to delete them.') }}>
      <ul className="clean">
        <li>Report and Collections lock again.</li>
        <li>{colls.length ? <>Your {colls.length === 1 ? 'collection' : colls.length + ' collections'} ({colls.slice(0, 3).map((c, i) => <Fragment key={c.id}>{i > 0 && ', '}<bdi>{c.title}</bdi></Fragment>)}{colls.length > 3 && ` and ${colls.length - 3} more`}) stay on this phone. You can still open them, but not change them.</> : 'Nothing else on this phone changes.'}</li>
        <li>The editor is asked to delete your name, phone and email from their records.</li>
      </ul>
    </Confirm>}
    {sheet === 'delete' && c0 && <Confirm title="Delete this collection?" keep="Keep it" go="Delete" onKeep={close} onGo={() => { const before = colls; change(l => l.filter(x => x.id !== c0.id)); close(); say(`Deleted “${c0.title}”`, () => change(() => before)) }}>
      <p className="lead"><bdi>{c0.title}</bdi>, {kalaamCount(c0.k.length)}. The kalaam themselves stay in the Library and in your Fav.</p>
    </Confirm>}
    {toasts}
  </ReaderCtx.Provider>
}
