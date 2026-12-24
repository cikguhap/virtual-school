// Kampus Malam: kampus moden selepas hujan, lantai basah memantulkan lampu.
import * as T from 'three';
import { tekstur, hdri, bahan, cahaya, jejaring, kotak, banyak, rawak, papan, susunGerbang, pintuCahaya, pantulan, pokokPasu, matahari, lampu, rata, labelBilik, warnaBilik } from './alat.js';
import { kelengkapan } from './perabot.js';

const PI = Math.PI;

export async function malam(s, bilik) {
  s.environment = await hdri('night'); s.environmentIntensity = 0.55; s.background = new T.Color('#070b14'); s.fog = new T.FogExp2('#0c1424', 0.022);
  const [kon, konN, air, ting, asf] = await Promise.all([tekstur('konkrit.webp', { ulang: [2, 1] }), tekstur('konkrit-n.webp', { ulang: [2, 1], warna: false }), tekstur('air-n.webp', { warna: false }), tekstur('tingkap.webp', { ulang: [1, 1] }), tekstur('konkrit-n.webp', { ulang: [14, 14], warna: false })]);
  s.add(rata(jejaring(new T.PlaneGeometry(90, 90), bahan({ color: '#1b1e24', normalMap: asf, roughness: 0.5 }), 0, 0, 0)));
  const p = pantulan(new T.PlaneGeometry(44, 44), { kuat: 0.95, kabur: 0.02, riak: 0.022, riakPeta: air, saiz: 768 }); s.add(p);
  const surya = matahari(s, '#9db8ff', 0.7, 8, 14, 6);
  const konkrit = bahan({ map: kon, normalMap: konN, color: '#8d929b', roughness: 0.75 }), hitam = bahan({ color: '#14171c', roughness: 0.35, metalness: 0.7 }), kaca = bahan({ color: '#0b1220', roughness: 0.08, metalness: 0.85 });
  // Latar bandar
  const r = rawak(11), m = bahan({ color: '#10141c', roughness: 0.5, metalness: 0.4, emissive: '#ffffff', emissiveMap: ting, emissiveIntensity: 1.5 });
  for (let i = 0; i < 46; i++) {
    const a = -PI * 0.5 + (r() - 0.5) * 3.6, d = 26 + r() * 30, w = 4 + r() * 5, h = 7 + r() * r() * 34, g = new T.BoxGeometry(w, h, w), u = g.attributes.uv;
    for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) * w / 7 + i * 0.13, u.getY(k) * h / 14 + i * 0.21);
    s.add(jejaring(g, m, Math.cos(a) * d, h / 2 - 0.2, Math.sin(a) * d, false));
  }
  // Bangunan sekolah: bumbung julur nipis, dinding kaca bercahaya hangat
  const kd = document.createElement('canvas'); kd.width = 1024; kd.height = 256; const kx = kd.getContext('2d'), kg0 = kx.createLinearGradient(0, 0, 0, 256); kg0.addColorStop(0, '#ffcf8c'); kg0.addColorStop(0.5, '#a8672c'); kg0.addColorStop(1, '#3b2211'); kx.fillStyle = kg0; kx.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 26; i++) { kx.fillStyle = `rgba(20,11,5,${0.35 + r() * 0.4})`; const x = r() * 1000, w = 16 + r() * 60; if (i % 3) { for (let y = 60; y < 250; y += 38) kx.fillRect(x, y, w, 24); } else kx.fillRect(x, 170, w * 1.6, 86); }
  const kt = new T.CanvasTexture(kd); kt.colorSpace = T.SRGBColorSpace; const dalam = kotak(23, 5, 0.2, new T.MeshBasicMaterial({ map: kt, color: '#b8a898' }), 0, 2.6, -2.6, false);
  const B = new T.Group(); B.add(kotak(24, 0.35, 7, konkrit, 0, 5.4, 0), kotak(24, 0.05, 0.06, cahaya('#ffd9a0', 3), 0, 5.2, 3.45, false), dalam);
  B.add(banyak(new T.BoxGeometry(0.3, 5.2, 0.5), konkrit, [-11, -6.6, -2.2, 2.2, 6.6, 11].map((x) => ({ p: [x, 2.6, 2.4] }))), banyak(new T.BoxGeometry(0.06, 5.2, 0.12), hitam, Array.from({ length: 28 }, (_, i) => ({ p: [-11.4 + i * 0.845, 2.6, 0.6] }))));
  B.add(banyak(new T.CylinderGeometry(0.16, 0.16, 0.03, 20), cahaya('#ffe2b5', 4), Array.from({ length: 11 }, (_, i) => ({ p: [-10 + i * 2, 5.21, 2] })), false));
  const tn = papan([['VIRTUAL SCHOOL', 118, 0.36, 800], ['SMK Bugaya II', 62, 0.76, 500]], 6.4, 1.25, { terang: 2.4 }); tn.position.set(0, 6.22, 3.1); tn.layers.set(1); B.add(tn); B.position.z = -13.5; s.add(B);
  for (const x of [-7, 0, 7]) lampu(s, '#ffbf78', 38, x, 4.4, -11, 13);
  // Gerbang: bingkai logam hitam dengan garis cahaya
  const pintu = susunGerbang(s, bilik, {}, (g, b) => {
    g.add(kotak(0.16, 3.5, 0.7, hitam, -1.15, 1.75, 0), kotak(0.16, 3.5, 0.7, hitam, 1.15, 1.75, 0), kotak(2.46, 0.16, 0.7, hitam, 0, 3.5, 0), kotak(2.9, 0.12, 1.3, hitam, 0, 0.06, 0));
    const n = cahaya(warnaBilik(b), 3.4); for (const x of [-1.05, 1.05]) g.add(kotak(0.035, 3.3, 0.035, n, x, 1.72, 0.34, false)); g.add(kotak(2.13, 0.035, 0.035, n, 0, 3.38, 0.34, false));
    const c = pintuCahaya(new T.PlaneGeometry(2.1, 3.3), warnaBilik(b), 0.34); c.position.set(0, 1.75, -0.1); g.add(c);
    const t = labelBilik(b, { terang: 1.9 }); t.position.set(0, 3.9, 0.36); g.add(t, kotak(2.3, 0.6, 0.06, hitam, 0, 3.9, 0.31, false));
  });
  const tiang = [];
  for (const d of [-1, 1]) {
    for (const z of [4.4, -0.2]) { s.add(kotak(0.09, 3.4, 0.09, hitam, d * 7.55, 1.7, z), kotak(0.09, 1.1, 0.1, cahaya('#ffe0b0', 3.4), d * 7.55, 2.9, z + 0.01, false)); tiang.push({ x: d * 7.55, z, r: 0.1 }); }
    lampu(s, '#ffd19a', 20, d * 7, 2.9, 2.2, 10);
    s.add(kotak(1.7, 0.6, 7, konkrit, d * 8.75, 0.3, 0.4)); for (let i = 0; i < 5; i++) { const q = pokokPasu(i + d + 5, 1.1); q.children[0].visible = false; q.position.set(d * 8.75, 0.1, -2.4 + i * 1.4); s.add(q); }
  }
  // Hujan renyai
  const N = 700, a = new Float32Array(N * 6); for (let i = 0; i < N; i++) { const x = (r() - 0.5) * 22, y = r() * 9, z = -14 + r() * 18; a.set([x, y, z, x + 0.01, y + 0.24, z], i * 6); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); const h = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#a9c2e6', transparent: true, opacity: 0.2 })); h.frustumCulled = false;
  h.userData.gerak = (t, dt) => { for (let i = 1; i < a.length; i += 6) { a[i] -= dt * 8; a[i + 3] -= dt * 8; if (a[i] < 0) { a[i] += 9; a[i + 3] += 9; } } g.attributes.position.needsUpdate = true; }; s.add(h);
  lampu(s, '#ffe3c2', 16, 1.8, 3, 3.6, 8); lampu(s, '#7fa8ff', 12, -3, 2.6, 1.5, 7);
  const lengkap = kelengkapan(s, bilik, pintu, {
    pasu: null, kaki: hitam, tempat: konkrit, alas: 0.08, jalur: '#ffd9a0', meja: { badan: hitam, atas: bahan({ color: '#1b222d', roughness: 0.3, metalness: 0.5 }), garis: '#ffd08a', tulis: '#ffffff', model: '#8f9bad' },
  });
  lengkap.halangan.push(...tiang); h.name = 'hujan';
  return { bloom: [0.42, 0.7, 0.95], dedahan: 1.0, cat: 0.3, isi: ['#ffe8d0', 1.6], pintu, ...lengkap, pantulan: p, matahari: surya, lampuKecil: s.children.filter((o) => o.isPointLight).reverse(), ehap: { badan: '#dfe5ee', aksen: '#ffc36b' } };
}
