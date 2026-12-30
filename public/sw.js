/* Lightweight app-shell cache. Supabase responses and private user data are never cached. */
const CACHE_NAME = 'hunter-system-shell-v1'
const APP_ROOT = new URL('./', self.registration.scope)
const INDEX_URL = new URL('index.html', APP_ROOT).href

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll([APP_ROOT.href, INDEX_URL]))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('hunter-system-') && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  const rootPath = new URL(APP_ROOT).pathname
  if (url.origin !== self.location.origin || !url.pathname.startsWith(rootPath)) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response.ok) {
            const cache = await caches.open(CACHE_NAME)
            await cache.put(INDEX_URL, response.clone())
          }
          return response
        })
        .catch(async () => (await caches.match(INDEX_URL)) || Response.error()),
    )
    return
  }

  event.respondWith(
    caches.match(request).then(async (cached) => {
      if (cached) return cached
      const response = await fetch(request)
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME)
        await cache.put(request, response.clone())
      }
      return response
    }),
  )
})
