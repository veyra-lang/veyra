// An opt-in offline copy. A working connection always gets the live game.
// The only fallback keys are the static files saved by this game, under its
// own scope. Room links are navigations to the same offline start page.
const scope = self.registration.scope
const book = 'rover-rally:' + scope
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(scope)) return
  const file = req.url.slice(scope.length).split('?')[0]
  if (!/^(?:index\.html|manifest\.webmanifest|rally\.wasm|(?:pack|assets)\/.+)?$/.test(file)) return
  event.respondWith(
    fetch(req).catch(async error => {
      const saved = await caches.match(scope + 'offline.json', { cacheName: book })
      if (saved) {
        const { cache } = await saved.json()
        const copy = await caches.match(scope + (file || 'index.html'), { cacheName: cache })
        if (copy) return copy
      }
      throw error
    }),
  )
})
