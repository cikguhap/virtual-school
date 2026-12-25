// e-HAP: robot pembantu terapung di sekitar replika tengah. Tekan robot untuk bertanya.
import * as T from 'three';
import { bahan, cahaya, jejaring, papan } from './alat.js';
import { bunyi } from '../../src/bunyi.js';
import { LAZIM, jawab, jawabId, salamPertama } from './ehap-jawab.js';

const el = (i) => document.getElementById(i), lembut = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-dt * k)), kecil = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const RONDA = 2.15, HAD = 1.15;     // jejari laluan di sekeliling replika dan had sudut di sebelah selatan

export function badanRobot(tema) {
  const g = new T.Group(), kulit = new T.MeshPhysicalMaterial({ color: tema.badan, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15 }), hitam = new T.MeshPhysicalMaterial({ color: '#0a0e13', roughness: 0.12, clearcoat: 1 }), sendi = bahan({ color: '#3a4149', roughness: 0.4, metalness: 0.6 }), sinar = cahaya(tema.aksen, 1.7);
  const badan = new T.Group(); g.add(badan);
  badan.add(jejaring(new T.LatheGeometry([[0, 0], [0.05, 0.005], [0.12, 0.06], [0.175, 0.17], [0.19, 0.28], [0.165, 0.39], [0.1, 0.455], [0, 0.47]].map((p) => new T.Vector2(...p)), 48), kulit));
  const lis = jejaring(new T.TorusGeometry(0.181, 0.007, 8, 64), sinar, 0, 0.2, 0, false); lis.rotation.x = Math.PI / 2; badan.add(lis);
  const dada = jejaring(new T.CircleGeometry(0.035, 32), sinar, 0, 0.33, 0.186, false); dada.rotation.x = -0.13; badan.add(dada, jejaring(new T.CylinderGeometry(0.045, 0.06, 0.07, 24), sendi, 0, 0.48, 0));
  const kepala = new T.Group(); kepala.position.y = 0.66; badan.add(kepala);
  const tk = jejaring(new T.SphereGeometry(0.2, 48, 32), kulit); tk.scale.set(1.12, 0.86, 0.95); const muka = jejaring(new T.SphereGeometry(0.2, 48, 24, Math.PI * 0.18, Math.PI * 0.64, Math.PI * 0.3, Math.PI * 0.38), hitam, 0, 0, 0, false); muka.scale.set(1.135, 0.885, 1.0);
  const mata = [-1, 1].map((d) => { const m = jejaring(new T.CapsuleGeometry(0.015, 0.032, 6, 14), sinar, d * 0.068, 0.012, 0.186, false); m.rotation.y = d * 0.33; return m; });
  const mulut = jejaring(new T.TorusGeometry(0.03, 0.0045, 6, 20, Math.PI * 0.7), sinar, 0, -0.03, 0.196, false); mulut.rotation.z = Math.PI * 1.15; kepala.add(tk, muka, ...mata, mulut);
  for (const d of [-1, 1]) { const c = jejaring(new T.CylinderGeometry(0.05, 0.055, 0.035, 28), sendi, d * 0.222, 0, 0); c.rotation.z = Math.PI / 2; const o = jejaring(new T.TorusGeometry(0.036, 0.005, 8, 32), sinar, d * 0.241, 0, 0, false); o.rotation.y = Math.PI / 2; kepala.add(c, o); }
  const lengan = [-1, 1].map((d) => { const a = new T.Group(); a.position.set(d * 0.2, 0.36, 0); a.add(jejaring(new T.SphereGeometry(0.04, 20, 14), sendi)); const l = jejaring(new T.CapsuleGeometry(0.032, 0.13, 8, 18), kulit, 0, -0.115, 0); a.add(l, jejaring(new T.SphereGeometry(0.037, 20, 14), sendi, 0, -0.215, 0)); a.rotation.z = d * 0.28; badan.add(a); return a; });
  const gelang = jejaring(new T.RingGeometry(0.17, 0.2, 48), new T.MeshBasicMaterial({ color: tema.aksen, transparent: true, opacity: 0.5, depthWrite: false }), 0, 0.02, 0, false); gelang.rotation.x = -Math.PI / 2; gelang.renderOrder = 4; g.add(gelang);
  const nama = papan([['e-HAP', 150, 0.36], ['Tekan untuk bertanya', 70, 0.8, 500]], 0.62, 0.19, { terang: 1.25 }); g.add(nama);
  const kena = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 1.5, 10), new T.MeshBasicMaterial()); kena.position.y = 1; kena.visible = false; g.add(kena);
  return { g, badan, kepala, mata, lengan, gelang, nama, kena };
}

export function buatEhap(adegan, { tema, pusat, profil, versi, tenang, bilaBuka, bilaTutup }) {
  const B = badanRobot(tema); adegan.add(B.g);
  const halangan = { x: 0, z: 0, r: 0.3 }, R = { a: 0.75, arah: -1, rehat: 2, ry: 0, v: 0, kelip: 2, lambai: 0, sapa: false }; let berbual = false;
  const letak = () => { const x = pusat.x + Math.sin(R.a) * RONDA, z = pusat.z + Math.cos(R.a) * RONDA; B.g.position.set(x, 0, z); halangan.x = x; halangan.z = z; }; letak();

  // ---------- Panel soal jawab ----------
  const c = { peranan: profil.peranan, nama: (profil.nama || '').split(/\s+/).slice(0, 2).join(' '), versi }, log = el('ehap-log'), input = el('ehap-input'); let salam = false;
  const mesej = (t, saya) => { const p = document.createElement('p'); p.className = 'eh-msj ' + (saya ? 'eh-saya' : 'eh-robot'); p.textContent = t; log.append(p); log.scrollTop = log.scrollHeight; return p; };
  const balas = (t) => { const p = mesej('…'); p.classList.add('eh-taip'); setTimeout(() => { p.textContent = t; p.classList.remove('eh-taip'); log.scrollTop = Math.max(0, p.offsetTop - log.offsetTop - 60); bunyi.pilih(); }, tenang ? 0 : 350); };
  el('ehap-lazim').replaceChildren(...LAZIM.map((s) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.label; b.addEventListener('click', () => { bunyi.klik(); mesej(s.label, true); balas(jawabId(s.id, c)); }); return b; }));
  el('ehap-borang').addEventListener('submit', (e) => { e.preventDefault(); const t = input.value.trim().slice(0, 160); if (!t) return; input.value = ''; mesej(t, true); balas(jawab(t, c).teks); });
  function tutup() { if (!berbual) return; berbual = false; el('ehap').hidden = true; bunyi.tutup(); R.rehat = 1.5; bilaTutup(); }
  function buka() { if (berbual) return; berbual = true; R.lambai = 1.6; bunyi.buka(); el('ehap').hidden = false; if (!salam) { salam = true; mesej(salamPertama(c)); } if (matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true }); else el('ehap-tutup').focus({ preventScroll: true }); bilaBuka(); }
  el('ehap-tutup').addEventListener('click', tutup); el('ehap').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') tutup(); });

  return {
    halangan, kena: B.kena, buka, tutup, terbuka: () => berbual, tempat: B.g.position,
    kemas(dt, t, orang, kamera) {
      const dx = orang.x - B.g.position.x, dz = orang.z - B.g.position.z, d = Math.hypot(dx, dz), dekat = d < 2.4;
      if (dekat && !R.sapa) { R.sapa = true; R.lambai = 2; } else if (d > 4) R.sapa = false;
      let mahu = 0; if (!berbual && !dekat && !tenang) { if (R.rehat > 0) R.rehat -= dt; else { mahu = 0.42; if (Math.abs(R.a) > HAD && Math.sign(R.a) === R.arah) { R.arah *= -1; R.rehat = 2 + Math.random() * 3; } else if (Math.random() < dt * 0.07) R.rehat = 1.5 + Math.random() * 2; } }
      R.v = lembut(R.v, mahu, 3, dt); if (R.v > 0.002) { R.a += R.arah * R.v / RONDA * dt; letak(); }
      const hala = dekat || berbual ? Math.atan2(dx, dz) : R.v > 0.05 ? R.a + R.arah * Math.PI / 2 : R.a; R.ry += kecil(hala - R.ry) * (1 - Math.exp(-dt * 3.2)); B.badan.rotation.y = R.ry;
      const apung = tenang ? 0 : Math.sin(t * 1.7) * 0.025; B.badan.position.y = 0.62 + apung; B.badan.rotation.x = R.v * 0.22; B.kepala.rotation.set(-0.02 + Math.sin(t * 0.8) * 0.03 - R.v * 0.2, dekat ? 0 : Math.sin(t * 0.45) * 0.3, Math.sin(t * 0.6) * 0.04);
      if ((R.kelip -= dt) < 0) R.kelip = 2 + Math.random() * 3; const k = R.kelip < 0.14 ? Math.max(0.1, Math.abs(R.kelip - 0.07) / 0.07) : 1; B.mata.forEach((m) => { m.scale.y = k; });
      R.lambai = Math.max(0, R.lambai - dt); const w = Math.min(1, R.lambai * 3), an = B.lengan; an[1].rotation.z = lembut(an[1].rotation.z, w ? 2.5 + Math.sin(t * 11) * 0.28 : 0.28 + apung * 2, 9, dt); an[0].rotation.z = -0.28 - apung * 2; an[0].rotation.x = an[1].rotation.x = R.v * 0.6;
      B.gelang.material.opacity = 0.42 + Math.sin(t * 2.4) * 0.12; B.gelang.scale.setScalar(1 + Math.sin(t * 2.4) * 0.06);
      B.nama.position.y = 1.68 + apung; B.nama.rotation.y = Math.atan2(kamera.position.x - B.g.position.x, kamera.position.z - B.g.position.z); B.nama.visible = !berbual && kamera.position.distanceTo(B.g.position) < 7.5;
    },
  };
}
