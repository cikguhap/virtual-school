/* Pengawal Sekolah Maya: semua pengguna bermula di lobi (pautan induk) dan log masuk sekali di sana.
 * Dimuat SEGERAK di dalam <head> setiap bilik, sebelum skrip lain:
 *   <script src="pengawal.js" data-bilik="erph" data-sorok="#pasangBlok"></script>
 *   data-bilik : id bilik dalam config/rooms.json lobi (pbs, erph, disiplin, matematik-t4, matematik-t5)
 *   data-sorok : (pilihan) pemilih CSS butang "Pasang aplikasi" lama bilik ini untuk disembunyikan
 *
 * - Tiada sesi: terus ke lobi dengan ?kembali=<bilik>; selepas log masuk lobi menghantar semula ke sini.
 * - Ada sesi: bilik dipaparkan serta-merta; sesi disemak dengan Identiti di latar belakang.
 *   Sesi tamat -> token dibuang -> ke lobi. Tiada akses ke bilik ini -> ke lobi (lobi memaparkan sebabnya).
 * - Log keluar (window.SekolahMaya.keluar, atau di tab lain) -> semua bilik kembali ke lobi.
 * - Aplikasi bilik lama yang dipasang (mod standalone, bukan dibuka dari lobi) -> ke lobi.
 * - Tiada gelung: lebih 2 ubah hala dalam 60 saat -> berhenti dan papar mesej dengan butang.
 * Token tidak pernah diletakkan dalam URL.
 */
(function () {
  'use strict';
  var skrip = document.currentScript;
  var BILIK = (skrip && skrip.getAttribute('data-bilik')) || '';
  var SOROK = (skrip && skrip.getAttribute('data-sorok')) || '';
  var LOBI = 'https://cikguhap.github.io/virtual-school/';
  var URL_IDENTITI = 'https://script.google.com/macros/s/AKfycbxZj5Yu6AUFwk9CS-v4sIz3TBN8oUPAtJk1XmIL9fZbMXw57S91ajO_2d-g4mPgrQ/exec';
  var KUNCI = 'sekolah-maya-identiti', ULANG = 'sekolah-maya-ubah-hala', HUB = 'sekolah-maya-hub';
  var BILIK_IDENTITI = { pbs: 1, erph: 1, disiplin: 1 };   // bilik yang aksesnya ditentukan oleh Identiti

  function baca(s, k) { try { return s.getItem(k); } catch (e) { return null; } }
  function tulis(s, k, v) { try { if (v === null) s.removeItem(k); else s.setItem(k, v); } catch (e) { /* storan disekat */ } }
  function token() { return baca(localStorage, KUNCI) || ''; }
  function buang() { tulis(localStorage, KUNCI, null); }

  if (SOROK) {
    var gaya = document.createElement('style');
    gaya.textContent = SOROK + '{display:none!important}';
    (document.head || document.documentElement).appendChild(gaya);
  }

  // Mesej penuh skrin (gelung ubah hala / luar talian), tanpa bergantung pada gaya bilik
  function mesej(tajuk, teks, butang, tindakan) {
    var papar = function () {
      var d = document.createElement('div');
      d.setAttribute('role', 'alertdialog');
      d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:16px;background:rgba(10,18,32,.86);font-family:"Segoe UI",Roboto,Arial,sans-serif';
      d.innerHTML = '<div style="max-width:380px;background:#fff;border-radius:18px;padding:24px 22px;box-shadow:0 20px 50px rgba(0,0,0,.45);color:#111827">' +
        '<h2 style="margin:0 0 8px;font-size:20px;color:#13233d"></h2><p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#4b5563"></p>' +
        '<button type="button" style="width:100%;min-height:46px;border:0;border-radius:12px;background:#e0b252;color:#1b1405;font:inherit;font-weight:700;cursor:pointer"></button></div>';
      d.querySelector('h2').textContent = tajuk;
      d.querySelector('p').textContent = teks;
      var b = d.querySelector('button'); b.textContent = butang; b.onclick = tindakan;
      document.body.appendChild(d); b.focus();
    };
    if (document.body) papar(); else document.addEventListener('DOMContentLoaded', papar);
  }

  function urlLobi(param) { return LOBI + (param ? '?' + param : ''); }
  // Ubah hala dengan pengesan gelung
  function ke(url) {
    var kini = Date.now(), senarai = [];
    try { senarai = JSON.parse(baca(sessionStorage, ULANG) || '[]').filter(function (t) { return kini - t < 60000; }); } catch (e) { senarai = []; }
    if (senarai.length >= 2) {
      tulis(sessionStorage, ULANG, null);
      mesej('Sesi bermasalah', 'Halaman ini berulang kali dihantar ke lobi. Log masuk semula di lobi Sekolah Maya untuk meneruskan.', 'Log masuk semula', function () {
        buang(); location.replace(urlLobi('kembali=' + encodeURIComponent(BILIK)));
      });
      return;
    }
    senarai.push(kini);
    tulis(sessionStorage, ULANG, JSON.stringify(senarai));
    location.replace(url);
  }
  function keLobi(sebab) { ke(urlLobi('kembali=' + encodeURIComponent(BILIK) + (sebab ? '&sebab=' + sebab : ''))); }

  window.SekolahMaya = {
    lobi: LOBI,
    /** Log keluar dari semua bilik dan kembali ke lobi. */
    keluar: function () {
      var t = token(); buang();
      var pergi = function () { location.replace(urlLobi('keluar=1')); };
      if (!t) return pergi();
      fetch(URL_IDENTITI, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'logKeluar', args: [t] }) })
        .then(pergi, pergi);
      setTimeout(pergi, 2500);
    },
  };

  // 1. Aplikasi bilik lama yang dipasang: dibuka terus dalam mod aplikasi, bukan dari lobi
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone && baca(sessionStorage, HUB) !== '1') { ke(urlLobi('aplikasi-lama=' + encodeURIComponent(BILIK))); return; }

  // 2. Tiada sesi (atau token rosak)
  var t = token();
  if (t && !/^[A-Za-z0-9_-]{20,200}$/.test(t)) { buang(); t = ''; }
  if (!t) {
    if (navigator.onLine === false) {
      mesej('Tiada sambungan Internet', 'Log masuk di lobi Sekolah Maya memerlukan Internet. Sambung ke Internet, kemudian cuba lagi.', 'Cuba lagi', function () { location.reload(); });
      return;
    }
    keLobi('');
    return;
  }

  // 3. Ada sesi: semak di latar belakang (ralat rangkaian tidak menghalang bilik)
  fetch(URL_IDENTITI, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'semakSesi', args: [t] }) })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      if (!d) return;
      if (!d.ok) { if (d.ralat === 'SESI_TAMAT') { buang(); keLobi('tamat'); } return; }
      tulis(sessionStorage, ULANG, null);                // berjaya: set semula pengesan gelung
      var s = d.data || {};
      if (BILIK_IDENTITI[BILIK] && s.bilik && s.bilik[BILIK] === false) keLobi('tiada-akses');
    })
    .catch(function () { /* luar talian atau pelayan sibuk: teruskan */ });

  // 4. Log keluar di tab lain
  window.addEventListener('storage', function (e) {
    if (e.key === KUNCI && !e.newValue) location.replace(urlLobi('keluar=1'));
  });
})();
