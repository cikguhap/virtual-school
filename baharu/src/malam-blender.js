// Kampus Malam dengan model headless Blender (aset/lobi-malam.glb): kampus moden selepas hujan, lantai basah memantulkan lampu.
// Kedudukan pintu, halangan, tempat duduk dan had kamera sama dengan malam.js.
import * as T from 'three';
import { tekstur, hdri, bahan, cahaya, jejaring, kotak, banyak, rawak, papan, susunGerbang, pintuCahaya, pantulan, matahari, lampu, rata, labelBilik, warnaBilik } from './alat.js';
import { pokokPasu } from './pasu.js';
import { kelengkapan } from './perabot.js';
import { REPLIKA } from './pusat.js';
import { muatModel } from './model-blender.js';
import { bandar } from './alam-bandar.js';

const PI = Math.PI;

export async function malam(s, bilik, { ringan = false } = {}) {
  s.environment = await hdri('night'); s.environmentIntensity = 0.55; s.fog = new T.FogExp2('#10182a', 0.0135);
  const [kon, konN, air, ting, asf, MB] = await Promise.all([tekstur('konkrit.webp', { ulang: [2, 1] }), tekstur('konkrit-n.webp', { ulang: [2, 1], warna: false }), tekstur('air-n.webp', { warna: false }), tekstur('tingkap.webp', { ulang: [1, 1] }), tekstur('konkrit-n.webp', { ulang: [30, 30], warna: false }), muatModel(ringan, 'malam')]);
  // Lantai plaza: kepingan granit besar dengan sambungan nipis
  const gk = document.createElement('canvas'); gk.width = gk.height = 1024; { const x = gk.getContext('2d'), q = rawak(8); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 58 + q() * 26; x.fillStyle = `rgb(${v},${v + 3},${v + 9})`; x.fillRect(i * 256, j * 256, 256, 256); } for (let i = 0; i < 26000; i++) { const v = q(); x.fillStyle = v < 0.5 ? `rgba(12,14,18,${q() * 0.5})` : `rgba(190,200,215,${q() * 0.32})`; x.fillRect(q() * 1024, q() * 1024, 1 + q() * 2.4, 1 + q() * 2.4); } x.fillStyle = '#0b0d11'; for (let i = 0; i < 4; i++) { x.fillRect(i * 256 - 2, 0, 5, 1024); x.fillRect(0, i * 256 - 2, 1024, 5); } } const granit = new T.CanvasTexture(gk); granit.colorSpace = T.SRGBColorSpace; granit.wrapS = granit.wrapT = T.RepeatWrapping; granit.repeat.set(190 / 4.8, 190 / 4.8); granit.anisotropy = 8;
  const lantai = bahan({ map: granit, color: '#8e949e', normalMap: asf, normalScale: new T.Vector2(0.25, 0.25), roughness: 0.42 }), alam = await bandar(s, { lantai, ting, ringan, tenangKilat: matchMedia('(prefers-reduced-motion: reduce)').matches }); s.add(rata(jejaring(new T.PlaneGeometry(190, 190), lantai, 0, 0, 0)));
  const p = pantulan(new T.PlaneGeometry(44, 44), { kuat: 0.95, kabur: 0.02, riak: 0.022, riakPeta: air, saiz: 768 }); s.add(p);
  const surya = matahari(s, '#9db8ff', 0.7, 8, 14, 6);
  const konkrit = bahan({ map: kon, normalMap: konN, color: '#8d929b', roughness: 0.75 }), hitam = bahan({ color: '#14171c', roughness: 0.35, metalness: 0.7 }), kaca = bahan({ color: '#0b1220', roughness: 0.08, metalness: 0.85 });
  const r = rawak(11);
  // Bangunan sekolah: bumbung julur nipis, dinding kaca bercahaya hangat
  const kd = document.createElement('canvas'); kd.width = 1024; kd.height = 256; const kx = kd.getContext('2d'), kg0 = kx.createLinearGradient(0, 0, 0, 256); kg0.addColorStop(0, '#ffcf8c'); kg0.addColorStop(0.5, '#a8672c'); kg0.addColorStop(1, '#3b2211'); kx.fillStyle = kg0; kx.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 26; i++) { kx.fillStyle = `rgba(20,11,5,${0.35 + r() * 0.4})`; const x = r() * 1000, w = 16 + r() * 60; if (i % 3) { for (let y = 60; y < 250; y += 38) kx.fillRect(x, y, w, 24); } else kx.fillRect(x, 170, w * 1.6, 86); }
  const kt = new T.CanvasTexture(kd); kt.colorSpace = T.SRGBColorSpace; const dalam = kotak(23, 5, 0.2, new T.MeshBasicMaterial({ map: kt, color: '#b8a898' }), 0, 2.6, -2.6, false);
  const B = new T.Group(); B.add(MB.satu('bangunan'), kotak(24, 0.05, 0.06, cahaya('#ffd9a0', 3), 0, 5.3, 3.73, false), dalam);
  B.add(banyak(new T.CylinderGeometry(0.16, 0.16, 0.03, 20), cahaya('#ffe2b5', 4), Array.from({ length: 11 }, (_, i) => ({ p: [-10 + i * 2, 5.21, 2] })), false));
  const tn = papan([['VIRTUAL SCHOOL', 118, 0.36, 800], ['SMK Bugaya II', 62, 0.76, 500]], 6.4, 1.25, { terang: 2.4 }); tn.position.set(0, 6.55, 3.1); tn.layers.set(1); B.add(tn); B.position.z = -13.5; s.add(B);
  for (const x of [-7, 0, 7]) lampu(s, '#ffbf78', 38, x, 4.4, -11, 13);
  // Gerbang: bingkai logam hitam dengan garis cahaya
  const pintu = susunGerbang(s, bilik, {}, (g, b) => {
    g.add(MB.satu('gerbang'));
    const n = cahaya(warnaBilik(b), 3.4); for (const x of [-1.05, 1.05]) g.add(kotak(0.035, 3.3, 0.035, n, x, 1.72, 0.34, false)); g.add(kotak(2.13, 0.035, 0.035, n, 0, 3.38, 0.34, false));
    const c = pintuCahaya(new T.PlaneGeometry(2.1, 3.3), warnaBilik(b), 0.34); c.position.set(0, 1.75, -0.1); g.add(c);
    const t = labelBilik(b, { terang: 1.9 }); t.position.set(0, 3.95, 0.3); t.scale.setScalar(0.95); g.add(t);
  });
  const tiang = [];
  for (const d of [-1, 1]) {
    for (const z of [4.4, -0.2]) { const tl = MB.satu('tiang'); tl.position.set(d * 7.55, 0, z); s.add(tl, kotak(0.12, 1.08, 0.12, cahaya('#ffe0b0', 3.4), d * 7.55, 2.88, z, false)); tiang.push({ x: d * 7.55, z, r: 0.1 }); }
    lampu(s, '#ffd19a', 20, d * 7, 2.9, 2.2, 10);
    { const bk = MB.satu('bekas'); bk.position.set(d * 8.75, 0, 0.4); s.add(bk); } for (let i = 0; i < 5; i++) { const q = pokokPasu(i + d + 5, 1.1); q.children[0].visible = false; q.position.set(d * 8.75, 0.1, -2.4 + i * 1.4); s.add(q); }
  }
  lampu(s, '#ffe3c2', 16, 1.8, 3, 3.6, 8); lampu(s, '#7fa8ff', 12, -3, 2.6, 1.5, 7);
  const lengkap = kelengkapan(s, bilik, pintu, {
    lantai: { x: 13, z0: -10.3, z1: 13.8 }, kamera: { x: 15, z0: -10.5, z1: 15.2 }, pasu: null, kaki: hitam, tempat: konkrit, alas: 0.08, jalur: '#ffd9a0', pusat: { badan: hitam, garis: '#ffd08a', holo: '#8fd0ff', tinggi: 2.45, replika: REPLIKA.malam(alam.M, alam.muka) },
  });
  // Bangku dan pentas tengah: ganti bentuk kotak dengan model; kedudukan dan halangan daripada kelengkapan() kekal
  for (const o of s.children.filter((o) => o.isGroup && Math.abs(Math.abs(o.position.x) - 7.05) < 1e-3 && o.position.z === 1.75)) { o.clear(); o.add(MB.satu('bangku'), kotak(2.6, 0.018, 0.12, cahaya('#ffd9a0', 2.2), 0, 0.312, 0, false)); }
  const pt = lengkap.meja.g; pt.remove(pt.children[0]); pt.add(MB.satu('pentas'));
  for (const d of [-1, 1]) for (let i = 0; i < 9; i++) tiang.push({ x: d * 8.75, z: -2.35 + i * 0.69, r: 0.85 });      // bekas tanaman
  lengkap.halangan.push(...tiang, ...alam.tiang.filter(([x, z]) => Math.abs(x) < 14 && z < 15).map(([x, z]) => ({ x, z, r: 0.16 })));
  // Pantulan lantai basah berkurang apabila salji menutup lantai
  const kuat = p.material.uniforms.kuat.value; alam.terus(() => { p.material.uniforms.kuat.value = kuat * (0.55 + 0.45 * Math.min(1, alam.cuaca.hujan * 2)) * (1 - alam.tutupSalji.value * 0.8); });
  return { bloom: [0.42, 0.7, 0.95], dedahan: 1.0, cat: 0.3, isi: ['#ffe8d0', 1.6], pintu, ...lengkap, pantulan: p, matahari: surya, lampuKecil: s.children.filter((o) => o.isPointLight).reverse(), alam, ehap: { badan: '#dfe5ee', aksen: '#ffc36b' } };
}
