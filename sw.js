/* Bevilget service worker: gjør siden tilgjengelig offline når Bevilget er installert som app.
   Registreres bare i installert app (se index.html). Lagrer bare sidens egne, offentlige filer, aldri noe brukeren skriver inn.
   Øk VERSION når du publiserer en ny versjon, så hentes alt på nytt. */
const VERSION = 'bevilget-v11c';
const PRECACHE = ['./', './index.html', './metode.html', './om.html', './personvern.html', './informasjonskapsler.html', './ansvar.html', './analysemetode.html', './data/kapitler.json',
  './manifest.webmanifest', './fonts/PublicSans.woff2', './fonts/SourceSerif4.woff2', './fonts/SchibstedGrotesk.woff2',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // ingen tredjepartsfiler
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })
      .catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(res => { if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
