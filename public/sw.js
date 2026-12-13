// Kalam-e-Raza offline support (research.md H6): after one visit every kalaam opens with no connection.
// Built files under /assets/ have hashed names and never change, so they come from the cache first.
// The page and data.json change on each deploy, so they come from the network first, falling back to the
// saved copy after 4 seconds or when offline. Fonts are cached as they are used.
const CACHE = 'kalam-e-raza-v1'
const TIMEOUT_MS = 4000

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
))

const cacheFirst = async (req) => {
  const hit = await caches.match(req)
  if (hit) return hit
  const res = await fetch(req)
  if (res.ok || res.type === 'opaque') (await caches.open(CACHE)).put(req, res.clone())
  return res
}

const networkFirst = async (req) => {
  const cache = await caches.open(CACHE)
  try {
    const res = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), TIMEOUT_MS))])
    if (res.ok) cache.put(req, res.clone())
    return res
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: true })
    if (hit) return hit
    throw err
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  const own = url.origin === self.location.origin
  if (own && url.pathname.includes('/assets/')) e.respondWith(cacheFirst(req))
  else if (url.hostname === 'fonts.gstatic.com' || url.hostname === 'fonts.googleapis.com') e.respondWith(cacheFirst(req))
  else if (own) e.respondWith(networkFirst(req))
})
