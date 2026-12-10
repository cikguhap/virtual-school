/* Rakan guru dalam bilik e-RPH dan Disiplin (2.6): guru, guru disiplin dan pentadbir nampak satu sama lain.
 *   <script src="rakan-bilik.js" data-lokasi="erph" data-kunci="erph_watak"></script>   (selepas sembang-sm.js)
 * Bilik mendedahkan cangkuk kecil (tampalan pada kod laman):
 *   window.__sm3d = { adegan, pemain, buat, kamera(), jalan(), jam() }  -> adegan Three.js, watak pemain, pembina watak
 *   window.__smKemas(dt)                                                  -> dipanggil setiap bingkai sebelum render
 * Pengangkutan: SekolahMaya.angkutan(lokasi) (sembang-sm.js, Firebase hadir-sm/<lokasi>, guru sahaja).
 * Murid dan pengawas: angkutan -> null, tiada apa-apa dihantar atau dipapar.
 */
(function () {
  'use strict';
  var skrip = document.currentScript;
  var LOKASI = skrip.getAttribute('data-lokasi') || 'erph';
  var KUNCI = skrip.getAttribute('data-kunci') || 'erph_watak';
  var MAKS = 12, WARNA = /^#[0-9a-f]{6}$/i, AKSI = /^[a-z_]{1,20}$/;
  var rakan = {}, net = null, uidSaya = null, lompatN = 0, sigLalu = '', akhir = 0, masa = 0, watakT = 0, watak = null;

  function num(v) { v = +v; return isFinite(v) ? v : 0; }
  function had(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sudut(a, b) { var d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; }
  function bersih(p) {
    if (!p || typeof p !== 'object' || p.v !== 1) return null;
    var w = p.watak && typeof p.watak === 'object' ? p.watak : {};
    return {
      x: had(num(p.x), -60, 60), z: had(num(p.z), -60, 60), yaw: num(p.yaw),
      aksi: typeof p.aksi === 'string' && AKSI.test(p.aksi) ? p.aksi : '',
      lompatN: num(p.lompatN) | 0, nama: String(p.nama || 'Cikgu').slice(0, 30),
      watak: { jantina: w.jantina === 'P' ? 'P' : 'L', gaya: had(num(w.gaya) | 0, 0, 9), baju: WARNA.test(w.baju) ? w.baju : '#1d4ed8', kulit: WARNA.test(w.kulit) ? w.kulit : '#e0b089' },
    };
  }
  function watakSaya() {
    if (watak && Date.now() - watakT < 2000) return watak;
    watakT = Date.now();
    try { watak = JSON.parse(localStorage.getItem(KUNCI) || 'null'); } catch (e) { watak = null; }
    if (!watak) { try { var l = JSON.parse(localStorage.getItem('sekolah-maya-watak') || '{}'); watak = { jantina: l.jantina, gaya: 0, baju: l.baju, kulit: l.kulit, nama: l.nama }; } catch (e) { watak = {}; } }
    return watak;
  }

  function buang(uid) {
    var r = rakan[uid], H = window.__sm3d; if (!r) return;
    if (H) H.adegan.remove(r.w.g);
    r.w.g.traverse(function (m) { if (m.geometry) m.geometry.dispose(); });
    delete rakan[uid];
  }
  function kemaskini(senarai) {
    var H = window.__sm3d; if (!H) return;
    var p = H.pemain.g.position, calon = [];
    senarai.forEach(function (e) { if (e.sameTab) return; var d = bersih(e.presence); if (d) calon.push([e.peer, d]); });
    calon.sort(function (a, b) { return Math.hypot(a[1].x - p.x, a[1].z - p.z) - Math.hypot(b[1].x - p.x, b[1].z - p.z); });
    var ada = {};
    calon.slice(0, MAKS).forEach(function (c) {
      var uid = c[0], d = c[1], r = rakan[uid], kunci = JSON.stringify(d.watak);
      ada[uid] = 1;
      if (!r) {
        var w = H.buat(d.watak);
        w.g.position.set(d.x, 0, d.z); w.g.rotation.y = d.yaw; w.label(d.nama); H.adegan.add(w.g);
        r = rakan[uid] = { w: w, x: d.x, z: d.z, yaw: d.yaw, laju: 0, d: d, kunci: kunci, nama: d.nama };
      } else {
        if (r.kunci !== kunci) { r.w.tetapkan(d.watak); r.kunci = kunci; r.nama = ''; }
        if (r.nama !== d.nama) { r.w.label(d.nama); r.nama = d.nama; }
      }
      if ((r.w.aksiKini() || '') !== d.aksi) r.w.aksi(d.aksi || null, H.jam());
      if (d.lompatN !== r.d.lompatN && d.lompatN) r.w.lompat();
      r.d = d;
    });
    Object.keys(rakan).forEach(function (uid) { if (!ada[uid]) buang(uid); });
  }
  function hantar(H) {
    var kini = performance.now();
    if (!net || kini - akhir < 100) return;
    var g = H.pemain.g, w = watakSaya();
    var d = {
      v: 1, x: +g.position.x.toFixed(2), z: +g.position.z.toFixed(2), yaw: +g.rotation.y.toFixed(2),
      aksi: H.pemain.aksiKini() || '', lompatN: lompatN, nama: String(w.nama || 'Cikgu').slice(0, 30),
      watak: { jantina: w.jantina === 'P' ? 'P' : 'L', gaya: w.gaya | 0, baju: w.baju, kulit: w.kulit },
    };
    var sig = JSON.stringify(d);
    if (sig === sigLalu) return;
    sigLalu = sig; akhir = kini; net.set(d);
  }

  window.__smKemas = function (dt) {
    var H = window.__sm3d; if (!H || !net) return;
    masa += dt;
    var jalan = H.jalan();
    if (jalan) hantar(H);
    var k = 1 - Math.exp(-dt * 7), kam = H.kamera();
    Object.keys(rakan).forEach(function (uid) {
      var r = rakan[uid], x0 = r.x, z0 = r.z;
      r.x += (r.d.x - r.x) * k; r.z += (r.d.z - r.z) * k;
      var laju = Math.hypot(r.x - x0, r.z - z0) / Math.max(dt, 0.001);
      r.laju += ((laju > 0.15 ? Math.min(4, laju) : 0) - r.laju) * (1 - Math.exp(-dt * 8));
      r.yaw += sudut(r.yaw, r.d.yaw) * Math.min(1, dt * 8);
      r.w.g.visible = jalan;
      r.w.g.position.set(r.x, 0, r.z); r.w.g.rotation.y = r.yaw;
      r.w.anim(dt, r.laju, masa);
      if (kam) r.w.tunjukLabel(Math.hypot(kam.position.x - r.x, kam.position.z - r.z) > 1.8);
    });
  };

  // Gelembung mesej Sembang (mesej dari bilik ini sahaja)
  addEventListener('sm-mesej', function (e) {
    var m = e.detail || {}, H = window.__sm3d;
    if (m.lokasi !== LOKASI || typeof m.teks !== 'string' || !H) return;
    if (m.saya || m.uid === uidSaya) { H.pemain.cakap(m.teks, 6); return; }
    if (rakan[m.uid]) rakan[m.uid].w.cakap(m.teks, 6);
  });

  var cuba = 0;
  (function sambung() {
    var SM = window.SekolahMaya, H = window.__sm3d;
    if (!SM || !SM.angkutan || !H) { if (++cuba < 120) setTimeout(sambung, 250); return; }
    // Kira lompatan pemain supaya rakan nampak lompatan juga
    var asal = H.pemain.lompat; H.pemain.lompat = function () { lompatN++; return asal.apply(this, arguments); };
    SM.angkutan(LOKASI).then(function (n) {
      if (!n) return;
      net = n; uidSaya = n.peerSaya();
      n.onPeers(kemaskini);
    });
  })();

  // Cangkuk ujian (tiada data peribadi)
  window.__rakan = function () {
    return { bersambung: !!net, senarai: Object.keys(rakan).map(function (u) { var r = rakan[u]; return { uid: u, nama: r.d.nama, x: +r.x.toFixed(2), z: +r.z.toFixed(2), aksi: r.w.aksiKini() || '', kelihatan: r.w.g.visible }; }) };
  };
})();
