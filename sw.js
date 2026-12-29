// Offline support. Network first, so players always get the newest lessons when online;
// the cache is only the fallback for when there is no connection.
const CACHE = 'greek-v10';
// Everything is fetched on install, so a lesson works offline even if it was never opened.
// A new lesson means raising this number (and the cache name above, so the list is fetched again).
const LESSONS = 55;
const numbers = Array.from({ length: LESSONS }, (_, k) => k + 1);
const FILES = [
  './', 'manifest.webmanifest', 'mix/', 'sound/',
  'shared/style.css', 'shared/art.js', 'shared/lesson.js', 'shared/lessons.js', 'shared/store.js', 'shared/offline.js', 'shared/voice.js',
  'shared/icon-192.png', 'shared/icon-512.png',
  ...numbers.map(n => n + '/'), ...numbers.map(n => `lessons/${n}.js`),
];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
// a new cache name means the file list changed: drop the old copies
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

/**
 * The site is served with a 10-minute cache lifetime, so a plain fetch can hand back a file that was replaced
 * minutes ago. "no-cache" makes the browser check with the server first; unchanged files still cost almost nothing.
 * A page request cannot be re-issued with options, so it is rebuilt from its address; "manual" passes a redirect
 * ("/greek/1" to "/greek/1/") back to the browser, which is the only form it accepts for a page.
 */
const checked = req => req.mode === 'navigate'
  ? new Request(req.url, { cache: 'no-cache', redirect: 'manual', credentials: 'same-origin' })
  : new Request(req, { cache: 'no-cache' });

async function fresh(e) {
  const res = await fetch(checked(e.request));
  // 200 only: a media element may ask for a byte range, and a partial (206) answer cannot be stored
  if (res.status === 200) {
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
