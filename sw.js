// Service worker lobi Sekolah Maya. Naikkan VERSI setiap kali fail lobi dikemas kini.
// Rangkaian dahulu untuk fail lobi (kemas kini serta-merta), cache sebagai sandaran luar talian.
// Three.js daripada CDN: cache dahulu (versi tetap 0.170.0). Permintaan lain (Identiti, bilik) tidak disentuh.
const VERSI = 'sekolah-maya-3.19.0';
// Fail asas sahaja; model, tekstur dan gambar gaya (baharu/aset, baharu/gambar) disimpan selepas digunakan.
const FAIL = ['./', 'index.html', 'gaya.css?v=2.8.0', 'baharu/gaya.css?v=3.13.0', 'manifest.webmanifest', 'config/rooms.json',
  ...['alat', 'avatar', 'ehap', 'ehap-jawab', 'gaya', 'main', 'perabot', 'rakan', 'suasana', 'tari', 'watak', 'semporna', 'atrium', 'malam', 'orbit', 'terumbu', 'pusat', 'alam', 'alam-hutan', 'alam-laut', 'alam-kosmik', 'alam-bandar', 'alam-selat', 'lagu', 'payung', 'kasut', 'flora', 'pasu', 'fauna', 'isyarat', 'kesan', 'stesen', 'karang', 'jasad', 'pelajar', 'tapak', 'avatar-blender', 'semporna-blender', 'atrium-blender', 'malam-blender', 'orbit-blender', 'terumbu-blender', 'model-blender'].map((n) => `baharu/src/${n}.js`),
  ...['auth', 'identiti', 'masuk', 'sesi-awal', 'had-sesi', 'pilih', 'bunyi', 'muzik', 'pasang', 'ui', 'kawalan', 'ehap-ilmu'].map((n) => `src/${n}.js`),
  'bilik/sembang-sm.js?v=2.8.1', 'hologram/', 'hologram/index.html', 'hologram/laporan.js?v=2.12.0',
  'ikon/paparan-3d.webp?v=3.0.0', 'ikon/paparan-hologram.webp?v=3.0.0',
  'ikon/ikon-192.png', 'ikon/ikon-512.png', 'ikon/favicon.png'];
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSI).then((c) => c.addAll(FAIL.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('sekolah-maya-') && k !== VERSI).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  // MP3 diurus pelayar sendiri (permintaan separa / Range tidak boleh disimpan dalam cache ini)
  if (req.method !== 'GET' || req.url.endsWith('.mp3')) return;
  const url = new URL(req.url);
  if (url.href.startsWith(CDN)) {
    e.respondWith(caches.open(VERSI).then((c) => c.match(req).then((ada) => ada || fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }))));
    // (clone() dipanggil sebelum r dipulangkan, jadi badan respons belum dibaca)
    return;
  }
  if (url.origin !== location.origin || !url.pathname.startsWith(new URL('./', location).pathname)) return;
  e.respondWith(fetch(req).then((r) => {
    if (r.ok && !url.search) { const salin = r.clone(); caches.open(VERSI).then((c) => c.put(req, salin)).catch(() => { /* storan penuh */ }); }
    return r;
  }).catch(() => caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then((ada) => ada || caches.match(req, { ignoreSearch: true })).then((ada) => ada || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
