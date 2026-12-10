/* Watak Sekolah Maya untuk bilik (PBS, e-RPH, Disiplin): log masuk dan pilih watak SEKALI di lobi.
 * Dimuat SEGERAK dalam <head>, selepas identiti-bilik.js dan sebelum aplikasi bilik:
 *   <script src="watak-bilik.js" data-kunci="erph_watak" data-format="erph"></script>
 *   data-kunci  : kunci localStorage watak bilik ini (upp_watak, erph_watak, disiplin_watak)
 *   data-format : 'pbs' (gaya rambut/tudung + rL/rP/tg) atau 'erph' (gaya = indeks senarai 10 gaya; juga Disiplin)
 *
 * - Watak lobi ('sekolah-maya-watak': jantina, gaya, fesyen, baju, kulit, nama) disalin ke format bilik SEBELUM aplikasi bermula.
 * - Skrin log masuk bilik tidak dipaparkan (sesi Identiti dibawa oleh identiti-bilik.js).
 * - Skrin pilih watak bilik dilangkau secara automatik, KECUALI jika pengguna baru log masuk dan belum memilih
 *   watak (bendera 'sekolah-maya-pilih' = '1', contohnya log masuk melalui ?kembali= terus ke bilik).
 * - Butang "Watak" dalam bilik kekal: pilihan yang disimpan di bilik disalin semula ke watak lobi.
 */
(function () {
  'use strict';
  var skrip = document.currentScript;
  var KUNCI_BILIK = skrip.getAttribute('data-kunci');
  var FORMAT = skrip.getAttribute('data-format') === 'pbs' ? 'pbs' : 'erph';
  var KUNCI = 'sekolah-maya-watak', PROFIL = 'sekolah-maya-profil', PILIH = 'sekolah-maya-pilih';
  var KULIT = ['#f3cfae', '#e0b089', '#c68e62', '#9a6844', '#6b4630'];
  var BAJU = ['#0e7490', '#1d4ed8', '#15803d', '#b91c1c', '#7e22ce', '#c2410c', '#334155', '#db2777'];

  function baca(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function tulis(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storan disekat */ } }
  function had(n, maks) { n = n | 0; return n < 0 ? 0 : n > maks ? maks : n; }
  function warna(c, senarai, lalai) { return senarai.indexOf(c) >= 0 ? c : lalai; }

  // ---------- Penukaran format ----------
  function keBilik(w, lama) {
    var P = w.jantina === 'P', tudung = P && w.gaya === 'tudung', f = had(w.fesyen, 4);
    var o = { jantina: P ? 'P' : 'L', baju: warna(w.baju, BAJU, BAJU[1]), kulit: warna(w.kulit, KULIT, KULIT[1]), nama: String(w.nama || '').trim().slice(0, 20) };
    if (FORMAT === 'erph') { o.gaya = !P ? f : tudung ? f : 5 + f; return o; }
    var prof = baca(PROFIL) || {};
    lama = lama || {};
    o.gaya = tudung ? 'tudung' : 'rambut';
    o.rL = !P ? f : (lama.rL | 0); o.rP = P && !tudung ? f : (lama.rP | 0); o.tg = tudung ? f : (lama.tg | 0);
    o.usia = prof.peranan === 'murid' || prof.peranan === 'pengawas' ? 'menengah' : (lama.usia && lama.usia !== 'menengah' ? lama.usia : 'dewasa');
    if (!o.nama) delete o.nama;      // bilik memilih nama lalai daripada profil
    return o;
  }
  function dariBilik(b, asal) {
    var P = b.jantina === 'P', w = { jantina: P ? 'P' : 'L', baju: b.baju, kulit: b.kulit };
    if (FORMAT === 'erph') {
      var g = b.gaya | 0;
      w.gaya = P && g < 5 ? 'tudung' : 'rambut'; w.fesyen = !P ? had(g, 4) : g < 5 ? g : had(g - 5, 4);
    } else {
      w.gaya = P && b.gaya === 'tudung' ? 'tudung' : 'rambut';
      w.fesyen = !P ? had(b.rL, 4) : w.gaya === 'tudung' ? had(b.tg, 4) : had(b.rP, 4);
    }
    var o = {}, k;
    for (k in asal || {}) o[k] = asal[k];
    for (k in w) o[k] = w[k];
    if (typeof b.nama === 'string' && b.nama.trim()) o.nama = b.nama.trim().slice(0, 20);
    return o;
  }

  // 1. Salin watak lobi ke bilik sebelum aplikasi membaca storan
  var kongsi = baca(KUNCI);
  if (kongsi && kongsi.jantina) tulis(KUNCI_BILIK, keBilik(kongsi, baca(KUNCI_BILIK)));
  var perluPilih = (function () { try { return localStorage.getItem(PILIH) === '1'; } catch (e) { return false; } })();

  // 2. Sorok kad log masuk / tukar kata laluan (dan pilih watak jika dilangkau) sehingga pengguna berada dalam bilik
  var akar = document.documentElement;
  akar.classList.add('sm-auto');
  if (!perluPilih) akar.classList.add('sm-auto-pilih');
  var gaya = document.createElement('style');
  gaya.textContent = 'html.sm-auto #login,html.sm-auto #tukar,html.sm-auto-pilih #pilih{visibility:hidden!important;pointer-events:none!important}';
  (document.head || akar).appendChild(gaya);
  function lepas() { akar.classList.remove('sm-auto', 'sm-auto-pilih'); }

  function mula() {
    var kad = document.getElementById('pilih');
    var borang = document.getElementById('borangPilih') || document.getElementById('formPilih');
    if (!kad || !borang) { lepas(); return; }
    var dilangkau = false;

    // Simpan di bilik -> salin ke watak lobi (butang Watak dalam bilik, atau pilihan pertama selepas log masuk)
    borang.addEventListener('submit', function () {
      setTimeout(function () {
        var b = baca(KUNCI_BILIK);
        if (b && b.jantina) tulis(KUNCI, dariBilik(b, baca(KUNCI)));
        try { localStorage.removeItem(PILIH); } catch (e) { /* abaikan */ }
      }, 0);
    }, true);

    function nampak(el) { return el && !el.hidden && !el.classList.contains('pergi'); }
    var login = document.getElementById('login'), tukar = document.getElementById('tukar');
    // Kad log masuk/tukar disorok sehingga benar-benar tersembunyi (bukan semasa animasi pudar)
    function semakLogin() { if (kadMasukSelesai && (!login || login.hidden) && (!tukar || tukar.hidden)) akar.classList.remove('sm-auto'); }
    var kadMasukSelesai = false;
    [login, tukar].forEach(function (e) { if (e) new MutationObserver(semakLogin).observe(e, { attributes: true, attributeFilter: ['hidden'] }); });
    function semak() {
      // Pilih watak automatik selesai: sorokan dibuang hanya selepas kad benar-benar tersembunyi (bukan semasa pudar)
      if (dilangkau && kad.hidden) { akar.classList.remove('sm-auto-pilih'); return; }
      if (!nampak(kad)) return;
      kadMasukSelesai = true; semakLogin();                 // log masuk selesai
      if (dilangkau || perluPilih) { akar.classList.remove('sm-auto-pilih'); return; }
      // e-RPH / Disiplin: data-pertama="1" hanya semasa masuk; "0" = butang Watak (pengguna mahu menukar)
      var mulaBtn = document.getElementById('pMula');
      if (mulaBtn && mulaBtn.dataset.pertama === '0') { akar.classList.remove('sm-auto-pilih'); return; }
      dilangkau = true;
      var nama = document.getElementById('namaWatak');
      if (nama && kongsi && kongsi.nama && !nama.value.trim()) nama.value = String(kongsi.nama).slice(0, 20);
      setTimeout(function () {
        if (borang.requestSubmit) borang.requestSubmit(); else borang.dispatchEvent(new Event('submit', { cancelable: true }));
        setTimeout(function () { if (kad.hidden) akar.classList.remove('sm-auto-pilih'); }, 3000);
      }, 60);
    }
    new MutationObserver(semak).observe(kad, { attributes: true, attributeFilter: ['hidden', 'class'] });
    semak();

    // Ralat log masuk (cth. pelayan bilik tidak dapat dihubungi): paparkan kad bilik seperti biasa
    var mesej = document.getElementById('mesej') || document.getElementById('ralatMasuk') || document.getElementById('ralat');
    if (mesej) new MutationObserver(function () { if (mesej.textContent.trim()) lepas(); }).observe(mesej, { childList: true, characterData: true, subtree: true });
    setTimeout(function () { if (akar.classList.contains('sm-auto')) lepas(); }, 90000);   // sandaran sahaja (peranti perlahan boleh mengambil masa lama)
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mula); else mula();

  window.SekolahMayaWatak = { keBilik: keBilik, dariBilik: dariBilik };
})();
