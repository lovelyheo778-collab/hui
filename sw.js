// Có mạng: luôn lấy bản mới nhất từ mạng (và cất 1 bản vào máy).
// Mất mạng: mở bản đã cất trong máy → app vẫn chạy, số liệu lưu trên máy, có mạng lại tự đồng bộ.
const C = 'hui-offline-v1';
const CORE = ['app.html', 'hv.html', 'index.html', 'app.js', 'hv.js', 'app.css', 'hv.css', 'fb.js', 'firebase-config.js', 'install.js', 'version.txt', 'manifest-chu.json', 'manifest-hv.json'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => Promise.all(CORE.map(f => c.add(new Request(f, { cache: 'reload' })).catch(() => {}))))); }); // cất sẵn ngay lần đầu mở app
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || /\.(mp4|mov|webm)$/i.test(u.pathname)) return;
  e.respondWith(fetch(r).then(res => { if (res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; })
    .catch(() => caches.open(C).then(c => c.match(r, { ignoreSearch: true }).then(x => x || (r.mode === 'navigate' ? c.match(u.pathname.endsWith('hv.html') ? 'hv.html' : 'app.html', { ignoreSearch: true }) : undefined)))
    .then(x => x || new Response('', { status: 504 }))));
});
