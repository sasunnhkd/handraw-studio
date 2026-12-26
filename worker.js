const prefix = 'handraw-prompts-' + encodeURIComponent(self.registration.scope) + ':';
const version = prefix + 'v2';
const root = self.registration.scope;
const shell = ['./','index.html','gallery.js','gallery.css','catalog.js','svg-data.js','icon-192.png','icon-512.png','handraw.webmanifest'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(shell.map(path => new Request(new URL(path, root), {cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== version) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(root)) return;
  const path = request.url.slice(root.length).split('#')[0];
  const image = /^assets\/F[A-I]-\d{3}\.webp$/.test(path);
  if (!image && path !== '' && !shell.includes(path)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    const hit = await cache.match(root + path);
    if (hit) return hit;
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone()).catch(() => {});
    return response;
  })());
});
