// Rakan guru di lobi (2.6): guru, guru disiplin dan pentadbir nampak satu sama lain.
// Pengangkutan: SekolahMaya.angkutan('lobi') dalam bilik/sembang-sm.js (Firebase hadir-sm/lobi, guru sahaja).
// Murid dan pengawas: tiada rangkaian (angkutan -> null), tiada apa-apa dihantar atau dipapar.
import * as THREE from 'three';
import { buatWatak } from './watak.js';

const MAKS = 12;                 // paling banyak rakan dipapar (yang paling dekat)
const SAH_AKSI = /^[a-z_]{1,20}$/;
const nombor = (v, d = 0) => (Number.isFinite(+v) ? +v : d);

function bersih(p) {
  if (!p || typeof p !== 'object' || p.v !== 1) return null;
  const w = p.watak && typeof p.watak === 'object' ? p.watak : {};
  return {
    x: THREE.MathUtils.clamp(nombor(p.x), -40, 40), z: THREE.MathUtils.clamp(nombor(p.z), -40, 40), yaw: nombor(p.yaw),
    aksi: typeof p.aksi === 'string' && SAH_AKSI.test(p.aksi) ? p.aksi : 'biasa',
    lompatN: nombor(p.lompatN) | 0,
    nama: String(p.nama || 'Cikgu').slice(0, 30),
    watak: {
      jantina: w.jantina === 'P' ? 'P' : 'L', gaya: w.gaya === 'tudung' ? 'tudung' : 'rambut', fesyen: nombor(w.fesyen) | 0,
      baju: /^#[0-9a-f]{6}$/i.test(w.baju) ? w.baju : '#1d4ed8', kulit: /^#[0-9a-f]{6}$/i.test(w.kulit) ? w.kulit : '#e0b089',
    },
  };
}
const opsi = (d) => ({ ...d.watak, usia: 'dewasa', nama: d.nama, warnaLabel: '#e0b252' });
const sudut = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

export function buatRakan({ adegan, avatar, kamera, mod }) {
  const rakan = new Map();       // uid -> { w, pos, sasar, yaw, sasarYaw, d, kunci, laju }
  let net = null, lompatN = 0, sigLalu = '', akhir = 0, masa = 0, uidSaya = null;

  // Kira lompatan sendiri supaya rakan nampak lompatan juga
  const lompatAsal = avatar.lompat.bind(avatar);
  avatar.lompat = () => { lompatN++; lompatAsal(); };

  function buang(uid) {
    const r = rakan.get(uid); if (!r) return;
    adegan.remove(r.w.g);
    r.w.g.traverse((m) => { if (m.geometry) m.geometry.dispose(); });
    rakan.delete(uid);
  }
  function kemaskini(senarai) {
    const p = avatar.objek.position;
    const calon = [];
    for (const e of senarai) { if (e.sameTab) continue; const d = bersih(e.presence); if (d) calon.push([e.peer, d]); }
    calon.sort((a, b) => Math.hypot(a[1].x - p.x, a[1].z - p.z) - Math.hypot(b[1].x - p.x, b[1].z - p.z));
    const ada = new Set();
    for (const [uid, d] of calon.slice(0, MAKS)) {
      ada.add(uid);
      let r = rakan.get(uid);
      const kunci = JSON.stringify(d.watak) + d.nama;
      if (!r) {
        const w = buatWatak(opsi(d));
        w.g.position.set(d.x, 0, d.z); w.g.rotation.y = d.yaw; adegan.add(w.g);
        r = { w, pos: new THREE.Vector3(d.x, 0, d.z), sasar: new THREE.Vector3(d.x, 0, d.z), yaw: d.yaw, sasarYaw: d.yaw, d, kunci, laju: 0 };
        rakan.set(uid, r);
      } else if (r.kunci !== kunci) { r.w.set(opsi(d)); r.kunci = kunci; }
      if (r.w.aksi !== d.aksi) r.w.setAksi(d.aksi);
      if (d.lompatN !== r.d.lompatN && d.lompatN) r.w.lompat();
      r.d = d; r.sasar.set(d.x, 0, d.z); r.sasarYaw = d.yaw;
    }
    for (const uid of [...rakan.keys()]) if (!ada.has(uid)) buang(uid);
  }

  function hantar(kini) {
    if (!net || kini - akhir < 100) return;
    const p = avatar.objek.position, w = avatar.pilihan;
    const d = {
      v: 1, x: +p.x.toFixed(2), z: +p.z.toFixed(2), yaw: +avatar.objek.rotation.y.toFixed(2),
      aksi: avatar.aksi === 'biasa' ? '' : avatar.aksi, lompatN, nama: String(w.nama || 'Cikgu').slice(0, 30),
      watak: { jantina: w.jantina, gaya: w.gaya, fesyen: w.fesyen | 0, baju: w.baju, kulit: w.kulit },
    };
    const sig = JSON.stringify(d);
    if (sig === sigLalu) return;
    sigLalu = sig; akhir = kini; net.set(d);
  }

  // Gelembung mesej Sembang di atas kepala pengirim (mesej dari lobi sahaja)
  addEventListener('sm-mesej', (e) => {
    const m = e.detail || {};
    if (m.lokasi !== 'lobi' || typeof m.teks !== 'string') return;
    if (m.saya || m.uid === uidSaya) { avatar.cakap?.(m.teks, 6); return; }
    rakan.get(m.uid)?.w.cakap(m.teks, 6);
  });

  // Tunggu skrip sembang-sm.js (defer) siap, kemudian sambung
  let cuba = 0;
  (function sambung() {
    const SM = window.SekolahMaya;
    if (!SM || !SM.angkutan) { if (++cuba < 40) setTimeout(sambung, 250); return; }
    SM.angkutan('lobi').then((n) => {
      if (!n) return;
      net = n; uidSaya = n.peerSaya();
      n.onPeers(kemaskini);
    });
  })();

  return {
    kemas(dt) {
      masa += dt;
      if (mod() === 'jalan' || mod() === 'menu') hantar(performance.now());
      const k = 1 - Math.exp(-dt * 7);
      for (const r of rakan.values()) {
        const x0 = r.pos.x, z0 = r.pos.z;
        r.pos.lerp(r.sasar, k);
        const laju = Math.hypot(r.pos.x - x0, r.pos.z - z0) / Math.max(dt, 0.001);
        r.laju += ((laju > 0.15 ? Math.min(4, laju) : 0) - r.laju) * (1 - Math.exp(-dt * 8));
        r.yaw += sudut(r.yaw, r.sasarYaw) * Math.min(1, dt * 8);
        r.w.g.position.copy(r.pos); r.w.g.rotation.y = r.yaw;
        r.w.anim(dt, r.laju, masa);
        r.w.tunjukLabel(kamera.position.distanceTo(r.pos) > 1.8);
      }
    },
    bilangan: () => rakan.size,
    senarai: () => [...rakan.entries()].map(([uid, r]) => ({ uid, nama: r.d.nama, x: +r.pos.x.toFixed(2), z: +r.pos.z.toFixed(2), aksi: r.w.aksi, kelihatan: r.w.g.visible })),
    bersambung: () => !!net,
  };
}
