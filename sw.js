// Neon Survivors: офлайн-режим и обновления.
// Онлайн игра всегда берётся с сайта, так что новая версия приходит сама.
// Без интернета открывается последняя сохранённая копия.
// Меняй VERSION при каждом обновлении, чтобы старый кэш гарантированно очистился.
const VERSION = 'v3.4.0';
const CACHE = 'neon-survivors-' + VERSION;
const FILES = ['./', 'index.html', 'manifest.webmanifest'];
const ICONS = ['iskra-192.png', 'iskra-512.png', 'iskra-maskable.png', 'iskra-apple.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES).then(() => Promise.allSettled(ICONS.map(f => c.add(f))))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('neon-survivors-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;   // шрифты Google грузятся напрямую
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html')))
  );
});
