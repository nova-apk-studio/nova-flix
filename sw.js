// copie locale de l'application : reseau d'abord (pour les mises a jour), copie si hors connexion
const CACHE = 'novaflix-202612261455';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith('novaflix-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (new URL(r.url).pathname.endsWith('/sync')) return;
  if (r.mode === 'navigate' && /[?&](title|text|url)=/.test(new URL(r.url).search)) {
    e.respondWith(caches.match('./').then(m => m || caches.match('index.html')).then(m => m || fetch('./')));
    return;
  }
  e.respondWith(fetch(r, {cache: 'no-cache', signal: AbortSignal.timeout(4000)}).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
    return res;
  }).catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || caches.match('index.html'))));
});