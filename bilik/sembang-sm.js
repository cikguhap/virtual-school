/* Sembang Sekolah Maya (2.5): SATU saluran dikongsi oleh lobi dan semua bilik, setiap mesej berlabel lokasi pengirim.
 * HANYA untuk guru, guru disiplin dan pentadbir. Murid dan pengawas tidak melihat butang dan tidak boleh membaca mesej:
 * Firebase Realtime Database menguatkuasakan peranan melalui tuntutan custom token (Identiti.tokenFirebase), bukan butang.
 *
 * Pemasangan (sebelum </body>, selepas skrip bilik):
 *   <script src="sembang-sm.js" data-lokasi="pbs" data-bar="#bawah"></script>
 *   data-lokasi : lobi | pbs | erph | disiplin   (label pada mesej; disemak oleh peraturan Firebase)
 *   data-bar    : bekas butang "Sembang" (butang ditambah di hujung)
 * Butang/panel sembang lama Bilik PBS (#btnSembang, #sembang) sentiasa disorok.
 * Firebase berasingan (nama app 'sm-sembang', sesi dalam sessionStorage tab ini), tidak mengganggu Firebase bilik.
 */
(function () {
  'use strict';
  var skrip = document.currentScript;
  var LOKASI = (skrip && skrip.getAttribute('data-lokasi')) || 'lobi';
  var BAR = (skrip && skrip.getAttribute('data-bar')) || '#bawah';
  var NAMA_LOKASI = { lobi: 'Lobi', pbs: 'Bilik PBS', erph: 'Bilik e-RPH', disiplin: 'Bilik Disiplin' };
  var BOLEH = ['guru', 'guru-disiplin', 'pentadbir'];
  var URL_IDENTITI = 'https://script.google.com/macros/s/AKfycbxZj5Yu6AUFwk9CS-v4sIz3TBN8oUPAtJk1XmIL9fZbMXw57S91ajO_2d-g4mPgrQ/exec';
  var FB = 'https://www.gstatic.com/firebasejs/11.0.2/';
  var NAMA_APP = 'sm-sembang';
  var CONFIG = {
    apiKey: 'AIzaSyD24Hx0kWjd0fWFro6rZnEWjGORZ76LpDI',
    authDomain: 'portal-pbs-smkb2.firebaseapp.com',
    databaseURL: 'https://portal-pbs-smkb2-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'portal-pbs-smkb2',
    appId: '1:426419268938:web:56ae8324d8eb8d4523e5b3'
  };
  var HAD = 50, TUJUH_HARI = 7 * 864e5;
  var SM = window.SekolahMaya = window.SekolahMaya || {};

  // Sembang lama Bilik PBS (dibaca oleh semua peranan) tidak digunakan lagi
  var gaya = document.createElement('style');
  gaya.textContent = '#btnSembang,#sembang{display:none!important}';
  (document.head || document.documentElement).appendChild(gaya);

  function profil() { try { return JSON.parse(localStorage.getItem('sekolah-maya-profil') || '{}') || {}; } catch (e) { return {}; } }
  function tokenI() { try { return localStorage.getItem('sekolah-maya-identiti') || ''; } catch (e) { return ''; } }
  // Sesi Firebase sembang tab ini dibuang jika pengguna sekarang bukan guru (cth. peranti dikongsi selepas log keluar)
  function buangSesiFirebase() {
    try { Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('firebase:authUser:') === 0 && k.slice(-NAMA_APP.length - 1) === ':' + NAMA_APP) sessionStorage.removeItem(k); }); } catch (e) { /* abaikan */ }
  }
  function namaPendek(n) {
    return String(n || '').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); }).join(' ');
  }
  function masa(t) {
    var d = new Date(t), kini = new Date();
    var jam = d.toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' });
    return d.toDateString() === kini.toDateString() ? jam : d.toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' }) + ', ' + jam;
  }
  function el(tag, kelas, teks) { var e = document.createElement(tag); if (kelas) e.className = kelas; if (teks != null) e.textContent = teks; return e; }

  var css = [
    '#sm-sembang-btn{position:relative}',
    '#sm-sembang-btn .sm-bil{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#e11d48;color:#fff;font:700 12px/20px "Segoe UI",Roboto,Arial,sans-serif;text-align:center}',
    '#sm-sembang{position:fixed;z-index:2147482990;right:16px;top:calc(76px + env(safe-area-inset-top));bottom:16px;width:min(380px,calc(100vw - 32px));display:flex;flex-direction:column;',
    'border-radius:18px;border:2px solid #5ef3ff;background:linear-gradient(180deg,rgba(4,32,43,.95),rgba(3,18,28,.97));color:#e8feff;box-shadow:0 0 26px rgba(34,211,238,.35);overflow:hidden;',
    'font-family:"Segoe UI",Roboto,Arial,sans-serif;user-select:text;-webkit-user-select:text;letter-spacing:normal;text-transform:none}',
    '#sm-sembang *{box-sizing:border-box;letter-spacing:normal;text-transform:none}',
    '#sm-sembang header{display:flex;align-items:center;gap:10px;padding:12px 12px 10px 14px;border-bottom:1px solid rgba(94,243,255,.27)}',
    '#sm-sembang .sm-ikon{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:20px;background:radial-gradient(circle at 35% 30%,#a5f3fc,#0e7490)}',
    '#sm-sembang .sm-tajuk{flex:1;min-width:0}#sm-sembang h2{margin:0;font-size:17px;line-height:1.2;color:#fff}#sm-sembang .sm-sub{margin:2px 0 0;font-size:12px;color:#a5f3fc}',
    '#sm-sembang .sm-x{flex:none;width:40px;height:40px;border-radius:12px;border:1px solid rgba(94,243,255,.47);background:#04202b;color:#e8feff;font-size:18px;cursor:pointer}',
    '#sm-sembang .sm-log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;overscroll-behavior:contain;touch-action:pan-y}',
    '#sm-sembang .sm-msj{max-width:88%;align-self:flex-start;padding:7px 11px 8px;border-radius:14px;border-bottom-left-radius:4px;background:#0e4a5a;border:1px solid rgba(94,243,255,.33)}',
    '#sm-sembang .sm-msj.saya{align-self:flex-end;background:#e0b252;color:#1b1405;border:0;border-radius:14px;border-bottom-right-radius:4px}',
    '#sm-sembang .sm-dari{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 6px;margin:0 0 2px;font-size:12px;font-weight:700}',
    '#sm-sembang .sm-lok{font-weight:600;font-size:11px;padding:1px 7px;border-radius:999px;background:rgba(94,243,255,.18);color:#a5f3fc}',
    '#sm-sembang .saya .sm-lok{background:rgba(27,20,5,.15);color:#3b2a06}',
    '#sm-sembang .sm-masa{font-weight:400;font-size:11px;opacity:.75}',
    '#sm-sembang .sm-teks{margin:0;font-size:14px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere}',
    '#sm-sembang .sm-nota{margin:auto;padding:16px;text-align:center;font-size:13px;color:#a5f3fc}',
    '#sm-sembang form{display:flex;gap:8px;padding:10px 12px calc(12px + env(safe-area-inset-bottom));border-top:1px solid rgba(94,243,255,.2)}',
    '#sm-sembang input{flex:1;min-width:0;min-height:44px;padding:0 12px;border-radius:12px;border:1px solid rgba(94,243,255,.6);background:#021219;color:#fff;font:inherit;font-size:16px}',
    '#sm-sembang input::placeholder{color:#7dd3e0}',
    '#sm-sembang .sm-hantar{min-height:44px;padding:0 16px;border-radius:12px;border:0;background:#e0b252;color:#1b1405;font:inherit;font-weight:700;cursor:pointer}',
    '#sm-sembang button:focus-visible,#sm-sembang input:focus-visible{outline:3px solid #fff;outline-offset:2px}',
    '#sm-sembang .sm-hantar:disabled{opacity:.5;cursor:default}',
    '@media (max-width:640px){#sm-sembang{left:0;right:0;bottom:0;top:auto;width:auto;height:min(64vh,560px);border-radius:18px 18px 0 0;border-bottom:0}}'
  ].join('\n');

  var butang = null, bil = null, panel = null, log = null, nota = null, input = null, hantar = null;
  var fb = null, sedang = null, belumBaca = 0, terbuka = false, mesej = {};

  function buatButang() {
    var bar = document.querySelector(BAR);
    if (!bar || document.getElementById('sm-sembang-btn')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var contoh = bar.querySelector('button.btn:not(.utama)') || bar.querySelector('button');
    butang = el('button', contoh ? contoh.className.replace(/\butama\b/, '').trim() : 'btn', 'Sembang');
    butang.id = 'sm-sembang-btn'; butang.type = 'button'; butang.setAttribute('aria-haspopup', 'dialog');
    bil = el('span', 'sm-bil', '0'); bil.hidden = true; bil.setAttribute('aria-label', 'mesej baharu');
    butang.appendChild(bil);
    butang.addEventListener('click', function () { butang.blur(); if (terbuka) tutup(); else buka(); });
    bar.appendChild(butang);
  }

  function buatPanel() {
    if (panel) return;
    panel = el('section'); panel.id = 'sm-sembang'; panel.hidden = true;
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-labelledby', 'sm-sembang-tajuk');
    var kepala = el('header');
    var tajuk = el('div', 'sm-tajuk'); var h = el('h2', '', 'Sembang Sekolah Maya'); h.id = 'sm-sembang-tajuk';
    tajuk.append(h, el('p', 'sm-sub', 'Guru, guru disiplin dan pentadbir · semua bilik'));
    var x = el('button', 'sm-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Tutup sembang'); x.onclick = tutup;
    var ikon = el('div', 'sm-ikon', '💬'); ikon.setAttribute('aria-hidden', 'true');
    kepala.append(ikon, tajuk, x);
    log = el('div', 'sm-log'); log.setAttribute('aria-live', 'polite');
    nota = el('p', 'sm-nota', 'Menyambung…'); log.appendChild(nota);
    var borang = el('form'); borang.setAttribute('autocomplete', 'off');
    input = el('input'); input.type = 'text'; input.maxLength = 200; input.placeholder = 'Tulis mesej kepada guru lain'; input.setAttribute('aria-label', 'Mesej'); input.setAttribute('enterkeyhint', 'send');
    hantar = el('button', 'sm-hantar', 'Hantar'); hantar.type = 'submit'; hantar.disabled = true;
    borang.append(input, hantar);
    borang.addEventListener('submit', function (e) { e.preventDefault(); kirim(); });
    panel.append(kepala, log, borang);
    // Kekunci dalam panel tidak sampai ke kawalan bilik (WASD, E, Escape bilik)
    ['keydown', 'keyup', 'keypress'].forEach(function (t) {
      panel.addEventListener(t, function (e) { if (t === 'keydown' && e.key === 'Escape') tutup(); e.stopPropagation(); });
    });
    ['pointerdown', 'wheel', 'touchstart'].forEach(function (t) { panel.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    document.body.appendChild(panel);
  }

  function papar(id, m) {
    if (!m || mesej[id]) return;
    if (nota && nota.parentNode) nota.remove();
    var saya = fb && m.uid === fb.uid;
    var b = el('div', 'sm-msj' + (saya ? ' saya' : ''));
    var dari = el('p', 'sm-dari');
    dari.append(el('span', '', saya ? 'Anda' : namaPendek(m.nama)), el('span', 'sm-lok', NAMA_LOKASI[m.lokasi] || m.lokasi), el('span', 'sm-masa', masa(m.t)));
    b.append(dari, el('p', 'sm-teks', m.teks));
    b.dataset.t = m.t;
    // Gelembung di atas avatar pengirim (lihat SM.angkutan): hanya mesej baharu
    if (fb && fb.sedia) { try { window.dispatchEvent(new CustomEvent('sm-mesej', { detail: { uid: m.uid, teks: m.teks, lokasi: m.lokasi, saya: saya } })); } catch (e) { /* abaikan */ } }
    // Susun ikut masa (mesej lama dari pertanyaan awal boleh tiba selepas mesej baharu)
    var selepas = null;
    for (var i = log.children.length - 1; i >= 0; i--) { var c = log.children[i]; if (+c.dataset.t > m.t) selepas = c; else break; }
    log.insertBefore(b, selepas);
    mesej[id] = b;
    var bawah = log.scrollHeight - log.scrollTop - log.clientHeight < 120;
    if (bawah || saya) log.scrollTop = log.scrollHeight;
    if (!saya && !terbuka && fb && fb.sedia) { belumBaca++; bil.textContent = belumBaca > 9 ? '9+' : String(belumBaca); bil.hidden = false; }
  }
  function nyahPapar(id) { if (mesej[id]) { mesej[id].remove(); delete mesej[id]; } }
  function ralat(teks) { if (!log) return; if (!nota.parentNode) log.prepend(nota); nota.textContent = teks; }

  function panggilIdentiti(fn, args) {
    return fetch(URL_IDENTITI, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, args: args }) })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (!d || !d.ok) throw new Error((d && d.ralat) || 'Ralat pelayan'); return d.data; });
  }

  /** Log masuk Firebase dengan custom token Identiti (sekali bagi setiap halaman): { D, db, uid, claims }. */
  var masukJanji = null;
  function masuk() {
    if (masukJanji) return masukJanji;
    masukJanji = Promise.all([import(FB + 'firebase-app.js'), import(FB + 'firebase-auth.js'), import(FB + 'firebase-database.js')]).then(function (m) {
      var A = m[0], Au = m[1], D = m[2], p = profil();
      var app = A.getApps().filter(function (a) { return a.name === NAMA_APP; })[0] || A.initializeApp(CONFIG, NAMA_APP);
      var auth = Au.getAuth(app);
      var uidJangka = 'sm_' + String(p.id || '').trim().toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9._-]/g, '_');
      return Au.setPersistence(auth, Au.browserSessionPersistence)
        .then(function () { return auth.authStateReady ? auth.authStateReady() : null; })
        .then(function () {
          var u = auth.currentUser;
          if (u && u.uid === uidJangka) return u.getIdTokenResult().then(function (r) { return r.claims.peranan === p.peranan ? u : null; });
          return u ? Au.signOut(auth).then(function () { return null; }) : null;
        })
        .then(function (u) {
          if (u) return u;
          return panggilIdentiti('tokenFirebase', [tokenI()]).then(function (d) { return Au.signInWithCustomToken(auth, d.token).then(function (c) { return c.user; }); });
        })
        .then(function (u) { return u.getIdTokenResult().then(function (r) { return { D: D, db: D.getDatabase(app), uid: u.uid, claims: r.claims }; }); });
    });
    masukJanji.catch(function () { masukJanji = null; });
    return masukJanji;
  }

  /** Sambung sembang (sekali bagi setiap halaman). */
  function sambung() {
    if (sedang) return sedang;
    sedang = masuk().then(function (x) {
          var D = x.D, rujuk = D.ref(x.db, 'sembang');
          fb = { uid: x.uid, nama: x.claims.nama, D: D, rujuk: rujuk, sedia: false };
          var q = D.query(rujuk, D.orderByChild('t'), D.limitToLast(HAD));
          D.onChildAdded(q, function (s) { papar(s.key, s.val()); }, function () { ralat('Sembang tidak dapat dibaca. Sila log masuk semula.'); });
          D.onChildRemoved(q, function (s) { nyahPapar(s.key); });
          D.get(q).then(function (s) {
            fb.sedia = true;
            if (!s.exists() && nota) nota.textContent = 'Belum ada mesej. Mulakan perbualan!';
          }).catch(function () { /* onChildAdded memaparkan ralat */ });
          // Pembersihan: mesej lebih 7 hari dibuang (sekali bagi setiap sesi tab)
          try {
            if (!sessionStorage.getItem('sm-sembang-bersih')) {
              sessionStorage.setItem('sm-sembang-bersih', '1');
              D.get(D.query(rujuk, D.orderByChild('t'), D.endAt(Date.now() - TUJUH_HARI), D.limitToFirst(25)))
                .then(function (s) { s.forEach(function (c) { D.remove(c.ref).catch(function () {}); }); }).catch(function () {});
            }
          } catch (e) { /* abaikan */ }
          if (hantar) hantar.disabled = false;
          return fb;
    }).catch(function (e) {
      sedang = null;
      var m = String(e && e.message || '');
      ralat(m === 'SESI_TAMAT' ? 'Sesi tamat. Sila log masuk semula di lobi.'
        : m === 'SEMBANG_BELUM_DISEDIAKAN' ? 'Sembang belum disediakan oleh pentadbir.'
          : m === 'MESTI_TUKAR' ? 'Tukar kata laluan sementara anda dahulu.'
          : m === 'TIADA_AKSES' ? 'Sembang hanya untuk guru, guru disiplin dan pentadbir.'
            : 'Sembang tidak dapat disambung. Semak Internet, kemudian buka semula.');
      throw e;
    });
    return sedang;
  }

  function kirim() {
    var teks = input.value.replace(/\s+/g, ' ').trim().slice(0, 200);
    if (!teks || !fb) return;
    hantar.disabled = true;
    fb.D.push(fb.rujuk, { uid: fb.uid, nama: fb.nama, teks: teks, lokasi: LOKASI, t: fb.D.serverTimestamp() })
      .then(function () { input.value = ''; })
      .catch(function () { ralat('Mesej tidak dihantar. Cuba lagi.'); })
      .then(function () { hantar.disabled = false; input.focus({ preventScroll: true }); });
  }

  function buka() {
    buatPanel();
    terbuka = true; panel.hidden = false;
    belumBaca = 0; bil.hidden = true;
    butang.setAttribute('aria-expanded', 'true');
    log.scrollTop = log.scrollHeight;
    sambung().catch(function () {});
    if (matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
    try { window.dispatchEvent(new CustomEvent('sm-sembang', { detail: 'buka' })); } catch (e) { /* abaikan */ }
  }
  function tutup() {
    if (!terbuka) return;
    terbuka = false; panel.hidden = true;
    butang.setAttribute('aria-expanded', 'false');
    butang.focus({ preventScroll: true });
  }

  function mula() {
    var p = profil();
    if (BOLEH.indexOf(p.peranan) === -1 || !tokenI()) { buangSesiFirebase(); return; }
    if (butang) return;
    buatButang();
    if (!butang) return;
    buatPanel();
    // Sambung di latar belakang supaya lencana mesej baharu berfungsi
    setTimeout(function () { sambung().catch(function () {}); }, 2500);
  }
  // ===================== KEHADIRAN (2.6): guru nampak satu sama lain =====================
  // Antara muka sama seperti lapisan rangkaian Bilik PBS: { jenis, set, peers, onPeers, emit, on, connected, peerSaya }.
  // hadir-sm/<lokasi>/<uid> = keadaan avatar (dibuang bila terputus); acara-sm/<lokasi>/<id> = reaksi (30 s).
  // Hanya guru, guru disiplin dan pentadbir (peraturan Firebase); peranan lain: null (tiada rangkaian).
  var LAPUK = 60000, DEGUP = 20000;
  function angkutan(lokasi) {
    var p = profil();
    if (BOLEH.indexOf(p.peranan) === -1 || !tokenI()) return Promise.resolve(null);
    lokasi = String(lokasi || LOKASI);
    return masuk().then(function (x) {
      var D = x.D, uid = x.uid;
      if (/[.#$\[\]\/]/.test(uid)) return null;   // tidak sah sebagai kunci Firebase (ID guru tidak bertitik)
      var rHadir = D.ref(x.db, 'hadir-sm/' + lokasi), rSaya = D.ref(x.db, 'hadir-sm/' + lokasi + '/' + uid), rAcara = D.ref(x.db, 'acara-sm/' + lokasi);
      var offset = 0, saya = {}, terakhir = {}, akhir = 0, jadual = null, tunda = null;
      var lain = {}, pendengarPeers = [], pendengarTopik = {};
      var kini = function () { return Date.now() + offset; };
      var senarai = function () {
        var l = [{ peer: uid, sameTab: true, presence: saya }];
        Object.keys(lain).forEach(function (k) { if (kini() - (lain[k].t || 0) < LAPUK) l.push({ peer: k, sameTab: false, presence: lain[k] }); });
        return l;
      };
      var maklum = function () { if (tunda) return; tunda = setTimeout(function () { tunda = null; var l = senarai(); pendengarPeers.forEach(function (f) { f(l); }); }, 60); };
      D.onValue(D.ref(x.db, '.info/serverTimeOffset'), function (s) { offset = s.val() || 0; });
      D.onValue(D.ref(x.db, '.info/connected'), function (s) {
        if (s.val() !== true) return;
        D.onDisconnect(rSaya).remove().catch(function () {});
        hantarPenuh();
      });
      // Rekod sendiri boleh dipadam oleh pelayan (sambungan lama tamat, telefon tidur) selepas kita bersambung semula.
      // Kemas kini separa selepas itu akan meninggalkan rekod tanpa nama dan watak, jadi hantar semula rekod penuh.
      var ditutup = false;
      function hantarPenuh() { if (ditutup || !Object.keys(saya).length) return; var d = JSON.parse(JSON.stringify(saya)); terakhir = JSON.parse(JSON.stringify(saya)); terakhir.__t = Date.now(); d.t = D.serverTimestamp(); D.set(rSaya, d).catch(function () {}); }
      addEventListener('pageshow', function (e) { ditutup = false; if (e.persisted) hantarPenuh(); });
      var terima = function (s) { if (s.key === uid) return; var v = s.val(); if (v && typeof v === 'object') { lain[s.key] = v; maklum(); } };
      D.onChildAdded(rHadir, terima);
      D.onChildChanged(rHadir, terima);
      D.onChildRemoved(rHadir, function (s) { if (s.key === uid) { setTimeout(hantarPenuh, 300); return; } if (lain[s.key]) { delete lain[s.key]; maklum(); } });
      setInterval(maklum, 15000);   // buang rakan lapuk (tab ditutup tanpa sempat memadam)
      D.onChildAdded(D.query(rAcara, D.orderByChild('t'), D.startAt(kini())), function (s) {
        var m = s.val();
        if (!m || !m.topic || m.peer === uid) return;
        (pendengarTopik[m.topic] || []).forEach(function (f) { f({ peer: m.peer, sameTab: false, data: m.data }); });
      });
      // Hantar paling kerap 4 kali sesaat (medan yang berubah sahaja) + degupan setiap 20 s
      var hantarKini = function () {
        jadual = null; akhir = Date.now();
        var ubah = {}, ada = false;
        Object.keys(saya).forEach(function (k) { if (JSON.stringify(saya[k]) !== JSON.stringify(terakhir[k])) { ubah[k] = saya[k]; ada = true; } });
        if (!ada && Date.now() - (terakhir.__t || 0) < DEGUP) return;
        terakhir = JSON.parse(JSON.stringify(saya)); terakhir.__t = Date.now();
        ubah.t = D.serverTimestamp();
        D.update(rSaya, ubah).catch(function () {});
      };
      setInterval(hantarPenuh, DEGUP);
      addEventListener('pagehide', function () { ditutup = true; D.remove(rSaya).catch(function () {}); });
      return {
        jenis: 'sekolah-maya', lokasi: lokasi, uid: uid,
        set: function (q) {
          Object.keys(q || {}).forEach(function (k) { saya[k] = q[k]; });
          if (jadual) return;
          jadual = setTimeout(hantarKini, Math.max(0, 250 - (Date.now() - akhir)));
        },
        peers: senarai,
        onPeers: function (fn) { pendengarPeers.push(fn); setTimeout(function () { fn(senarai()); }, 0); },
        emit: function (topic, data) {
          (pendengarTopik[topic] || []).forEach(function (f) { f({ peer: uid, sameTab: true, data: data }); });
          if (topic !== 'reaksi') return Promise.resolve();   // sembang: gunakan panel Sembang Sekolah Maya
          var r = D.push(rAcara);
          return D.set(r, { topic: topic, data: data, peer: uid, t: D.serverTimestamp() })
            .then(function () { setTimeout(function () { D.remove(r).catch(function () {}); }, 30000); }).catch(function () {});
        },
        on: function (topic, fn) { (pendengarTopik[topic] = pendengarTopik[topic] || []).push(fn); },
        connected: function () { return true; },
        peerSaya: function () { return uid; },
      };
    }).catch(function () { return null; });
  }
  SM.angkutan = angkutan;

  // semak(): panggil semula selepas log masuk di halaman yang sama (lobi)
  SM.sembang = { buka: function () { if (butang) buka(); }, tutup: tutup, terbuka: function () { return terbuka; }, ada: function () { return !!butang; }, semak: mula };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mula); else mula();
})();
