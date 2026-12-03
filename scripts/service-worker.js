const CACHE = 'jay-table-__VERSION__';
const RUNTIME = CACHE + '-images';
const BASE = new URL('./', self.location.href);
const CORE = __PRECACHE__.map(path => new URL(path, BASE).href);
const HOME = new URL('today.html', BASE).href;
const firebaseConfig = __FIREBASE__;
if (firebaseConfig) {
  // WebKit expects a visible notification for each push, including when the app is open.
  self.addEventListener('push', event => {
    let data;
    try { data = event.data?.json()?.data; } catch { return; }
    if (data?.kind !== 'jay-balsang' || typeof data.body !== 'string') return;
    event.stopImmediatePropagation();
    const title = typeof data.title === 'string' && data.title ? data.title : '재이의 밥상';
    event.waitUntil(self.registration.showNotification(title, {
      body: data.body,
      icon: new URL('assets/jay-cream-192.png', BASE).href,
      tag: data.tag,
      data: {kind: 'jay-balsang'}
    }));
  });
  self.addEventListener('notificationclick', event => {
    if (event.notification.data?.kind !== 'jay-balsang') return;
    event.stopImmediatePropagation();
    event.notification.close();
    event.waitUntil((async () => {
      const windows = await self.clients.matchAll({type: 'window'});
      const open = windows.find(window => window.url.startsWith(BASE.href));
      return open ? open.focus() : self.clients.openWindow(HOME);
    })());
  });
  importScripts('https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js',
    'https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging-compat.js');
  firebase.initializeApp(firebaseConfig);
  firebase.messaging();
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE.map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('jay-table-') && key !== CACHE && key !== RUNTIME) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== BASE.origin || !url.pathname.startsWith(BASE.pathname)) return;
  const path = url.pathname.slice(BASE.pathname.length);
  if (request.mode === 'navigate' && ['', 'index.html', 'today.html', 'install.html'].includes(path)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(HOME)) || fetch(request)));
  } else if (CORE.includes(url.href)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(request)) || fetch(request)));
  } else if (request.destination === 'image' && path.startsWith('assets/')) {
    const response = (async () => {
      const cache = await caches.open(RUNTIME), saved = await cache.match(request);
      if (saved) return saved;
      const fresh = await fetch(request);
      if (fresh.ok && fresh.type === 'basic') {
        try { await cache.put(request, fresh.clone()); } catch { /* A full image cache must not break the page. */ }
      }
      return fresh;
    })();
    event.respondWith(response);
  }
});
