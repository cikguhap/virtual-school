// Perabot lobi yang sama kedudukannya dalam semua gaya: pasu, bangku, replika tengah dan had pergerakan.
import * as T from 'three';
import { cahaya, jejaring, kotak } from './alat.js';
import { pusat } from './pusat.js';

const PI = Math.PI;

/** Kawasan boleh dijejak: segi empat dibatasi lengkung gerbang di utara. */
export function BATAS(o) { o.x = Math.max(-7.4, Math.min(7.4, o.x)); o.z = Math.min(5.1, o.z); const dz = o.z - 1; if (dz < 0) { const r = Math.hypot(o.x, dz); if (r > 7.85) { o.x *= 7.85 / r; o.z = 1 + dz * 7.85 / r; } } }
export const tepiGerbang = (pintu) => pintu.flatMap((p) => [-1.12, 1.12].map((e) => ({ x: p.x + Math.cos(p.a) * e, z: p.z + Math.sin(p.a) * e, r: 0.2 })));

// ---------- Pasu, bangku dan replika untuk gaya selain Pavilion Semporna ----------
export function kelengkapan(s, bilik, pintu, { pasu, kaki, tempat, alas, jalur, pusat: tema }) {
  const halangan = tepiGerbang(pintu), kerusi = [];
  for (const d of [-1, 1]) {
    if (pasu) for (const z of [-0.75, 4.3]) { const q = pasu(Math.round(d + 9 + z)); q.position.set(d * 7, 0, z); s.add(q); halangan.push({ x: d * 7, z, r: 0.42 }); }
    // Bangku: permukaan duduk pada 0.42 m, sama dengan pose duduk avatar
    const g = new T.Group(), b = new T.Shape(), L = 1.5, D = 0.31, c = 0.12; b.moveTo(-L + c, -D); b.lineTo(L - c, -D); b.quadraticCurveTo(L, -D, L, -D + c); b.lineTo(L, D - c); b.quadraticCurveTo(L, D, L - c, D); b.lineTo(-L + c, D); b.quadraticCurveTo(-L, D, -L, D - c); b.lineTo(-L, -D + c); b.quadraticCurveTo(-L, -D, -L + c, -D);
    const kusyen = new T.ExtrudeGeometry(b, { depth: alas, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 8 }); kusyen.rotateX(-PI / 2).translate(0, 0.42 - alas - 0.025, 0);
    g.add(jejaring(kusyen, tempat), kotak(2.7, 0.42 - alas - 0.05, 0.44, kaki, 0, (0.42 - alas - 0.05) / 2, 0)); if (jalur) g.add(kotak(2.72, 0.018, 0.46, cahaya(jalur, 2.2), 0, 0.05, 0, false));
    g.position.set(d * 7.05, 0, 1.75); g.rotation.y = -d * PI / 2; s.add(g);
    for (let i = 0; i < 6; i++) halangan.push({ x: d * 7.05, z: 0.4 + i * 0.54, r: 0.34 });
    for (const z of [1.1, 2.4]) kerusi.push({ x: d * 7.02, z, ry: -d * PI / 2, keluar: { x: d * 6.1, z } });
  }
  const meja = pusat(s, tema); halangan.push(meja.halangan);
  return { halangan, kerusi, meja, mula: { x: 0, z: 3.5, ry: PI }, batas: BATAS, kameraBoleh: (x, y, z) => Math.abs(x) < 7.9 && z < 9 && y > 0.3 && y < 4.4 && (z > 1 || Math.hypot(x, z - 1) < 7.7) };
}
