// BSメモ サービスワーカー(オフラインで動かすための仕組み)
// アプリを更新したときは VERSION の数字を上げてください。
const VERSION = 'bs-memo-v3';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'fonts/ShipporiAntiqueB1.woff2', 'fonts/ZenKakuGothicNew-Medium.woff2', 'fonts/Cinzel-Bold.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-192.png', 'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png', 'icons/favicon-64.png',
  'rig/bg.webp', 'rig/fg.webp', 'rig/gA.webp', 'rig/gB.webp', 'rig/gC.webp', 'rig/gD.webp', 'rig/gE.webp', 'rig/gG.webp', 'rig/gL.webp',
  'rig/steam0.webp', 'rig/steam1.webp', 'rig/steam2.webp'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  // Googleとの通信(ログイン・同期)は素通し。キャッシュしない
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put('index.html', c)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req)));
});
