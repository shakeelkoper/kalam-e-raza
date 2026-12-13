import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, Fragment } from 'react'
import MiniSearch from 'minisearch'
import { norm, WORD, words } from './norm.js'

const ROUTE = () => decodeURIComponent(location.hash.replace(/^#/, ''))
const go = (h) => { location.hash = h }
// Theme ids that were renamed, and old subjects that are now themes, so earlier links still open
const ALIAS = { love: 'ishq', intercession: 'shafaat', longing: 'gham-e-madina', 'death-grave': 'maut', 'urs-ala-hazrat': 'ala-hazrat', 'yawm-e-raza': 'ala-hazrat', maa: 'maa-baap' }
const Icon = {
  search: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>,
  tag: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12V4h8l10 10-8 8L3 12Z" /><circle cx="7.5" cy="7.5" r="1.5" /></svg>,
  book: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z" /><path d="M4 19a2 2 0 0 1 2-2h13" /></svg>,
  close: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6 6 18" /></svg>,
}

const Heart = ({ on }) => <svg viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.1C1.4 8 3.3 4.5 6.9 4.5c2 0 3.7 1 5.1 2.9 1.4-1.9 3.1-2.9 5.1-2.9 3.6 0 5.5 3.5 4.2 6.9-1.8 4.5-9.3 9.1-9.3 9.1Z" /></svg>

// Favourites live only in this browser's localStorage: s = couplet ids ("1-1-s3"), k = kalaam ids ("1-1"), newest first.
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
    <button className="btn" aria-label="Smaller verse text" disabled={i === 0} onClick={() => setI(i - 1)}><span className="a-sm">A</span>−</button>
    <button className="btn" aria-label="Larger verse text" disabled={i === SIZES.length - 1} onClick={() => setI(i + 1)}><span className="a-lg">A</span>+</button>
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
  const size = useVerseSize()
  const [data, setData] = useState(null)
  const [err, setErr] = useState(null)
  const [route, setRoute] = useState(ROUTE())
  const [word, setWord] = useState(null) // {entry, key}
  const [query, setQuery] = useState('')
  const [online, setOnline] = useState(navigator.onLine)
  const [tries, setTries] = useState(0) // bumped by Try again to fetch the data again

  useEffect(() => {
    const on = () => { setRoute(ROUTE()); setWord(null) }
    const net = () => setOnline(navigator.onLine)
    addEventListener('hashchange', on); addEventListener('online', net); addEventListener('offline', net)
    return () => { removeEventListener('hashchange', on); removeEventListener('online', net); removeEventListener('offline', net) }
  }, [])
  useEffect(() => {
    setErr(null)
    fetch('./data.json').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json() }).then(d => setData(worstCase(d))).catch(e => setErr(String(e)))
  }, [tries])

  const db = useMemo(() => data && buildDb(data), [data])

  useEffect(() => {
    const m = route.match(/^k-(\w+-\d+)-s(\d+)$/)
    if (m) setTimeout(() => document.getElementById('s' + m[2])?.scrollIntoView({ block: 'center' }), 60)
    else if (!route.startsWith('search')) scrollTo(0, 0)
  }, [route, db])

  if (err) return <div className="wrap state" role="alert">
    <h1>The kalaam didn't load</h1>
    <p>{online ? 'The connection may be slow or the site busy. Try again in a moment.' : "You're offline, and this device hasn't saved the kalaam yet. Connect once and they stay available offline."}</p>
    <button className="btn" onClick={() => setTries(t => t + 1)}>Try again</button>
    <p className="lbl">Details: {err}</p>
  </div>
  if (!db) return <p className="wrap state" role="status">Opening the kalaam…</p>

  const openWord = (key, id) => setWord({ entry: db.dict[id], key })
  const search = (q) => { setQuery(q); go('search') }
  let view
  const k = route.match(/^k-(\w+-\d+)(?:-s(\d+))?$/)
  if (k) view = <Poem db={db} poem={db.byId[k[1]]} target={k[2]} word={word} onWord={openWord} size={size} />
  else if (route === 'themes') view = <Themes db={db} />
  else if (route.startsWith('theme-')) view = <Theme db={db} id={ALIAS[route.slice(6)] || route.slice(6)} word={word} onWord={openWord} />
  else if (route.startsWith('poet-')) view = <Poet db={db} id={route.slice(5)} />
  else if (route.startsWith('subject-')) {
    const id = route.slice(8) === 'durood' ? 'salam' : route.slice(8)
    view = db.subject[id] ? <Subject db={db} id={id} /> : <Theme db={db} id={ALIAS[id] || id} word={word} onWord={openWord} />
  }
  else if (route === 'fav') view = <Favs db={db} word={word} onWord={openWord} />
  else if (route === 'search') view = <Search db={db} q={query} setQ={setQuery} word={word} onWord={openWord} />
  else view = <Home db={db} onSearch={search} word={word} onWord={openWord} />

  return <FavCtx.Provider value={favStore}>
    <header className="top">
      <a className="brand" href="#">Kalam-e-Raza<small>Ala Hazrat & other poets · Roman Urdu</small></a>
      <button className="nb" aria-current={route === 'search' ? 'page' : undefined} onClick={() => go('search')}>{Icon.search}<span>Search</span></button>
      <button className="nb" aria-current={route === 'themes' ? 'page' : undefined} onClick={() => go('themes')}>{Icon.book}<span>Browse</span></button>
      <button className="nb heart" aria-current={route === 'fav' ? 'page' : undefined} onClick={() => go('fav')}><Heart on /><span>Fav</span></button>
    </header>
    {!online && <p className="offline" role="status">You're offline. Every kalaam still opens; source and Rekhta links need a connection.</p>}
    <main>{view}</main>
    <footer className="wrap">
      {db.collections.map(c => <p key={c.id}><b>{c.name}</b>: poetry of {c.poet} ({c.years}). {c.credit}</p>)}
      {db.dict.some(e => e.r) && <p><b>Word meanings</b>: many are shortened from <a href="https://www.rekhtadictionary.com/" target="_blank" rel="noopener">Rekhta Dictionary</a> (Rekhta Foundation); each of those links to its full entry there.</p>}
      <p>Prototype for review: subjects, theme tags and word meanings are drafts awaiting scholarly checking.</p>
    </footer>
    {word && <WordSheet w={word} onClose={() => setWord(null)} onFind={(q) => { setWord(null); search(q) }} />}
  </FavCtx.Provider>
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

function SubjectRow({ su }) {
  return <button className="row" onClick={() => go('subject-' + su.id)}><span className="t">{su.name}<div className="lbl hi">{su.hi} · {su.desc}</div></span><span className="c">{su.poems.length}</span></button>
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

function Sher({ db, x, n, word, onWord, showFrom, target }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(x.s.l.join('\n') + '\n— ' + x.p.poet + ', ' + x.p.title); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { }
  }
  return <article className={'sher' + (target ? ' target' : '')} id={'s' + n}>
    <Verse lines={x.s.l} word={word} onWord={onWord} idx={db.idx} />
    {showFrom && <div className="from">from <a href={`#k-${x.p.id}-s${n}`}>{x.p.title}</a> · {db.coll[x.p.c].short}</div>}
    <div className="sfoot">
      {!showFrom && <span className="sno">{n}</span>}
      {showFrom && <span className="sno" />}
      {x.s.t.filter(t => showFrom || !x.p.th.includes(t)).map(t => <button className="tag" key={t} onClick={() => go('theme-' + t)}>{db.theme[t]?.name}</button>)}
      <FavBtn kind="s" id={`${x.p.id}-s${x.si + 1}`} />
      <button className="btn" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
    </div>
  </article>
}

function Home({ db, onSearch, word, onWord }) {
  const [vol, setVol] = useState('hb-1')
  const tabs = [['hb-1', 'Hadaiq Vol 1', p => p.c === 'hb' && p.v === 1], ['hb-2', 'Hadaiq Vol 2', p => p.c === 'hb' && p.v === 2], ...db.collections.filter(c => c.id !== 'hb').map(c => [c.id, c.short, p => p.c === c.id])]
  const [q, setQ] = useState('')
  const now = new Date()
  const day = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(now.getFullYear(), 0, 0)) / 864e5)
  const daily = db.shers[(day * 37) % db.shers.length]
  const list = db.poems.filter(tabs.find(t => t[0] === vol)[2])
  return <>
    <section className="hero"><div className="wrap">
      <h1>The na’at of Ala Hazrat and the poets who followed him, in Roman Urdu</h1>
      <p>Read {db.poems.length} kalaam: Hadaiq-e-Bakhshish by Ala Hazrat, and the naat of his brother Maulana Hasan Raza Khan, his son Mufti-e-Azam Hind Mustafa Raza Khan, his great-grandson Tajush Shariah Akhtar Raza Khan, Maulana Ilyas Attar Qadri, Owais Raza Qadri and Pir Naseeruddin Naseer. Tap an underlined word for its meaning, or browse by subject and theme.</p>
      <form className="sbox" onSubmit={e => { e.preventDefault(); onSearch(q) }}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search: qabr, Madina, intercession…" aria-label="Search the poems" enterKeyHint="search" />
        <button className="ib" aria-label="Search">{Icon.search}</button>
      </form>
    </div></section>
    <div className="wrap">
      <div className="daily">
        <div className="lbl">Sher of the day</div>
        <Sher db={db} x={daily} n={daily.si + 1} word={word} onWord={onWord} showFrom />
      </div>
      <h2 className="sec">By subject</h2>
      <div className="chips">{db.subjects.filter(su => su.poems.length).map(su => <button key={su.id} className="chip" onClick={() => go('subject-' + su.id)}>{su.name}<b>{su.poems.length}</b></button>)}</div>
      <h2 className="sec">For an occasion</h2>
      <div className="chips">{db.themes.filter(t => t.g === 'Occasions').map(t => <button key={t.id} className="chip" onClick={() => go('theme-' + t.id)}>{t.name}<b>{t.n}</b></button>)}</div>
      <h2 className="sec">By poet</h2>
      {db.collections.map(c => <PoetRow key={c.id} db={db} c={c} />)}
      <button className="btn more" onClick={() => go('themes')}>All subjects, occasions and themes</button>
      <h2 className="sec">All kalaam</h2>
      <div className="tabs" role="tablist">{tabs.map(([v, name, f]) => <button key={v} role="tab" aria-selected={vol === v} className={'tab' + (vol === v ? ' on' : '')} onClick={() => setVol(v)}>{name} · {db.poems.filter(f).length}</button>)}</div>
      {list.map(p => <button key={p.id} className="row" onClick={() => go('k-' + p.id)}><span className="num">{p.n}</span><span className="t">{p.title}</span><span className="c">{p.s.length}</span></button>)}
    </div>
  </>
}

// Recite ("Mehfil lamp", DESIGN.md): verse at lectern size, one couplet lit, screen kept awake.
function NotFound({ what }) {
  return <div className="wrap state">
    <h1>{what} not found</h1>
    <p>The link may be old or mistyped.</p>
    <div className="chips"><button className="btn" onClick={() => go('search')}>Search</button><button className="btn" onClick={() => go('themes')}>Browse</button><button className="btn" onClick={() => go('')}>Home</button></div>
  </div>
}

function Recite({ db, poem, start, size, word, onWord, onClose }) {
  const n = poem.s.length
  const [i, setI] = useState(Math.min(start, Math.max(n - 1, 0)))
  const [awake, setAwake] = useState(null) // true: held awake; false: the browser can't
  const doneRef = useRef(), listRef = useRef()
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
    const back = document.activeElement, overflow = document.body.style.overflow
    doneRef.current?.focus(); document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = overflow; back?.focus?.() }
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
  // A tap away from a word: upper half goes back, lower half goes on. Buttons cover the same moves for keyboards.
  const tap = (ev) => { if (!ev.target.closest('button')) step(ev.clientY < innerHeight / 2 ? -1 : 1) }
  return <div className="recite" role="dialog" aria-modal="true" aria-label={'Recite: ' + poem.title}>
    <div className="rbar">
      <button ref={doneRef} className="btn" onClick={() => onClose(i)}>‹ Done</button>
      <SizeCtl size={size} />
      <span className="rcount" aria-live="polite">{n ? `${i + 1} / ${n}` : '0 / 0'}</span>
    </div>
    {awake === false && <p className="rnote">This browser can't keep the screen on. Turn off auto-lock while you recite.</p>}
    {n === 0
      ? <p className="empty">This kalaam has no couplets yet.</p>
      : <div className="rlist" ref={listRef} onClick={tap}>
        {poem.s.map((s, si) => <div key={si} data-i={si} className={'rsher' + (si === i ? ' on' : '')} aria-current={si === i ? 'step' : undefined}>
          <Verse lines={s.l} word={word} onWord={onWord} idx={db.idx} />
        </div>)}
        <p className="rend">{i === n - 1 ? 'End of the kalaam' : ''}</p>
      </div>}
    <div className="rnav">
      <button className="btn" disabled={i <= 0} onClick={() => step(-1)}>‹ Previous</button>
      <button className="btn" disabled={i >= n - 1} onClick={() => step(1)}>Next ›</button>
    </div>
  </div>
}

function Poem({ db, poem, target, word, onWord, size }) {
  const [recite, setRecite] = useState(null) // index of the couplet Recite opened at, or null
  const closeRecite = useCallback((at) => { setRecite(null); setTimeout(() => document.getElementById('s' + (at + 1))?.scrollIntoView({ block: 'center' }), 0) }, [])
  if (!poem) return <NotFound what="Kalaam" />
  const i = db.poems.indexOf(poem), prev = db.poems[i - 1], next = db.poems[i + 1]
  return <div className="wrap">
    <div className="ph">
      <div className="phbar">
        <button className="back" onClick={() => history.length > 1 ? history.back() : go('')}>‹ Back</button>
        <span className="acts"><button className="btn recite-btn" disabled={!poem.s.length} onClick={() => setRecite(target ? +target - 1 : 0)}>Recite</button><SizeCtl size={size} /><FavBtn kind="k" id={poem.id} label="Fav" /></span>
      </div>
      <nav className="trail" aria-label="Where this kalaam sits"><a href={'#poet-' + poem.c}>{poem.poet}</a> › <a href={'#poet-' + poem.c}>{db.coll[poem.c].name}{poem.c === 'hb' ? ', Vol ' + poem.v : ''}</a> › Kalaam {poem.n}</nav>
      <h1>{poem.title}</h1>
      <div className="meta"><span>{poem.s.length} {poem.s.length === 1 ? 'couplet' : 'couplets'}</span>{poem.page && <span>Book page {poem.page}</span>}{poem.url && <a href={poem.url} target="_blank" rel="noopener">Source</a>}</div>
      {(poem.sub || []).length > 0 && <div className="chips mt3">{poem.sub.map(t => <button key={t} className="chip subj" onClick={() => go('subject-' + t)}>{db.subject[t].name}</button>)}</div>}
      {poem.th.length > 0 && <div className="chips">{poem.th.filter(t => db.theme[t]).map(t => <button key={t} className="chip" onClick={() => go('theme-' + t)}>{db.theme[t].name}</button>)}</div>}
    </div>
    {poem.s.length === 0 && <p className="empty">The couplets of this kalaam haven't been added yet.</p>}
    {poem.s.map((s, si) => <Sher key={si} db={db} x={{ s, p: poem, si }} n={si + 1} target={String(si + 1) === target} word={word} onWord={onWord} />)}
    <div className="chips pn">
      {prev ? <button className="btn" onClick={() => go('k-' + prev.id)}>‹ {prev.title.slice(0, 28)}</button> : <span />}
      {next && <button className="btn" onClick={() => go('k-' + next.id)}>{next.title.slice(0, 28)} ›</button>}
    </div>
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
    {shers.length + poems.length === 0
      ? <div className="empty favempty"><Heart /><p><b>Nothing in Fav yet</b></p><p>Tap the heart under any couplet, or at the top of a kalaam, to keep it here.</p><button className="btn" onClick={() => go('')}>Browse the kalaam</button></div>
      : <>
        <div className="tabs" role="tablist">{tabs.map(([id, name]) => <button key={id} role="tab" aria-selected={tab === id} className={'tab' + (tab === id ? ' on' : '')} onClick={() => setTab(id)}>{name} · {count[id]}</button>)}</div>
        {tab === 's' && (shers.length
          ? <Paged items={shers} render={x => <Sher key={x.id} db={db} x={x} n={x.si + 1} word={word} onWord={onWord} showFrom />} />
          : <p className="empty">No couplets saved yet. Tap the heart under a couplet.</p>)}
        {tab === 'k' && (poems.length
          ? poems.map(p => <div className="frow" key={p.id}><button className="row" onClick={() => go('k-' + p.id)}><span className="t">{p.title}</span><span className="c">{p.short} · {p.s.length}</span></button><FavBtn kind="k" id={p.id} /></div>)
          : <p className="empty">No kalaam saved yet. Open a kalaam and tap Fav at the top.</p>)}
      </>}
  </div>
}

function Themes({ db }) {
  return <div className="wrap">
    <div className="ph"><h1>For an occasion</h1></div>
    {db.themes.filter(t => t.g === 'Occasions').map(t => <button key={t.id} className="row" onClick={() => go('theme-' + t.id)}><span className="t">{t.name}<div className="lbl">{t.desc}</div></span><span className="c">{t.n}</span></button>)}
    <div className="ph"><h1>Subjects</h1><div className="meta">What kind of kalaam it is: Hamd, Naat, Manqabat, Munajaat, Salaam or Nasheed.</div></div>
    {db.subjects.filter(su => su.poems.length).map(su => <SubjectRow key={su.id} su={su} />)}
    <p className="draft">Subjects follow how naat-hindi.com and Dawat-e-Islami label each kalaam. Where no source gives one, it was judged from the text; all are awaiting review.</p>
    <div className="ph"><h1>Themes</h1><div className="meta">What a kalaam talks about. A theme lists whole kalaam tagged by hand and, for many themes, the exact couplets that mention it.</div></div>
    {[...new Set(db.themes.map(t => t.g))].filter(g => g !== 'Occasions').map(g => <Fragment key={g}>
      <h2 className="sec">{g}</h2>
      {db.themes.filter(t => t.g === g).map(t => <button key={t.id} className="row" onClick={() => go('theme-' + t.id)}><span className="t">{t.name}<div className="lbl">{t.desc}</div></span><span className="c">{t.n}</span></button>)}
    </Fragment>)}
    <p className="draft">Theme tags are drafts, made by reading each kalaam and from keyword rules, and still need review by a scholar.</p>
    <div className="ph"><h1>Poets</h1></div>
    {db.collections.map(c => <PoetRow key={c.id} db={db} c={c} />)}
  </div>
}

function PoetRow({ db, c }) {
  return <button className="row" onClick={() => go('poet-' + c.id)}><span className="t">{c.name}<div className="lbl">{c.poet}</div></span><span className="c">{db.poems.filter(p => p.c === c.id).length}</span></button>
}

function Poet({ db, id }) {
  const c = db.coll[id]
  if (!c) return <NotFound what="Poet" />
  const poems = db.poems.filter(p => p.c === id)
  const parts = id === 'hb' ? [['Volume 1', poems.filter(p => p.v === 1)], ['Volume 2', poems.filter(p => p.v === 2)]] : [['', poems]]
  return <div className="wrap">
    <div className="ph">
      <button className="back" onClick={() => go('themes')}>‹ Browse</button>
      <h1>{c.name}</h1><div className="meta"><span>{c.poet}</span><span>{c.years}</span><span>{poems.length} kalaam</span></div>
    </div>
    {parts.map(([name, list]) => <Fragment key={name}>
      {name && <h2 className="sec">{name}</h2>}
      {list.map(p => <div className="frow" key={p.id}><button className="row" onClick={() => go('k-' + p.id)}><span className="num">{p.n}</span><span className="t">{p.title}<div className="lbl">{p.sub.map(x => db.subject[x].name).join(' · ')}</div></span><span className="c">{p.s.length}</span></button><FavBtn kind="k" id={p.id} /></div>)}
    </Fragment>)}
    <p className="draft">{c.credit}</p>
  </div>
}

function Subject({ db, id }) {
  const su = db.subject[id]
  if (!su) return <NotFound what="Subject" />
  return <div className="wrap">
    <div className="ph">
      <button className="back" onClick={() => go('themes')}>‹ All subjects</button>
      <h1>{su.name}</h1><div className="meta"><span className="hi">{su.hi}</span><span>{su.desc}</span><span>{su.poems.length} kalaam</span></div>
    </div>
    {su.poems.map(p => <div className="frow" key={p.id}><button className="row" onClick={() => go('k-' + p.id)}><span className="t">{p.title}<div className="lbl">{[...p.sub.filter(x => x !== su.id).map(x => db.subject[x].name), ...p.ht.map(x => db.theme[x]?.name)].filter(Boolean).join(' · ')}</div></span><span className="c">{p.short} · {p.s.length}</span></button><FavBtn kind="k" id={p.id} /></div>)}
    <p className="draft">Draft tagging, awaiting review.</p>
  </div>
}

function Paged({ items, render }) {
  const [n, setN] = useState(25)
  useEffect(() => setN(25), [items])
  return <>{items.slice(0, n).map(render)}{items.length > n && <button className="btn more" onClick={() => setN(n + 25)}>Show more ({items.length - n} left)</button>}</>
}

function Theme({ db, id, word, onWord }) {
  const t = db.theme[id]
  const items = useMemo(() => db.shers.filter(x => x.s.t.includes(id)), [db, id])
  if (!t) return <NotFound what="Theme" />
  return <div className="wrap">
    <div className="ph">
      <button className="back" onClick={() => go('themes')}>‹ All themes</button>
      <h1>{t.name}</h1><div className="meta">{t.hi && <span className="hi">{t.hi}</span>}<span>{t.desc}</span>{t.poems.length > 0 && <span>{t.poems.length} kalaam</span>}{items.length > 0 && <span>{items.length} couplets</span>}</div>
    </div>
    {t.poems.length > 0 && <>
      <h2 className="sec">Kalaam</h2>
      {t.poems.map(p => <div className="frow" key={p.id}><button className="row" onClick={() => go('k-' + p.id)}><span className="t">{p.title}<div className="lbl">{p.sub.map(x => db.subject[x].name).join(' · ')}</div></span><span className="c">{p.short} · {p.s.length}</span></button><FavBtn kind="k" id={p.id} /></div>)}
    </>}
    {items.length > 0 && <>
      <h2 className="sec">Couplets</h2>
      <Paged items={items} render={x => <Sher key={x.id} db={db} x={x} n={x.si + 1} word={word} onWord={onWord} showFrom />} />
    </>}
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
function Search({ db, q, setQ, word, onWord }) {
  const [th, setTh] = useState('')
  const [pick, setPick] = useState('')
  const poet = pick || poetIn(q)
  const inp = useRef()
  useEffect(() => { inp.current?.focus() }, [])
  const ex = useMemo(() => (q.trim() ? expand(db, q) : []), [db, q])
  const results = useMemo(() => {
    const toks = words(q).filter(w => norm(w).length > 1)
    const core = toks.length > 1 ? toks.filter(w => !FILLER.has(norm(w)) && !(POET_WORDS[poetIn(q)] || []).includes(norm(w))) : toks
    const text = [...core, ...ex].join(' ').trim()
    let r = text ? db.ms.search(text).map(h => db.shers[h.id]) : (th ? db.shers : [])
    if (!text && !th && poet) r = db.shers
    if (th) r = r.filter(x => x.s.t.includes(th) || x.p.ht.includes(th))
    if (poet) r = r.filter(x => x.p.c === poet)
    return r
  }, [db, q, ex, th, poet])
  const titles = useMemo(() => {
    const t = words(q).map(norm).filter(Boolean)
    return t.length ? db.poems.filter(p => t.every(w => norm(p.title.replace(/[^A-Za-zñ’' ]/g, '')).replace(/\s/g, '').includes(w))).slice(0, 5) : []
  }, [db, q])
  const subs = useMemo(() => matchSubjects(db, q).map(su => poet ? { ...su, poems: su.poems.filter(p => p.c === poet) } : su).filter(su => su.poems.length), [db, q, poet])
  const ql = q.toLowerCase()
  const themeHits = db.themes.filter(t => ql.length > 3 && (t.name + ' ' + t.desc).toLowerCase().includes(ql) && !subs.some(su => su.id === t.id))
  return <div className="wrap res">
    <div className="ph">
      <form className="sbox boxed" onSubmit={e => { e.preventDefault(); inp.current.blur() }}>
        <input ref={inp} value={q} onChange={e => setQ(e.target.value)} placeholder="Try: eid e milad, qabr, Ghaus e Azam" aria-label="Search" enterKeyHint="search" />
        {q && <button type="button" className="ib" aria-label="Clear" onClick={() => setQ('')}>{Icon.close}</button>}
      </form>
      <div className="chips mt3">
        <button className={'chip' + (!poet ? ' on' : '')} onClick={() => setPick('')}>All poets</button>
        {db.collections.map(({ id, short: name }) => <button key={id} className={'chip' + (poet === id ? ' on' : '')} onClick={() => setPick(poet === id ? '' : id)}>{name}</button>)}
      </div>
      <div className="chips">
        <button className={'chip' + (!th ? ' on' : '')} onClick={() => setTh('')}>All themes</button>
        {db.themes.map(t => <button key={t.id} className={'chip' + (th === t.id ? ' on' : '')} onClick={() => setTh(th === t.id ? '' : t.id)}>{t.name}</button>)}
      </div>
      {ex.length > 0 && <div className="expand">Also searching words that mean this: <b>{ex.join(', ')}</b></div>}
    </div>
    {!q && !th && !poet && <p className="hint">Spelling doesn’t need to be exact: <i>kabr</i> finds <i>qabr</i>, <i>Madeena</i> finds <i>Madina</i>. English works too: try <i>grave</i>, <i>intercession</i> or <i>moon</i>.</p>}
    {themeHits.length > 0 && <div className="chips wrapc mt3">{themeHits.map(t => <button key={t.id} className="chip" onClick={() => go('theme-' + t.id)}>Theme: {t.name}<b>{t.n}</b></button>)}</div>}
    {subs.map(su => <Fragment key={su.id}>
      <h2 className="sec">{su.kind === 'theme' ? 'Theme' : 'Subject'}: {su.name} <span className="lbl">· {su.poems.length} kalaam</span></h2>
      {su.poems.slice(0, 6).map(p => <button key={p.id} className="row" onClick={() => go('k-' + p.id)}><span className="t">{p.title}</span><span className="c">{p.short}</span></button>)}
      {su.poems.length > 6 && <button className="btn more" onClick={() => go((su.kind === 'theme' ? 'theme-' : 'subject-') + su.id)}>See all {su.poems.length} kalaam on {su.name}</button>}
    </Fragment>)}
    {titles.length > 0 && <><h2 className="sec">Kalaam</h2>{titles.map(p => <button key={p.id} className="row" onClick={() => go('k-' + p.id)}><span className="t">{p.title}</span><span className="c">{p.short}</span></button>)}</>}
    {(q || th || poet) && (results.length > 0 || subs.length === 0) && <h2 className="sec">Couplets <span className="lbl">· {results.length}</span></h2>}
    {(q || th || poet) && results.length === 0 && subs.length === 0 && <p className="empty">No couplets found. Try a different spelling or an English word.</p>}
    <Paged items={results} render={x => <Sher key={x.id} db={db} x={x} n={x.si + 1} word={word} onWord={onWord} showFrom />} />
  </div>
}

function WordSheet({ w, onClose, onFind }) {
  const e = w.entry
  const closeRef = useRef()
  useEffect(() => { const back = document.activeElement; closeRef.current?.focus(); return () => back?.focus?.() }, [])
  useEffect(() => {
    const k = (ev) => ev.key === 'Escape' && onClose()
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [onClose])
  return <>
    <div className="sheet-bg" onClick={onClose} />
    <div className="sheet" role="dialog" aria-modal="true" aria-label={'Meaning of ' + e.w}>
      <div className="grab" />
      <div className="shead">
        <div className="shead-t"><h3>{e.w}</h3><div className="o">{e.o}</div></div>
        <button ref={closeRef} className="ib" aria-label="Close" onClick={onClose}>{Icon.close}</button>
      </div>
      <ul>{e.m.map((m, i) => <li key={i}>{m}</li>)}</ul>
      <div className="acts"><button className="btn" onClick={() => onFind(e.w)}>Find in all kalaam</button></div>
      {e.r
        ? <p className="draft">Meaning from Rekhta Dictionary, shortened. <a href={'https://www.rekhtadictionary.com/' + e.r} target="_blank" rel="noopener">See the full entry</a></p>
        : <p className="draft">Draft meaning, awaiting review.</p>}
    </div>
  </>
}
