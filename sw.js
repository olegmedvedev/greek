// Offline support. Network first, so players always get the newest lessons when online;
// the cache is only the fallback for when there is no connection.
const CACHE = 'greek-v3';
// Everything is fetched on install, so a lesson works offline even if it was never opened.
// A new lesson goes into this list.
const FILES = [
  './', 'manifest.webmanifest',
  'shared/style.css', 'shared/art.js', 'shared/lesson.js', 'shared/lessons.js', 'shared/store.js', 'shared/offline.js',
  'shared/icon-192.png', 'shared/icon-512.png',
  '1/', '2/', '3/', '4/', '5/', '6/', '7/', '8/', '9/', '10/', 'mix/',
  '1/data.js', '2/data.js', '3/data.js', '4/data.js', '5/data.js', '6/data.js', '7/data.js', '8/data.js', '9/data.js', '10/data.js',
];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
// a new cache name means the file list changed: drop the old copies
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

async function fresh(e) {
  const res = await fetch(e.request);
  if (res.ok) {
    const copy = res.clone();
    e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
  }
  return res;
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // fetch() rejects only when the network is unreachable: that is exactly when the saved copy is wanted.
  // ignoreSearch: the home page is also opened as "?to=3".
  e.respondWith(fresh(e).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) ?? Response.error()));
});
