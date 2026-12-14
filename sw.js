/* 소리무늬 서비스 워커: 한 번 열어 본 페이지는 인터넷이 없어도 열린다.
   같은 주소의 파일만 다루고, iTunes·Deezer·LRCLIB·AudD 같은 외부 요청은 건드리지 않는다. */
const V = 'soriminui-v3';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(res => { if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(u.search ? u.origin + u.pathname : r, copy)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html')))
  );
});
