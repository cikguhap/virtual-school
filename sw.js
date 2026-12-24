// Service worker lobi Sekolah Maya. Naikkan VERSI setiap kali fail lobi dikemas kini.
// Rangkaian dahulu untuk fail lobi (kemas kini serta-merta), cache sebagai sandaran luar talian.
// Three.js daripada CDN: cache dahulu (versi tetap 0.170.0). Permintaan lain (Identiti, bilik) tidak disentuh.
const VERSI = 'sekolah-maya-2.12.1';
const FAIL = ['./', 'index.html', 'gaya.css?v=2.8.0', 'manifest.webmanifest', 'config/rooms.json',
  'src/main.js', 'src/auth.js', 'src/identiti.js', 'src/masuk.js', 'src/sesi-awal.js', 'src/bunyi.js', 'src/pasang.js', 'src/ui.js', 'src/dunia.js',
  'src/lobi.js', 'src/gerbang.js', 'src/peta.js', 'src/tekstur.js', 'src/avatar.js', 'src/watak.js',
  'src/kawalan.js', 'src/jam.js', 'src/hologram.js', 'src/muzik.js', 'src/ehap.js', 'src/ehap-ilmu.js', 'src/aksi.js', 'src/rakan.js', 'bilik/sembang-sm.js?v=2.8.0',
  'src/had-sesi.js', 'src/pilih.js', 'hologram/', 'hologram/index.html',
  'ikon/paparan-3d.webp?v=2.12.0', 'ikon/paparan-hologram.webp?v=2.12.0',
  'ikon/ikon-192.png', 'ikon/ikon-512.png', 'ikon/favicon.png'];
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSI).then((c) => c.addAll(FAIL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSI).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.href.startsWith(CDN)) {
    e.respondWith(caches.open(VERSI).then((c) => c.match(req).then((ada) => ada || fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }))));
    // (clone() dipanggil sebelum r dipulangkan, jadi badan respons belum dibaca)
    return;
  }
  if (url.origin !== location.origin || !url.pathname.startsWith(new URL('./', location).pathname)) return;
  e.respondWith(fetch(req).then((r) => {
    if (r.ok && !url.search) { const salin = r.clone(); caches.open(VERSI).then((c) => c.put(req, salin)); }
    return r;
  }).catch(() => caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then((ada) => ada || caches.match('index.html'))));
});
