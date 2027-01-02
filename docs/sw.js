/* Keeps the app working with no internet. Raise V when any file changes. */
const V = 'kanjoos-51';
const FILES = ['./', 'index.html', 'app.css', 'theme.js', 'ai.js', 'core.js', 'brain.js', 'mind.js', 'paper.js', 'card.js', 'app.js', 'manifest.webmanifest', 'fonts/rubik.woff2', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('kanjoos-') && k !== V && k !== 'kanjoos-ocr').map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const ocr = u.pathname.includes('/ocr/');
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((r) => {
    if (ocr && r.ok) { const copy = r.clone(); caches.open('kanjoos-ocr').then((c) => c.put(e.request, copy)); }
    return r;
  })));
});
