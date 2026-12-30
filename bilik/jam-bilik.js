/* Jam tangan Sekolah Maya dalam bilik (PBS, e-RPH, Disiplin) + notis hologram "Tiada akses".
 * Dimuat dalam <head> selepas watak-bilik.js:
 *   <script src="jam-bilik.js" data-bilik="erph" data-keluar="#keluar2"></script>
 *   data-bilik  : id bilik (pbs, erph, disiplin): untuk ?dari=<id> dan peraturan akses
 *   data-keluar : pemilih butang "Log keluar" bilik
 *
 * Butang "Log keluar" membuka jam (gaya jam hi-tech lobi) dengan dua pilihan:
 *   a) Log keluar dari sistem: watak berjalan ke pintu keluar bilik (animasi bilik sendiri), sesi Identiti dibatalkan
 *      untuk semua bilik, kemudian kembali ke skrin log masuk Sekolah Maya (lobi ?keluar=1).
 *   b) Kembali ke lobi: kesan lenyap hologram, kemudian lobi ?dari=<id> (paparan biasa, tanpa jam). Sesi dan watak kekal.
 * Akses: pelayan bilik TIDAK menghantar pautan/data kepada peranan yang tidak dibenarkan. Di sini, apabila pengguna
 * membuka skrin hologram / rak yang tiada akses, panel bilik ditutup dan notis hologram "Tiada akses" dipaparkan.
 */
(function () {
  'use strict';
  var skrip = document.currentScript;
  var BILIK = skrip.getAttribute('data-bilik') || '';
  var PILIH_KELUAR = skrip.getAttribute('data-keluar') || '';
  var LOBI = 'https://cikguhap.github.io/virtual-school/';
  var SM = window.SekolahMaya = window.SekolahMaya || {};
  SM.urusKeluar = true;   // identiti-bilik.js: jangan ubah hala sendiri semasa log keluar; jam ini yang menguruskannya

  // Skrin dan rak setiap bilik -> kawasan akses. Akses dihantar oleh pelayan bilik (identiti-bilik.js -> SekolahMaya.akses).
  var UNIT_GURU = ['Unit Rokok', 'Unit Ponteng', 'Unit Gaduh', 'Unit Sahsiah'];
  var UNIT_PENGAWAS = ['Unit Pengawas', 'Notis Salah Laku', 'Laporan Harian', 'Laporan Mingguan'];
  function bolehBuka(subjek) {
    var a = SM.akses;
    if (a === undefined || a === null) return true;           // pelayan lama: tiada maklumat akses
    if (typeof a === 'boolean') {                             // PBS dan e-RPH
      if (!a) return false;
      // e-RPH 1.19: guru hanya membuka hologram subjek sendiri (senarai daripada pelayan; pentadbir semua subjek)
      if (BILIK === 'erph' && Array.isArray(SM.subjek)) return SM.subjek.indexOf(subjek) >= 0;
      return true;
    }
    if (BILIK === 'disiplin') {
      if (UNIT_GURU.indexOf(subjek) >= 0) return !!a.guruDisiplin;
      if (UNIT_PENGAWAS.indexOf(subjek) >= 0) return !!a.pengawas;
      return !!(a.guruDisiplin || a.pengawas);
    }
    return true;
  }

  // ---------- Bunyi (gaya enjin bunyi lobi; ikut tetapan bunyi Sekolah Maya 0 senyap / 1 perlahan / 2 hidup) ----------
  var ctx = null, induk = null;
  function mod() {
    var v = null; try { v = localStorage.getItem('sekolah-maya-bunyi'); } catch (e) { /* abaikan */ }
    if (v === 'mati') return 0;
    var n = parseInt(v, 10); return n === 0 || n === 1 ? n : 2;
  }
  function sedia() {
    if (!ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); induk = ctx.createGain(); induk.connect(ctx.destination); }
    if (ctx.state === 'suspended') ctx.resume().catch(function () {});
    induk.gain.value = [0, 0.2, 0.5][mod()];
    return ctx;
  }
  ['pointerdown', 'keydown', 'touchend'].forEach(function (e) { addEventListener(e, function () { sedia(); }, { capture: true, passive: true }); });
  // Senyap semasa lagu bilik sedang berbunyi (cth. Sir Azwan menyanyi di e-RPH): window.Bunyi.solo() bilik itu
  function solo() { try { return !!(window.Bunyi && typeof window.Bunyi.solo === 'function' && window.Bunyi.solo()); } catch (e) { return false; } }
  function nada(f0, f1, ms, jenis, vol, lewat) {
    if (solo() || !sedia() || ctx.state !== 'running' || !mod()) return;
    var t = ctx.currentTime + (lewat || 0) / 1000, d = ms / 1000, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = jenis || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.1, t + Math.min(0.02, d / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(induk); o.start(t); o.stop(t + d + 0.02);
  }
  function desir(f0, f1, ms, vol, lewat) {
    if (solo() || !sedia() || ctx.state !== 'running' || !mod()) return;
    var t = ctx.currentTime + (lewat || 0) / 1000, d = ms / 1000;
    var buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * d), ctx.sampleRate), x = buf.getChannelData(0);
    for (var i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; f.type = 'bandpass'; f.Q.value = 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + d * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f); f.connect(g); g.connect(induk); s.start(t); s.stop(t + d + 0.02);
  }
  var hz = function (n) { return 440 * Math.pow(2, (n - 69) / 12); };
  var bunyi = {
    jam: function () { desir(250, 1400, 380, 0.14); nada(220, 440, 300, 'triangle', 0.08); nada(660, 1320, 160, 'sine', 0.1, 320); },
    tik: function () { nada(1800, 1500, 45, 'square', 0.05); },
    batal: function () { nada(660, 640, 110, 'triangle', 0.1); nada(440, 420, 160, 'triangle', 0.1, 100); desir(1400, 300, 380, 0.08, 60); },
    keluar: function () { [79, 76, 72, 67].forEach(function (n, i) { nada(hz(n), hz(n), 260, 'triangle', 0.07, i * 110); }); },
    lenyap: function () { [96, 91, 88, 84, 79, 76].forEach(function (n, i) { nada(hz(n), hz(n) * 0.98, 180, 'triangle', 0.06, i * 70); }); desir(5200, 500, 900, 0.16); nada(880, 110, 900, 'sawtooth', 0.06); },
    kunci: function () { desir(2600, 1800, 60, 0.14); nada(196, 185, 150, 'square', 0.09, 40); nada(147, 139, 260, 'square', 0.1, 210); }
  };

  // ---------- Gaya ----------
  var css = [
    '#sm-jam{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:radial-gradient(circle at 50% 50%,rgba(8,47,73,.55),rgba(3,7,18,.82));font-family:"Segoe UI",Roboto,Arial,sans-serif;opacity:0;transition:opacity .25s}',
    '#sm-jam.buka{opacity:1}',
    '#sm-jam *,#sm-tiada *{box-sizing:border-box;letter-spacing:normal;text-transform:none}',
    '#sm-jam .muka{position:relative;width:min(86vw,360px);height:min(86vw,360px);flex:none;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 13%;box-sizing:border-box;',
    'background:radial-gradient(circle at 50% 40%,#0b3a4a,#061b26 70%);border:3px solid #5ff3ff;box-shadow:0 0 0 14px #26343f,0 0 0 17px #4b5d6b,0 0 40px 18px rgba(34,211,238,.35),inset 0 0 40px rgba(34,211,238,.25);',
    'transform:scale(.6) rotateX(30deg);transition:transform .45s cubic-bezier(.2,1.3,.4,1);color:#e6fdff}',
    '#sm-jam.buka .muka{transform:none}',
    '#sm-jam .masa{font:800 clamp(30px,9vw,40px)/1 ui-monospace,Consolas,monospace;color:#67e8f9;text-shadow:0 0 12px #22d3ee;letter-spacing:2px}',
    '#sm-jam .label{margin:6px 0 4px;font-size:11px;letter-spacing:.35em!important;color:#a5f3fc;white-space:nowrap}',
    '#sm-jam h2{margin:0 0 12px;padding:0;font-size:clamp(16px,4.6vw,19px);font-weight:800;line-height:1.2;color:#fff;white-space:nowrap}',
    '#sm-jam .butang{display:flex;flex-direction:column;gap:8px;width:250px;max-width:62vw;flex:none;align-self:center}',
    '#sm-jam button{display:block;width:100%;min-width:0;min-height:44px;margin:0;padding:0 12px;border-radius:12px;border:2px solid #5ff3ff;background:#0e4a5a;color:#fff;font-family:inherit;font-size:15px;font-weight:700;line-height:1.2;white-space:nowrap;cursor:pointer;box-shadow:0 0 14px rgba(34,211,238,.35)}',
    '#sm-jam button:hover,#sm-jam button:focus-visible{background:#137083;outline:3px solid #fff;outline-offset:2px}',
    '#sm-jam button.kedua{background:#061b26;border-color:rgba(95,243,255,.55);box-shadow:none;font-weight:600}',
    '#sm-jam button.bahaya{border-color:#fda4af;background:#4c1d2a}',
    '#sm-lenyap{position:fixed;inset:0;z-index:2147483001;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(103,232,249,.22) 0 2px,transparent 2px 5px);mix-blend-mode:screen;animation:sm-imbas 1.1s ease-in forwards}',
    '@keyframes sm-imbas{0%{opacity:0;transform:translateY(-30%)}35%{opacity:1}100%{opacity:1;transform:translateY(0);background-color:rgba(3,7,18,.96)}}',
    'html.sm-larut body>*:not(#sm-lenyap){animation:sm-larut 1.1s ease-in forwards}',
    '@keyframes sm-larut{0%{filter:none;opacity:1}40%{filter:hue-rotate(160deg) saturate(2) brightness(1.4) blur(1px);opacity:.9}100%{filter:hue-rotate(180deg) brightness(2.2) blur(6px);opacity:0}}',
    '#sm-tiada{position:fixed;left:50%;top:50%;z-index:2147483002;transform:translate(-50%,-50%) scale(.85);width:min(88vw,340px);padding:22px 20px 18px;box-sizing:border-box;text-align:center;',
    'border-radius:18px;border:2px solid rgba(251,113,133,.9);color:#ffe4e6;font-family:"Segoe UI",Roboto,Arial,sans-serif;',
    'background:repeating-linear-gradient(0deg,rgba(251,113,133,.10) 0 2px,transparent 2px 5px),radial-gradient(circle at 50% 30%,rgba(127,29,29,.78),rgba(17,6,10,.86));',
    'box-shadow:0 0 28px rgba(244,63,94,.55),inset 0 0 30px rgba(244,63,94,.25);opacity:0;transition:opacity .2s,transform .3s;backdrop-filter:blur(3px)}',
    '#sm-tiada.buka{opacity:1;transform:translate(-50%,-50%) scale(1);animation:sm-kelip 2.4s steps(1) infinite}',
    '@keyframes sm-kelip{0%,100%{opacity:1}47%{opacity:.82}48%{opacity:1}73%{opacity:.9}}',
    '#sm-tiada .ikon{font-size:40px;line-height:1;filter:drop-shadow(0 0 10px #fb7185)}',
    '#sm-tiada h2{margin:10px 0 16px;font-size:22px;letter-spacing:.08em;text-transform:uppercase;color:#fff;text-shadow:0 0 10px #fb7185}',
    '#sm-tiada p{margin:0 0 14px;font-size:14px;line-height:1.45;color:#fecdd3}',
    '#sm-tiada button{display:inline-block;width:auto;min-height:42px;margin:0;padding:0 26px;border-radius:12px;border:2px solid #fda4af;background:#4c1d2a;color:#fff;font-family:inherit;font-size:15px;font-weight:700;cursor:pointer}',
    '#sm-tiada h2,#sm-tiada p{padding:0}',
    '@media (prefers-reduced-motion:reduce){#sm-jam .muka,#sm-tiada{transition:none}#sm-tiada.buka{animation:none}#sm-lenyap,html.sm-larut body>*:not(#sm-lenyap){animation-duration:.2s}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  // ---------- Jam log keluar ----------
  var jam = null, kembaliFokus = null;
  function el(tag, kelas, teks) { var e = document.createElement(tag); if (kelas) e.className = kelas; if (teks != null) e.textContent = teks; return e; }
  function masaKini() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function tutupJam(senyap) {
    if (!jam) return;
    var j = jam; jam = null; j.classList.remove('buka');
    if (!senyap) bunyi.batal();
    clearInterval(j._detik);
    setTimeout(function () { j.remove(); }, 260);
    if (kembaliFokus && kembaliFokus.focus) kembaliFokus.focus({ preventScroll: true });
  }
  function bukaJam(btnAsal) {
    if (jam) return;
    kembaliFokus = document.activeElement;
    jam = el('div'); jam.id = 'sm-jam';
    jam.setAttribute('role', 'dialog'); jam.setAttribute('aria-modal', 'true'); jam.setAttribute('aria-labelledby', 'sm-jam-tajuk');
    var muka = el('div', 'muka'), masa = el('div', 'masa', masaKini());
    var t = el('h2', '', 'Keluar dari bilik?'); t.id = 'sm-jam-tajuk';
    var b = el('div', 'butang');
    var bLobi = el('button', '', 'Kembali ke lobi'); bLobi.type = 'button';
    var bSistem = el('button', 'bahaya', 'Log keluar dari sistem'); bSistem.type = 'button';
    var bBatal = el('button', 'kedua', 'Batal'); bBatal.type = 'button';
    bLobi.onclick = function () { tutupJam(true); keLobi(); };
    bSistem.onclick = function () { tutupJam(true); logKeluarSistem(btnAsal); };
    bBatal.onclick = function () { tutupJam(); };
    b.append(bLobi, bSistem, bBatal);
    muka.append(masa, el('div', 'label', 'SEKOLAH MAYA'), t, b);
    jam.append(muka);
    jam.addEventListener('click', function (e) { if (e.target === jam) tutupJam(); });
    jam.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); tutupJam(); }
      if (e.key === 'Tab') { var f = [bLobi, bSistem, bBatal], i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); bBatal.focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); bLobi.focus(); } }
      e.stopPropagation();   // WASD / kekunci bilik tidak menggerakkan watak semasa jam dibuka
    });
    jam.addEventListener('pointerover', function (e) { if (e.pointerType === 'mouse' && e.target.tagName === 'BUTTON' && !e.target.contains(e.relatedTarget)) bunyi.tik(); });
    jam._detik = setInterval(function () { masa.textContent = masaKini(); }, 10000);
    document.body.appendChild(jam);
    bunyi.jam();
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (jam) jam.classList.add('buka'); }); });
    setTimeout(function () { bLobi.focus({ preventScroll: true }); }, 60);
  }

  // b) Kembali ke lobi: kesan lenyap hologram; sesi dan watak kekal
  var pergi = false;
  function keLobi() {
    if (pergi) return; pergi = true;
    bunyi.lenyap();
    var l = el('div'); l.id = 'sm-lenyap'; document.body.appendChild(l);
    document.documentElement.classList.add('sm-larut');
    var masa = matchMedia('(prefers-reduced-motion: reduce)').matches ? 200 : 1100;
    setTimeout(function () { location.assign(LOBI + '?dari=' + encodeURIComponent(BILIK)); }, masa);
  }

  // a) Log keluar dari sistem: animasi bilik (berjalan ke pintu keluar) -> sesi dibatalkan -> skrin log masuk Sekolah Maya
  var keluarBerjalan = false;
  function logKeluarSistem(btnAsal) {
    if (keluarBerjalan) return; keluarBerjalan = true;
    bunyi.keluar();
    var siap = function () { location.replace(LOBI + '?keluar=1'); };
    // Kad log masuk bilik dipaparkan apabila animasi keluar bilik tamat: masa untuk ke skrin log masuk Sekolah Maya
    var lg = document.getElementById('login');
    if (lg) {
      document.documentElement.classList.add('sm-auto');
      new MutationObserver(function () { if (!lg.hidden) setTimeout(siap, 150); }).observe(lg, { attributes: true, attributeFilter: ['hidden', 'class'] });
    }
    // Panggil log keluar asal bilik (berjalan ke pintu, logKeluar pelayan bilik + Identiti melalui identiti-bilik.js)
    if (btnAsal) { btnAsal.__smLepas = true; btnAsal.click(); btnAsal.__smLepas = false; }
    // Sandaran: bilik tidak dapat berjalan (cth. sedang membuka panel) -> batalkan sesi terus
    setTimeout(function () {
      if (SM.keluar) SM.keluar(); else siap();
    }, 9000);
  }

  function pasangButangKeluar() {
    if (!PILIH_KELUAR) return;
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest(PILIH_KELUAR);
      if (!b || b.__smLepas) return;
      e.preventDefault(); e.stopImmediatePropagation();
      bukaJam(b);
    }, true);
  }

  // ---------- Tiada akses ----------
  var notis = null, masaNotis = 0;
  function tiadaAkses(apa) {
    bunyi.kunci();
    if (notis) notis.remove();
    clearTimeout(masaNotis);
    notis = el('div'); notis.id = 'sm-tiada'; notis.setAttribute('role', 'alertdialog'); notis.setAttribute('aria-labelledby', 'sm-tiada-t');
    var h = el('h2', '', 'MAAF, TIADA AKSES'); h.id = 'sm-tiada-t';
    var tutup = el('button', '', 'Tutup'); tutup.type = 'button';
    notis.append(el('div', 'ikon', '🔒'), h, tutup);
    var n = notis;
    var hapus = function () { n.classList.remove('buka'); setTimeout(function () { n.remove(); }, 220); if (notis === n) notis = null; };
    tutup.onclick = hapus;
    n.addEventListener('keydown', function (e) { if (e.key === 'Escape') hapus(); e.stopPropagation(); });
    document.body.appendChild(n);
    requestAnimationFrame(function () { n.classList.add('buka'); });
    tutup.focus({ preventScroll: true });
    masaNotis = setTimeout(hapus, 4500);
  }
  SM.tiadaAkses = tiadaAkses;

  function pasangAkses() {
    var fail = document.getElementById('fail');
    if (fail) {
      new MutationObserver(function () {
        if (fail.hidden) { if (fail.__smSorok) { fail.style.visibility = ''; fail.__smSorok = false; } return; }
        if (fail.__smSemak) return;
        var s = document.getElementById('subjek') || document.getElementById('failTajuk');
        var subjek = s ? s.textContent.trim() : '';
        if (bolehBuka(subjek)) return;
        fail.__smSemak = true;
        fail.style.visibility = 'hidden'; fail.__smSorok = true;   // tidak pernah kelihatan, termasuk semasa animasi tutup bilik
        var t = document.getElementById('failTutup') || document.getElementById('failX');
        if (t) t.click(); else fail.hidden = true;
        setTimeout(function () { fail.__smSemak = false; }, 300);
        tiadaAkses(BILIK === 'pbs' ? 'Rak ini' : 'Skrin hologram ini');
      }).observe(fail, { attributes: true, attributeFilter: ['hidden'] });
    }
    // Pautan dalam dialog watak bukan pemain (cth. folder e-RPH) dan panel bilik
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a.dlg-pil, #dlgPilihan a, #pautanFolder, #pautanAuto, #failPautan a, #halaman a');
      if (!a) return;
      var ok = typeof SM.akses === 'boolean' ? SM.akses : true;
      if (ok && a.closest('#fail')) { var s = document.getElementById('subjek'); ok = bolehBuka(s ? s.textContent.trim() : ''); }
      if (ok) return;
      e.preventDefault(); e.stopImmediatePropagation();
      tiadaAkses('Pautan ini');
    }, true);
  }

  function mula() { pasangButangKeluar(); pasangAkses(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mula); else mula();
})();
