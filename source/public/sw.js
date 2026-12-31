// Only the offline page and its icon belong in persistent storage.
// Never intercept form data or serve cached JavaScript from an earlier release.
const cacheName = 'strengthverify-static-3'
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll(['/offline.html', '/sv-192.png'])
    await self.skipWaiting()
  })())
})
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(k => k.startsWith('strengthverify-static-') && k !== cacheName)
      .map(k => caches.delete(k)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  const page = request.mode === 'navigate' && url.pathname === '/'
  const icon = request.destination === 'image' && url.pathname === '/sv-192.png'
  if (!page && !icon) return
  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(cacheName)
    return await cache.match(page ? '/offline.html' : '/sv-192.png') || Response.error()
  }))
})
