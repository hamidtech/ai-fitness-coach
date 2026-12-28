self.addEventListener('install', (e) => e.waitUntil(self.skipWaiting()))
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  if (e.request.mode === 'navigate')
    e.respondWith(
      fetch(e.request).catch(
        () =>
          new Response(
            'FitAtlas is offline. Reconnect and reload. No records were changed.',
            { headers: { 'Content-Type': 'text/plain' } },
          ),
      ),
    )
})
