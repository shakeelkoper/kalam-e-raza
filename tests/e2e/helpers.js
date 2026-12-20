import { expect } from '@playwright/test'

export const READER_KEY = 'kalam-e-raza.reader.v1', FAV_KEY = 'kalam-e-raza.fav.v1', COLL_KEY = 'kalam-e-raza.collections.v1'
// A reader who has given their details, already sent to the editor (so nothing is posted on open)
export const KNOWN = { id: 'rtest0001', name: 'Bilal Ahmed', phone: '+91 98765 43210', email: '', sent: true, via: 'welcome', again: false }

// The app fetches data.json and builds its index before the first view; wait for the real header, not the splash.
// `reader` is who opens it: 'skipped' (the default: asked once, said no, so the first-open details page is out of
// the way), 'new' (never asked) or a details object such as KNOWN. It is stored once per tab, before the app
// starts, so a reload inside a test keeps whatever the test did.
// `store` seeds other keys the same way, e.g. { [FAV_KEY]: { s: [], k: ['1-1'] } }.
export async function open(page, hash = '', reader = 'skipped', store = {}) {
  const seed = { ...store }
  if (reader !== 'new') seed[READER_KEY] = reader === 'skipped' ? { skipped: true } : reader
  await page.addInitScript((seed) => {
    if (sessionStorage.getItem('kr-test-seeded')) return
    sessionStorage.setItem('kr-test-seeded', '1')
    for (const k in seed) localStorage.setItem(k, JSON.stringify(seed[k]))
  }, seed)
  await page.goto('./' + (hash ? '#' + hash : ''))
  if (reader === 'new' && !hash.startsWith('k-')) await expect(page.getByRole('heading', { name: 'Welcome. Who is reading?' })).toBeVisible()
  else await expect(page.getByRole('link', { name: 'Search' }).first()).toBeVisible()
}

// Everything the app sends to the editor's Sheet in this test: reports and reader rows, in order. The test build
// points at https://reports.test/exec. The real Apps Script host is refused outright, so a build that picked up
// the editor's URL (.env.local) can never write to the real Sheet from a test.
export const SHEET_URL = 'https://reports.test/exec'
export async function catchSheet(page, fail = false) {
  const sent = []
  await page.route('https://script.google.com/**', (route) => route.abort())
  await page.route(SHEET_URL, async (route) => {
    if (fail) return route.abort('internetdisconnected')
    sent.push(JSON.parse(route.request().postData()))
    await route.fulfill({ status: 200, body: 'ok' })
  })
  return sent
}
