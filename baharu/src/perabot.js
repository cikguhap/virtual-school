// Perabot lobi yang sama kedudukannya dalam semua gaya: pasu, bangku, meja peta dan had pergerakan.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bahan, cahaya, jejaring, kotak, papan, warnaBilik } from './alat.js';

const PI = Math.PI, MEJA = { x: 0, z: -1.6, t: 0.86, r: 1.2, k: 1.03 / 8.1, dz: 0.42 };   // k: skala lobi kepada peta; dz: titik pusat lengkung gerbang di atas meja

/** Kawasan boleh dijejak: segi empat dibatasi lengkung gerbang di utara. */
export function BATAS(o) { o.x = Math.max(-7.4, Math.min(7.4, o.x)); o.z = Math.min(5.1, o.z); const dz = o.z - 1; if (dz < 0) { const r = Math.hypot(o.x, dz); if (r > 7.85) { o.x *= 7.85 / r; o.z = 1 + dz * 7.85 / r; } } }
export const tepiGerbang = (pintu) => pintu.flatMap((p) => [-1.12, 1.12].map((e) => ({ x: p.x + Math.cos(p.a) * e, z: p.z + Math.sin(p.a) * e, r: 0.2 })));

// ---------- Meja peta ----------
const K = (w, h, d, x = 0, y = 0, z = 0) => new T.BoxGeometry(w, h, d).translate(x, y + h / 2, z), S = (r, h, x = 0, y = 0, z = 0, n = 20) => new T.CylinderGeometry(r, r, h, n).translate(x, y + h / 2, z);
const BENTUK = {
  pbs: () => [[K(0.24, 0.1, 0.13)], [K(0.27, 0.018, 0.16, 0, 0.1), ...[-0.08, 0, 0.08].map((x) => K(0.045, 0.075, 0.02, x, 0, 0.072))]],
  erph: () => [[K(0.24, 0.03, 0.16), K(0.03, 0.05, 0.03, 0, 0.03, -0.04)], [K(0.17, 0.1, 0.01, 0, 0.07, -0.04), new T.BoxGeometry(0.08, 0.07, 0.01).rotateY(0.6).translate(-0.12, 0.08, 0.01), new T.BoxGeometry(0.08, 0.07, 0.01).rotateY(-0.6).translate(0.12, 0.08, 0.01)]],
  disiplin: () => [[K(0.14, 0.14, 0.14, -0.06), K(0.1, 0.08, 0.1, 0.09)], [K(0.16, 0.018, 0.16, -0.06, 0.14), K(0.12, 0.016, 0.12, 0.09, 0.08)]],
  matematik: () => [[K(0.1, 0.11, 0.1, -0.065), K(0.1, 0.15, 0.1, 0.065)], [new T.ConeGeometry(0.075, 0.06, 4).rotateY(PI / 4).translate(-0.065, 0.14, 0), new T.ConeGeometry(0.075, 0.06, 4).rotateY(PI / 4).translate(0.065, 0.18, 0)]],
  'masa-nyata': () => [[S(0.11, 0.02), new T.SphereGeometry(0.095, 24, 12, 0, PI * 2, 0, PI / 2).translate(0, 0.02, 0)], [S(0.006, 0.1, 0, 0.1, 0, 6)]],
  pentadbir: () => [[K(0.09, 0.17, 0.09), K(0.18, 0.03, 0.13)], [new T.ConeGeometry(0.08, 0.06, 4).rotateY(PI / 4).translate(0, 0.2, 0)]],
};
function cantum(isi) {          // [[geometri, warna]] -> satu mesh berwarna bucu
  return mergeGeometries(isi.map(([g, w]) => { const h = g.index ? g.toNonIndexed() : g, n = h.attributes.position.count, c = new T.Color(w), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); h.setAttribute('color', new T.BufferAttribute(a, 3)); return h; }));
}
/** Meja dengan model kecil setiap bilik pada arah gerbang sebenar dan penanda kedudukan pengguna. */
export function mejaPeta(s, bilik, pintu, { badan, atas, garis, tulis, model }) {
  const g = new T.Group(), { t, r, k, dz } = MEJA; g.position.set(MEJA.x, 0, MEJA.z); s.add(g);
  g.add(jejaring(new T.LatheGeometry([[0, 0], [0.62, 0], [0.62, 0.05], [0.5, 0.09], [0.3, 0.2], [0.26, 0.45], [0.36, 0.66], [0.7, t - 0.1], [r, t - 0.07], [r + 0.03, t - 0.03], [r, t], [r - 0.07, t + 0.004], [0, t + 0.004]].map((p) => new T.Vector2(...p)), 56), badan));
  const muka = jejaring(new T.CylinderGeometry(r - 0.08, r - 0.08, 0.02, 56), atas, 0, t + 0.004, 0); g.add(muka);
  const lis = jejaring(new T.TorusGeometry(r - 0.075, 0.008, 8, 80), cahaya(garis, 1.8), 0, t + 0.016, 0, false); lis.rotation.x = PI / 2; g.add(lis);
  const Y = t + 0.015, pejal = [], jalur = [];
  for (const p of pintu) {
    const x = Math.sin(p.a) * 8.1 * k, z = dz - Math.cos(p.a) * 8.1 * k, w = warnaBilik(p.bilik), [a, b] = (BENTUK[p.bilik.id] || BENTUK.pbs)();
    const tempat = (q) => q.rotateY(-p.a).translate(x, Y, z); a.forEach((q) => pejal.push([tempat(q), model])); b.forEach((q) => pejal.push([tempat(q), w]));
    jalur.push([new T.PlaneGeometry(0.016, 8.1 * k - 0.24).rotateX(-PI / 2).translate(0, 0, -(8.1 * k - 0.24) / 2 - 0.06).rotateY(-p.a).translate(0, Y + 0.003, dz), w]);
    const n = papan([[p.bilik.nama, 150, 0.52]], 0.35, 0.075, { latar: 'rgba(16,12,10,.82)' }); n.rotation.set(-0.35, -p.a * 0.7, 0, 'YXZ'); n.position.set(x * 1.02, Y + 0.27, z - 0.03); g.add(n);
  }
  g.add(jejaring(cantum(pejal), bahan({ vertexColors: true, roughness: 0.55 })), jejaring(cantum(jalur), new T.MeshBasicMaterial({ vertexColors: true }), 0, 0, 0, false));
  const tajuk = papan([['Peta Virtual School', 104, 0.36], ['Titik emas ialah kedudukan anda', 58, 0.76, 500]], 0.62, 0.16, { warna: tulis }); tajuk.rotation.x = -PI / 2; tajuk.position.set(0, Y + 0.004, 0.83); g.add(tajuk);
  const anda = new T.Group(); anda.add(jejaring(new T.ConeGeometry(0.022, 0.06, 16).rotateX(PI), cahaya('#ffc93c', 1.5), 0, 0.05, 0, false), jejaring(new T.SphereGeometry(0.024, 16, 12), cahaya('#ffc93c', 1.5), 0, 0.095, 0, false)); g.add(anda);
  const had = r - 0.13;
  return {
    x: MEJA.x, z: MEJA.z, halangan: { x: MEJA.x, z: MEJA.z, r: r + 0.02 },
    kemas(x, z, m) { let ax = x * k, az = dz + (z - 1) * k; const d = Math.hypot(ax, az); if (d > had) { ax *= had / d; az *= had / d; } anda.position.set(ax, Y + 0.01 + Math.abs(Math.sin(m * 2.4)) * 0.02, az); },
  };
}

// ---------- Pasu, bangku dan meja untuk gaya selain Pavilion Semporna ----------
export function kelengkapan(s, bilik, pintu, { pasu, kaki, tempat, alas, jalur, meja: temaMeja }) {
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
  const meja = mejaPeta(s, bilik, pintu, temaMeja); halangan.push(meja.halangan);
  return { halangan, kerusi, meja, mula: { x: 0, z: 3.5, ry: PI }, batas: BATAS, kameraBoleh: (x, y, z) => Math.abs(x) < 7.9 && z < 9 && y > 0.3 && y < 4.4 && (z > 1 || Math.hypot(x, z - 1) < 7.7) };
}
