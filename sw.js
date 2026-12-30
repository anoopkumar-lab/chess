// Offline support. The app shell is saved on install; puzzle files are saved the first time they are used.
// Raise VERSION with every release so that phones pick up the new files.
const VERSION = '1.5.2', SHELL = 'tabiya-shell-' + VERSION, DATA = 'tabiya-puzzles-1';
const FILES = ['./', 'index.html', 'manifest.json', 'privacy.html', 'icon-192.png', 'icon-512.png', 'css/app.css', 'css/display.woff2', 'css/text.woff2', 'js/engine.wasm', 'data/puzzles/index.json', 'data/path.json',
  ...['badges', 'board', 'bots', 'brain', 'chess', 'cloud', 'cloud-config', 'merge', 'net', 'friends', 'echo', 'engine', 'faces', 'paint', 'path', 'path-plan', 'report', 'game', 'glicko', 'learn', 'main', 'name', 'online', 'openings', 'peerjs.min', 'pieces', 'puzzles', 'review', 'screens', 'sound', 'store', 'ui', 'worker', 'lessons/basics', 'lessons/middle', 'lessons/advanced', 'lessons/index'].map((f) => `js/${f}.js`)];
self.addEventListener('install', (e) => e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('tabiya-') && k !== SHELL && k !== DATA).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const data = u.pathname.includes('/data/puzzles/') && !u.pathname.endsWith('index.json');
  e.respondWith((async () => {
    const c = await caches.open(data ? DATA : SHELL), hit = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && !/privacy/.test(u.pathname) ? await c.match('index.html') : null);
    if (hit) return hit; const r = await fetch(e.request); if (data && r.ok) c.put(e.request, r.clone()); return r;
  })());
});
