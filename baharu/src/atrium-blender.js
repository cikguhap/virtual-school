// Atrium Cahaya Siang dengan model headless Blender (aset/lobi-atrium.glb): rumah kaca berangka kayu lamina.
// Kedudukan pintu, halangan, tempat duduk dan had kamera sama dengan atrium.js.
import * as T from 'three';
import { tekstur, bahan, cahaya, kayu, jejaring, kotak, banyak, papan, susunGerbang, pintuCahaya, pantulan, matahari, rata, labelBilik, warnaBilik } from './alat.js';
import { pokokPasu } from './pasu.js';
import { kelengkapan } from './perabot.js';
import { REPLIKA } from './pusat.js';
import { muatModel } from './model-blender.js';
import { hutan, persekitaran, UFUK } from './alam-hutan.js';

const PI = Math.PI;

export async function atrium(s, bilik, { R = null, ringan = false } = {}) {
  s.environment = persekitaran(); s.environmentIntensity = 0.42; s.background = UFUK; s.fog = new T.Fog(UFUK, 17, 92);
  const [oak, oakH, ter, MB] = await Promise.all([kayu('oak', [1, 2]), kayu('oak', [0.25, 3]), tekstur('teraso.webp', { ulang: [7, 9] }), muatModel(ringan, 'atrium')]);
  s.add(rata(jejaring(new T.PlaneGeometry(18, 24), bahan({ map: ter, roughness: 0.42 }), 0, 0, -3)));
  const p = pantulan(new T.PlaneGeometry(18, 24), { kuat: 0.42, kabur: 0.016 }); p.position.z = -3; s.add(p);
  const surya = matahari(s, '#ffe9c8', 4.4, -11, 15, 5); s.add(new T.HemisphereLight('#fff6e8', '#d2b48c', 1.9));
  // Rangka portal glulam: tiang dan rasuk bumbung
  const kaca = bahan({ color: '#dcecf2', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.1, depthWrite: false }), portal = [];
  for (let z = 7; z >= -14; z -= 3) portal.push({ p: [0, 0, z] });
  s.add(MB.banyak('portal', portal), MB.satu('rangka')); for (const d of [-1, 1]) s.add(kotak(0.03, 4.7, 21, kaca, d * 8.62, 2.6, -3.5, false)); s.add(kotak(17, 6.8, 0.03, kaca, 0, 3.6, -14.02, false));
  // Lampu gantung kuntum kayu
  const lt = [[-4.6, 5.0, 2.5], [4.6, 5.0, 2.5], [-4.6, 5.0, -3.5], [4.6, 5.0, -3.5]]; s.add(MB.banyak('lampu', lt.map((p) => ({ p }))), banyak(new T.SphereGeometry(0.13, 16, 12), cahaya('#ffe2b0', 1.7), lt.map((p) => ({ p })), false));
  const alam = await hutan(s, R, ringan);
  // Papan nama kayu tergantung
  const nama = MB.satu('nama'), tn = papan([['Virtual School', 128, 0.34], ['SMK Bugaya II, Semporna', 60, 0.81, 500]], 5.2, 0.98, { warna: '#2a1c10' }); tn.position.z = 0.056; nama.add(tn); nama.position.set(0, 4.75, -8.6); s.add(nama);
  const pintu = susunGerbang(s, bilik, {}, (g, b) => {
    g.add(MB.satu('gerbang'));
    const c = pintuCahaya(new T.PlaneGeometry(1.96, 3.06), warnaBilik(b), 0.72); c.position.y = 1.55; g.add(c);
    const t = labelBilik(b, { warna: '#23170c' }); t.position.set(0, 3.39, 0.176); t.scale.setScalar(0.86); g.add(t, kotak(1.96, 0.025, 0.04, cahaya(warnaBilik(b), 2), 0, 3.065, 0.17, false));
  });
  const lengkap = kelengkapan(s, bilik, pintu, {
    lantai: { x: 8.1, z0: -13.5, z1: 8.7 }, kamera: { x: 8.3, z0: -13.75, z1: 12 }, pasu: (b) => { const q = pokokPasu(b, 1.35), a = q.children[0]; a.remove(a.children[0]); a.add(MB.satu('pasu')); return q; }, kaki: oakH, tempat: oakH, alas: 0.12, pusat: { badan: oak, garis: '#ffcf87', holo: '#7fe0ff', tinggi: 2.28, replika: REPLIKA.atrium(alam.M, await tekstur('a-rumput-tanah.webp')) },
  });
  // Bangku dan pentas tengah: ganti bentuk kotak dengan model; kedudukan dan halangan daripada kelengkapan() kekal
  for (const o of s.children.filter((o) => o.isGroup && Math.abs(Math.abs(o.position.x) - 7.05) < 1e-3 && o.position.z === 1.75)) { o.clear(); o.add(MB.satu('bangku')); }
  const pt = lengkap.meja.g; pt.remove(pt.children[0]); pt.add(MB.satu('pentas'));
  return { bloom: [0.18, 0.5, 1], dedahan: 0.82, cat: 0.12, isi: ['#fff1dd', 1.5], pintu, ...lengkap, pantulan: p, matahari: surya, lampuKecil: [], alam, ehap: { badan: '#f6f1e8', aksen: '#ff9d3c' } };
}
