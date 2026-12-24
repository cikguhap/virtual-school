// Atrium Cahaya Siang: atrium kayu dan kaca pada waktu pagi.
import * as T from 'three';
import { tekstur, hdri, bahan, cahaya, kayu, jejaring, kotak, banyak, papan, susunGerbang, pintuCahaya, pantulan, pokokPasu, pokok, matahari, rata, labelBilik, warnaBilik } from './alat.js';
import { kelengkapan } from './perabot.js';

const PI = Math.PI;

export async function atrium(s, bilik) {
  const env = await hdri('park'); s.environment = env; s.environmentIntensity = 0.2; s.background = env; s.backgroundIntensity = 1.3; s.backgroundBlurriness = 0.04; s.fog = new T.Fog('#dfe9ee', 22, 70);
  const [oak, oakH, ter] = await Promise.all([kayu('oak', [1, 2]), kayu('oak', [0.25, 3]), tekstur('teraso.webp', { ulang: [7, 9] })]);
  s.add(rata(jejaring(new T.PlaneGeometry(18, 24), bahan({ map: ter, roughness: 0.42 }), 0, 0, -3)));
  const p = pantulan(new T.PlaneGeometry(18, 24), { kuat: 0.42, kabur: 0.016 }); p.position.z = -3; s.add(p);
  s.add(rata(jejaring(new T.PlaneGeometry(160, 160), bahan({ color: '#5f7d45', roughness: 1 }), 0, -0.06, 0)));
  const surya = matahari(s, '#ffe9c8', 4.4, -11, 15, 5); s.add(new T.HemisphereLight('#fff6e8', '#d2b48c', 1.9));
  // Rangka portal glulam: tiang dan rasuk bumbung
  const tiang = [], rasuk = [], kaca = bahan({ color: '#dcecf2', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.13 }), bingkai = bahan({ color: '#30353a', roughness: 0.45, metalness: 0.6 });
  for (let z = 7; z >= -14; z -= 3) for (const d of [-1, 1]) { tiang.push({ p: [d * 8.6, 2.5, z] }); rasuk.push({ p: [d * 4.4, 6.15, z], r: [0, 0, -d * 0.29] }); }
  s.add(banyak(new T.BoxGeometry(0.42, 5.2, 0.26), oakH, tiang), banyak(new T.BoxGeometry(9.2, 0.46, 0.26), oak, rasuk));
  const gulung = []; for (const d of [-1, 1]) for (let i = 0; i < 7; i++) gulung.push({ p: [d * (0.7 + i * 1.32), 7.55 - (0.7 + i * 1.32) * 0.298, -3.5] });
  s.add(banyak(new T.BoxGeometry(0.1, 0.16, 21.4), oakH, gulung), kotak(0.3, 0.5, 21.6, oak, 0, 7.45, -3.5));
  for (const d of [-1, 1]) {
    s.add(kotak(0.05, 5, 21, kaca, d * 8.62, 2.5, -3.5, false));
    const m = []; for (let z = 5.5; z >= -14; z -= 1) m.push({ p: [d * 8.62, 2.5, z] }); s.add(banyak(new T.BoxGeometry(0.06, 5, 0.05), bingkai, m), kotak(0.07, 0.07, 21, bingkai, d * 8.62, 3.3, -3.5));
  }
  const mb = []; for (let x = -8; x <= 8; x += 1.6) mb.push({ p: [x, 3.5, -14], s: [1, 1, 1] }); s.add(banyak(new T.BoxGeometry(0.07, 7, 0.07), bingkai, mb), kotak(17, 0.08, 0.08, bingkai, 0, 3.3, -14), kotak(17, 7, 0.04, kaca, 0, 3.5, -14.05, false));
  // Pokok di luar kaca
  for (const [x, z, k] of [[-12, -2, 3], [-13, -9, 5], [12, -4, 7], [13, -11, 9], [-5, -19, 11], [2, -21, 13], [7, -18, 15]]) { const q = pokok(k, 5.6, 2.2, true); q.position.set(x, 0, z); q.scale.setScalar(1.35); s.add(q); }
  // Papan nama kayu tergantung
  const nama = new T.Group(); nama.add(kotak(6.2, 1.15, 0.16, oak)); const tn = papan([['Virtual School', 128, 0.34], ['SMK Bugaya II, Semporna', 60, 0.81, 500]], 5.6, 1.05, { warna: '#2a1c10' }); tn.position.z = 0.09; nama.add(tn, kotak(0.03, 1.5, 0.03, bingkai, -2.6, 1.3, 0), kotak(0.03, 1.5, 0.03, bingkai, 2.6, 1.3, 0)); nama.position.set(0, 4.75, -8.6); s.add(nama);
  const pintu = susunGerbang(s, bilik, {}, (g, b) => {
    g.add(kotak(0.24, 3.1, 0.5, oakH, -1.1, 1.55, 0), kotak(0.24, 3.1, 0.5, oakH, 1.1, 1.55, 0), kotak(2.44, 0.66, 0.5, oak, 0, 3.42, 0));
    const c = pintuCahaya(new T.PlaneGeometry(1.96, 3.06), warnaBilik(b), 0.72); c.position.y = 1.55; g.add(c);
    const t = labelBilik(b, { warna: '#23170c' }); t.position.set(0, 3.42, 0.26); g.add(t, kotak(1.96, 0.03, 0.04, cahaya(warnaBilik(b), 2), 0, 3.07, 0.2, false));
  });
  const hijau = bahan({ color: '#5c7a6f', roughness: 0.95 });
  const lengkap = kelengkapan(s, bilik, pintu, {
    pasu: (b) => pokokPasu(b, 1.35), kaki: oakH, tempat: hijau, alas: 0.12, meja: { badan: oak, atas: bahan({ color: '#efe6d6', roughness: 0.6 }), garis: '#ffcf87', tulis: '#2a1c10', model: '#f4ead9' },
  });
  return { bloom: [0.18, 0.5, 1], dedahan: 0.82, cat: 0.12, isi: ['#fff1dd', 1.5], pintu, ...lengkap, pantulan: p, matahari: surya, lampuKecil: [], ehap: { badan: '#f6f1e8', aksen: '#ff9d3c' } };
}
