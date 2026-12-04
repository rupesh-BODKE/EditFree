// EditFree Privacy-Safe Service Worker (Phase 4 PWA)
// Caches ONLY static shell & UI assets so local editing works offline.
// NEVER intercepts or caches /v1/* API calls or /storage/* user image bytes.

const CACHE_NAME = 'editfree-shell-v1'
const PRECACHE_URLS = ['/', '/favicon.svg', '/manifest.webmanifest']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return

  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  // Privacy invariant: never cache user uploads, cutouts, or API responses
  if (
    url.pathname.startsWith('/v1/') ||
    url.pathname.startsWith('/storage/') ||
    url.pathname === '/health'
  ) {
    return
  }

  // Hashed static assets: cache-first
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached
        return fetch(req).then((res) => {
          if (res.ok) {
            const clone = res.clone()
            void caches.open(CACHE_NAME).then((c) => c.put(req, clone))
          }
          return res
        })
      }),
    )
    return
  }

  // App navigation / HTML: network-first with offline shell fallback
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const clone = res.clone()
            void caches.open(CACHE_NAME).then((c) => c.put('/', clone))
          }
          return res
        })
        .catch(() => caches.match('/') || Response.error()),
    )
  }
})
