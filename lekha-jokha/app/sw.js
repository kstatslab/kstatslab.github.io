// लेखा-जोखा Pro 3.2 (laptop / Windows app): keeps the app's own files so it opens without internet.
// Only this folder's files are kept; the hisaab itself stays in the browser's storage, and the relay is never cached.
const CACHE = 'lj-app-3.2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',   "fonts/eczar-devanagari-500-normal.woff2",  "fonts/eczar-devanagari-600-normal.woff2",  "fonts/eczar-devanagari-700-normal.woff2",  "fonts/eczar-latin-500-normal.woff2",  "fonts/eczar-latin-600-normal.woff2",  "fonts/eczar-latin-700-normal.woff2",  "fonts/mukta-devanagari-400-normal.woff2",  "fonts/mukta-devanagari-500-normal.woff2",  "fonts/mukta-devanagari-600-normal.woff2",  "fonts/mukta-devanagari-700-normal.woff2",  "fonts/mukta-latin-400-normal.woff2",  "fonts/mukta-latin-500-normal.woff2",  "fonts/mukta-latin-600-normal.woff2",  "fonts/mukta-latin-700-normal.woff2",];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('lj-app-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  if (r.mode === 'navigate' || u.pathname.endsWith('/index.html') || u.pathname.endsWith('/')) {
    // the page: the newest when online, the kept copy when not
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put('index.html', c)); } return res; }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r)));
});
