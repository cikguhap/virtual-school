// Rakan masa nyata: guru, guru disiplin dan pentadbir nampak satu sama lain di lobi baharu, walaupun menggunakan gaya berbeza.
// Pengangkutan: SekolahMaya.angkutan(lokasi) dalam bilik/sembang-sm.js. Murid dan pengawas: angkutan memulangkan null, tiada apa-apa dihantar.
import * as T from 'three';
import { sahTari } from './tari.js';
import { avatarModular, KULIT, KEPALA, PAKAIAN } from './avatar.js';

const MAKS = 12, LARI = 4.4, SAH = { lelaki: 'L', tudung: 'P', rambut: 'P' };
const nombor = (v, d = 0) => (Number.isFinite(+v) ? +v : d), kecil = (a) => Math.atan2(Math.sin(a), Math.cos(a)), lembut = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-dt * k));

/** Watak sebagai rentetan pendek "jenis|kepala|baju|nomborKulit"; hanya bahagian yang dikenali diterima. */
export const kodWatak = (p) => `${p.jenis}|${p.kepala}|${p.baju}|${Math.max(0, KULIT.indexOf(p.kulit))}|${p.wajah ?? ''}`;
function bacaWatak(k, lama) {
  const [jenis, kepala, baju, w, j_] = String(k || '').split('|'), wajah = j_ ? +j_ : undefined;
  if (SAH[jenis] && KEPALA[jenis].some((x) => x[0] === kepala) && PAKAIAN[jenis].some((x) => x[0] === baju)) return { k: SAH[jenis], jenis, kepala, baju, kulit: KULIT[+w] || KULIT[1], wajah };
  const j = lama?.jantina === 'P' ? (lama.gaya === 'tudung' ? 'tudung' : 'rambut') : 'lelaki';
  return { k: SAH[j], jenis: j, kepala: KEPALA[j][0][0], baju: PAKAIAN[j][0][0], kulit: KULIT.includes(lama?.kulit) ? lama.kulit : KULIT[1] };
}
/** Rekod lengkap sahaja diterima: rekod separa (tanpa nama, watak atau kedudukan) menunggu kiriman penuh berikutnya. */
function bersih(p, had) {
  if (!p || typeof p !== 'object' || !p.nama || !p.watak || !Number.isFinite(p.x) || !Number.isFinite(p.z)) return null; const w = p.watak && typeof p.watak === 'object' ? p.watak : {};
  return { x: T.MathUtils.clamp(nombor(p.x), had[0], had[1]), z: T.MathUtils.clamp(nombor(p.z), had[2], had[3]), yaw: nombor(p.yaw), duduk: p.aksi === 'duduk' || p.aksi === 'duduk_sofa', tari: typeof p.aksi === 'string' && sahTari(p.aksi) ? p.aksi : null, lompatN: nombor(p.lompatN) | 0, nama: String(p.nama || 'Cikgu').slice(0, 30), watak: bacaWatak(w.m, w), kod: typeof w.m === 'string' ? w.m : JSON.stringify(w) };
}

/** Papan nama kecil, lebar mengikut nama, sentiasa menghadap kamera. */
function label(nama) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), F = '650 40px "Segoe UI", Roboto, sans-serif'; x.font = F; const w = Math.ceil(Math.min(560, x.measureText(nama).width)) + 44; c.width = w; c.height = 64;
  x.font = F; x.fillStyle = 'rgba(20,14,10,.66)'; x.beginPath(); if (x.roundRect) x.roundRect(0, 0, w, 64, 32); else x.rect(0, 0, w, 64); x.fill(); x.fillStyle = '#fff4e4'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(nama, w / 2, 34, 560);
  const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; const p = new T.Mesh(new T.PlaneGeometry(w * 0.0021, 64 * 0.0021), new T.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false, toneMapped: false })); p.renderOrder = 8; return p;
}
const buangLabel = (p) => { if (!p) return; p.removeFromParent(); p.material.map.dispose(); p.material.dispose(); p.geometry.dispose(); };
/** Gelembung mesej: teks dibalut kepada paling banyak tiga baris. */
export function gelembung(teks) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), F = '600 38px "Segoe UI", Roboto, sans-serif'; x.font = F;
  const L = []; let b = ''; for (const w of teks.trim().split(/\s+/)) { const n = b ? `${b} ${w}` : w; if (x.measureText(n).width > 560 && b) { L.push(b); b = w; } else b = n; } L.push(b);
  let baris = L.slice(0, 3); if (L.length > 3) baris[2] = baris[2].replace(/.{0,2}$/, '…'); baris = baris.map((s) => { while (s.length > 2 && x.measureText(s).width > 590) s = `${s.slice(0, -2)}…`; return s; });
  const lebar = Math.ceil(Math.max(...baris.map((s) => x.measureText(s).width))) + 56, tinggi = baris.length * 48 + 34; c.width = lebar; c.height = tinggi + 20;
  x.font = F; x.fillStyle = 'rgba(255,251,245,.96)'; x.beginPath(); if (x.roundRect) x.roundRect(0, 0, lebar, tinggi, 24); else x.rect(0, 0, lebar, tinggi); x.fill(); x.beginPath(); x.moveTo(lebar / 2 - 16, tinggi - 1); x.lineTo(lebar / 2 + 16, tinggi - 1); x.lineTo(lebar / 2, tinggi + 19); x.fill();
  x.fillStyle = '#2a1f18'; x.textAlign = 'center'; x.textBaseline = 'middle'; baris.forEach((s, i) => x.fillText(s, lebar / 2, 17 + 48 * (i + 0.5)));
  const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; const k = 0.0021, p = new T.Mesh(new T.PlaneGeometry(lebar * k, c.height * k), new T.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false, toneMapped: false })); p.renderOrder = 9; p.userData.t = c.height * k; return p;
}

/** had: kawasan [x1, x2, z1, z2]; sembang: lokasi mesej yang dipaparkan sebagai gelembung. */
export function buatRakan({ adegan, lokasi, saya, kamera, tahap, bilaMula, had = [-7.4, 7.4, -8, 5.1], batas = null, sembang = 'lobi', bilaMesej, papar, bilaReaksi }) {
  const rakan = new Map(); let net = null, uid = null, sig = '', akhir = 0, masa = 0, bingkai = 0, gSaya = null, hSaya = 0, giliran = Promise.resolve();

  function buang(id) { const r = rakan.get(id); if (!r) return; rakan.delete(id); r.mati = true; buangLabel(r.nama); buangLabel(r.kata); r.av?.buang(); r.kump.removeFromParent(); }
  /** Avatar dimuatkan satu demi satu supaya kedatangan serentak tidak menyentak skrin. */
  function muat(r) {
    const kod = r.d.kod; r.kod = kod;
    giliran = giliran.then(async () => {
      if (r.mati || r.kod !== kod) return; const w = r.d.watak; let a = r.av;
      if (!a || r.k !== w.k) { a = await avatarModular(w.k); if (r.mati) { a.buang(); return; } }
      a.ringan(true); if (await a.pakai([w.kepala, w.baju], undefined, w.wajah) === false) return; a.kulit(w.kulit); if (r.mati) { if (a !== r.av) a.buang(); return; }
      if (a !== r.av) { r.av?.buang(); r.av = a; r.k = w.k; a.letak(0, 0, 0); r.kump.add(a.objek); } r.dekat = null;
      await new Promise((f) => setTimeout(f, 60));
    }).catch(() => { r.kod = null; });
  }
  function kemaskini(senarai) {
    const p = saya(), calon = []; for (const e of senarai) { if (e.sameTab) continue; const d = bersih(e.presence, had) || rakan.get(e.peer)?.d; if (d) batas?.(d); if (d) calon.push([e.peer, d]); }
    calon.sort((a, b) => Math.hypot(a[1].x - p.x, a[1].z - p.z) - Math.hypot(b[1].x - p.x, b[1].z - p.z)); const ada = new Set();
    for (const [id, d] of calon.slice(0, MAKS)) {
      ada.add(id); let r = rakan.get(id);
      if (!r) { r = { kump: new T.Group(), x: d.x, z: d.z, ry: d.yaw, laju: 0, d, lompatN: d.lompatN, tunda: 0 }; r.kump.position.set(d.x, 0, d.z); adegan.add(r.kump); rakan.set(id, r); }
      if (!r.nama || r.d.nama !== d.nama) { buangLabel(r.nama); r.nama = label(d.nama); adegan.add(r.nama); }
      r.d = d; if (r.kod !== d.kod) muat(r); if (d.lompatN !== r.lompatN) { r.lompatN = d.lompatN; if (r.av && !d.duduk) r.av.R.aksi = 'lompat'; }
    }
    for (const id of [...rakan.keys()]) if (!ada.has(id)) buang(id);
  }
  function hantar(kini) {
    if (!net || kini - akhir < 100) return; const p = saya();
    const d = { v: 1, x: +p.x.toFixed(2), z: +p.z.toFixed(2), yaw: +kecil(p.ry).toFixed(2), aksi: p.duduk ? 'duduk' : p.tari || '', lompatN: p.lompatN, nama: String(p.nama || 'Cikgu').slice(0, 30), watak: { jantina: p.watak.k, gaya: p.watak.jenis === 'tudung' ? 'tudung' : 'rambut', fesyen: 0, baju: '#1d4ed8', kulit: p.watak.kulit, m: kodWatak(p.watak) } };
    const s = JSON.stringify(d); if (s === sig) return; sig = s; akhir = kini; net.set(d);
  }
  addEventListener('sm-mesej', (e) => {
    const m = e.detail || {}; if (m.lokasi !== sembang || typeof m.teks !== 'string') return;
    if (m.saya || m.uid === uid) { if (bilaMesej) { bilaMesej(m.teks); return; } buangLabel(gSaya); gSaya = gelembung(m.teks); hSaya = 6; adegan.add(gSaya); return; }
    const r = rakan.get(m.uid); if (r) { buangLabel(r.kata); r.kata = gelembung(m.teks); r.kataT = 6; r.cakap = Math.min(4, 1 + m.teks.length * 0.05); adegan.add(r.kata); }
  });
  let cuba = 0; (function sambung() {
    const SM = window.SekolahMaya; if (!SM?.angkutan) { if (++cuba < 40) setTimeout(sambung, 250); return; }
    SM.angkutan(lokasi).then((n) => { if (!n) return; net = n; uid = n.peerSaya(); n.onPeers(kemaskini); bilaMula?.(); if (bilaReaksi) n.on('reaksi', (e) => { const r = rakan.get(e.peer), d = e.data || {}; if (e.sameTab || !r || typeof d.jenis !== 'string') return; const teks = bilaReaksi({ nama: r.d.nama, jenis: d.jenis, kepadaSaya: !!d.kepada && d.kepada === uid }); if (teks) { buangLabel(r.kata); r.kata = gelembung(teks); r.kataT = 4; adegan.add(r.kata); } if (d.jenis === 'lambai') r.lambai = 2; }); });
  })();
  const hadap = (p, x, y, z) => { p.position.set(x, y, z); p.quaternion.copy(kamera.quaternion); };

  return {
    kemas(dt, t, payung = false) {
      masa += dt; bingkai++; hantar(performance.now()); const p = saya();
      const susun = [...rakan.values()].map((r) => [Math.hypot(r.x - p.x, r.z - p.z), r]).sort((a, b) => a[0] - b[0]), penuh = tahap() > 1 ? 3 : tahap() > 0 ? 1 : 0;
      susun.forEach(([jauh, r], n) => {
        const x0 = r.x, z0 = r.z, d = r.d, ke = Math.hypot(d.x - r.x, d.z - r.z);
        if (ke > 4) { r.x = d.x; r.z = d.z; } else { const k = 1 - Math.exp(-dt * 5); r.x += (d.x - r.x) * k; r.z += (d.z - r.z) * k; }
        const v = ke > 4 ? 0 : Math.hypot(r.x - x0, r.z - z0) / Math.max(dt, 1e-3); r.laju = lembut(r.laju, v > 0.12 ? Math.min(LARI, v) : 0, 7, dt); const belok = kecil(d.yaw - r.ry); r.ry += belok * (1 - Math.exp(-dt * 7));
        r.kump.position.set(r.x, 0, r.z); r.kump.rotation.y = r.ry;
        const a = r.av, atas = d.duduk ? 1.42 : 1.86; r.tunda += dt; r.cakap = Math.max(0, (r.cakap || 0) - dt);
        if (a) {
          const dekat = n < penuh && jauh < 9; if (dekat !== r.dekat) { r.dekat = dekat; a.ringan(!dekat); }
          a.R.sandaran = lokasi !== 'lobi-baharu'; a.R.payung = payung; if (d.duduk) a.R.aksi = 'duduk'; else if (a.R.aksi === 'duduk') a.R.aksi = null; a.R.tari = d.duduk || r.laju > 0.3 ? null : d.tari || (r.lambai > 0 ? 'lambai' : null); if (r.lambai > 0) r.lambai -= dt;
          if (dekat || (bingkai + n) % 3 === 0) { a.kemas(Math.min(r.tunda, 0.12), t, { laju: d.duduk ? 0 : r.laju, belok, bercakap: r.cakap ? 1 : 0 }); r.tunda = 0; }
          r.kump.visible = kamera.position.distanceTo(r.kump.position) > 0.9 && (!papar || papar(r));
        }
        hadap(r.nama, r.x, atas + 0.1, r.z); r.nama.visible = jauh < 14 && (!papar || papar(r)); if (r.kata) { if ((r.kataT -= dt) <= 0) { buangLabel(r.kata); r.kata = null; } else hadap(r.kata, r.x, atas + 0.2 + r.kata.userData.t / 2, r.z); }
      });
      if (gSaya) { if ((hSaya -= dt) <= 0) { buangLabel(gSaya); gSaya = null; } else { hadap(gSaya, p.x, (p.duduk ? 1.45 : 1.85) + gSaya.userData.t / 2, p.z); } }
    },
    senarai: () => [...rakan.entries()].map(([id, r]) => ({ id, nama: r.d.nama, kod: r.kod, x: +r.x.toFixed(2), z: +r.z.toFixed(2), sedia: !!r.av, dekat: !!r.dekat, aksi: r.av?.R.aksi || r.av?.R.tari || null, laju: +r.laju.toFixed(2), kata: !!r.kata })), bersambung: () => !!net, reaksi(jenis, kepada) { net?.emit('reaksi', kepada ? { jenis, kepada } : { jenis }); },
  };
}
