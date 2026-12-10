/* Log masuk sekali Sekolah Maya, untuk halaman bilik (PBS, e-RPH, Disiplin).
 * Dimuat SELEPAS tetapan.js dan SEBELUM aplikasi bilik:
 *   <script src="identiti-bilik.js" data-bilik="erph" data-storan="session" data-kunci="erph_token"></script>
 * Aplikasi bilik tidak diubah: panggilan ke pelayan bilik (window.API_URL) diterjemah di sini.
 *   logMasuk(id, kata)        -> Identiti.logMasuk, kemudian pelayan bilik logMasukIdentiti(token Identiti)
 *   tukarKataLaluan(_, l, b)  -> Identiti.tukarKataLaluan, kemudian logMasukIdentiti
 *   semakSesi(token)          -> seperti biasa; jika tamat dan ada token Identiti, masuk semula secara automatik
 *   logKeluar(token)          -> keluar dari bilik ini DAN dari Identiti (semua bilik)
 * Jika token Identiti sudah ada (log masuk di bilik lain), borang log masuk dilangkau.
 * Sejak lobi 2.0: log masuk berlaku di lobi (pengawal.js); log keluar di sini kembali ke lobi.
 */
(function () {
  'use strict';
  var skrip = document.currentScript;
  var BILIK = skrip.getAttribute('data-bilik');
  var storan = skrip.getAttribute('data-storan') === 'local' ? window.localStorage : window.sessionStorage;
  var KUNCI = skrip.getAttribute('data-kunci');
  var AUTO = 'IDENTITI-AUTO', TUKAR = 'IDENTITI-TUKAR';

  // ---------- Identiti (salinan virtual-school/src/identiti.js) ----------
  var URL_IDENTITI = 'https://script.google.com/macros/s/AKfycbxZj5Yu6AUFwk9CS-v4sIz3TBN8oUPAtJk1XmIL9fZbMXw57S91ajO_2d-g4mPgrQ/exec';
  var KUNCI_I = 'sekolah-maya-identiti';
  var fetchAsal = window.fetch.bind(window);
  function tokenI() { try { return localStorage.getItem(KUNCI_I) || ''; } catch (e) { return ''; } }
  function simpanI(t) { try { if (t) localStorage.setItem(KUNCI_I, t); } catch (e) { /* abaikan */ } }
  function buangI() { try { localStorage.removeItem(KUNCI_I); localStorage.removeItem(PROFIL_I); } catch (e) { /* abaikan */ } }
  // 2.5: profil Identiti (tanpa token) dikongsi dengan lobi; sembang-sm.js memaparkan butang Sembang mengikut peranan ini
  var PROFIL_I = 'sekolah-maya-profil';
  function simpanProfil(d) {
    try { if (d && d.id) localStorage.setItem(PROFIL_I, JSON.stringify({ id: d.id, nama: d.nama, peranan: d.peranan, bilik: d.bilik })); } catch (e) { /* abaikan */ }
    var s = window.SekolahMaya && window.SekolahMaya.sembang;
    if (s && s.semak) setTimeout(s.semak, 0);
  }
  function hantar(url, fn, args) {
    return fetchAsal(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, args: args }) })
      .then(function (r) { return r.json(); }, function () { throw new Error('Tidak dapat menghubungi pelayan. Semak sambungan Internet.'); })
      .then(function (d) { if (!d || !d.ok) throw new Error((d && d.ralat) || 'Ralat pelayan.'); return d.data; });
  }
  var I = function (fn, args) { return hantar(URL_IDENTITI, fn, args); };

  // ---------- Token bilik ----------
  function bacaT() { try { var v = storan.getItem(KUNCI); return v && v.charAt(0) === '"' ? JSON.parse(v) : v; } catch (e) { return null; } }
  function tulisT(t) { try { storan.setItem(KUNCI, t); } catch (e) { /* abaikan */ } }
  var sebenar = {}; // pemegang tempat -> token bilik sebenar
  try { sebenar = JSON.parse(sessionStorage.getItem('identiti-ganti-' + BILIK) || '{}'); } catch (e) { sebenar = {}; }
  function ingat(ganti, t) { sebenar[ganti] = t; try { sessionStorage.setItem('identiti-ganti-' + BILIK, JSON.stringify(sebenar)); } catch (e) { /* abaikan */ } }
  function tukarGanti(args) { return args.map(function (a, i) { return i === 0 && sebenar[a] ? sebenar[a] : a; }); }

  // Sudah log masuk di bilik lain: aplikasi akan memanggil semakSesi(AUTO) semasa dimuatkan.
  if (window.API_URL && tokenI() && !bacaT()) tulisT(AUTO);

  function balas(data) { return new Response(JSON.stringify({ ok: true, data: data }), { headers: { 'Content-Type': 'application/json' } }); }
  function gagal(mesej) { return new Response(JSON.stringify({ ok: false, ralat: mesej }), { headers: { 'Content-Type': 'application/json' } }); }

  // Token Identiti -> sesi bilik. Pemegang tempat (jika ada) dipetakan kepada token sebenar.
  function masukBilik(ganti) {
    return hantar(window.API_URL, 'logMasukIdentiti', [tokenI()]).then(function (d) {
      if (ganti && d && d.token) ingat(ganti, d.token);
      return d;
    });
  }
  function sementara(nama) { return { token: TUKAR, id: '', nama: nama || '', peranan: 'guru', mestiTukar: true, pautan: {}, folder: '' }; }

  function urus(fn, args) {
    if (fn === 'logMasuk') {
      return I('logMasuk', [args[0], args[1]]).then(function (d) {
        simpanI(d.token); simpanProfil(d);
        if (d.mestiTukar) return sementara(d.nama);
        return masukBilik(null);
      });
    }
    if (fn === 'tukarKataLaluan') {
      return I('tukarKataLaluan', [tokenI(), args[1], args[2]]).then(function (d) {
        simpanI(d.token); simpanProfil(d);
        return masukBilik(args[0] === TUKAR || args[0] === AUTO ? args[0] : null);
      });
    }
    if (fn === 'semakSesi') {
      var t = args[0];
      if (!tokenI()) { // log keluar di bilik lain: tamatkan sesi bilik ini juga
        if (t && t !== AUTO && t !== TUKAR) hantar(window.API_URL, 'logKeluar', tukarGanti([t])).catch(function () {});
        return Promise.reject(new Error('SESI_TAMAT'));
      }
      if ((t === AUTO || t === TUKAR) && !sebenar[t]) return masukBilik(t);
      return hantar(window.API_URL, 'semakSesi', tukarGanti(args)).catch(function (e) {
        if (e.message === 'SESI_TAMAT') return masukBilik(t);
        throw e;
      });
    }
    if (fn === 'logKeluar') {
      var tk = tokenI(); buangI();
      try { sessionStorage.removeItem('identiti-ganti-' + BILIK); } catch (e) { /* abaikan */ }
      sebenar = {};
      var keluarI = tk ? I('logKeluar', [tk]).catch(function () {}) : Promise.resolve();
      var keluarB = (args[0] === AUTO || args[0] === TUKAR) ? Promise.resolve({}) : hantar(window.API_URL, 'logKeluar', args).catch(function () { return {}; });
      // Sekolah Maya: log keluar di mana-mana bilik membawa pengguna kembali ke lobi (pautan induk)
      return Promise.all([keluarI, keluarB]).then(function (h) {
        // Sekolah Maya 2.2: jam-bilik.js menunggu animasi keluar bilik tamat sebelum ke lobi
        if (!(window.SekolahMaya && window.SekolahMaya.urusKeluar)) setTimeout(function () { location.replace('https://cikguhap.github.io/virtual-school/?keluar=1'); }, 30);
        return h[1];
      });
    }
    return hantar(window.API_URL, fn, tukarGanti(args));
  }

  // Ralat khas daripada pelayan bilik
  function tafsir(e) {
    var m = e && e.message;
    if (m === 'IDENTITI_TAMAT') { buangI(); return 'SESI_TAMAT'; }
    if (m === 'MESTI_TUKAR') return 'SESI_TAMAT'; // log masuk semula dengan kata laluan sementara
    return m || 'Ralat pelayan.';
  }

  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : input && input.url;
    if (!window.API_URL || url !== window.API_URL || !init || !init.body) return fetchAsal(input, init);
    var m;
    try { m = JSON.parse(init.body); } catch (e) { return fetchAsal(input, init); }
    var args = Array.isArray(m.args) ? m.args : [];
    return urus(String(m.fn || ''), args).then(function (d) {
      // Sekolah Maya 2.2: akses skrin/rak/pautan bilik ini (ditentukan pelayan bilik) untuk notis "Tiada akses"
      if (d && typeof d === 'object' && 'akses' in d) { window.SekolahMaya = window.SekolahMaya || {}; window.SekolahMaya.akses = d.akses; }
      // 2.5 (Fasa 4): subjek e-RPH yang boleh dibuka (null = tiada sekatan); ditentukan oleh pelayan bilik
      if (d && typeof d === 'object' && 'subjek' in d) { window.SekolahMaya = window.SekolahMaya || {}; window.SekolahMaya.subjek = d.subjek; }
      return balas(d);
    }, function (e) {
      if (/menghubungi pelayan/.test(e && e.message)) throw e; // ralat rangkaian kekal ralat rangkaian
      return gagal(tafsir(e));
    });
  };
})();
