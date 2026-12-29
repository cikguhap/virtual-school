// VERSI UJIAN: Pavilion Semporna dengan model yang dibina dalam headless Blender (aset/lobi-blender.glb).
// Kedudukan pintu, halangan, tempat duduk dan had kamera sama dengan semporna.js.
import * as T from 'three';
import { Water } from 'three/addons/objects/Water.js';
import { tekstur, hdri, bahan, cahaya, kayu, jejaring, kotak, banyak, rawak, papan, susunGerbang, pintuCahaya, pantulan, matahari, lampu, rata, labelBilik } from './alat.js';
import { tepiGerbang, ruang } from './perabot.js';
import { pokokPasu } from './pasu.js';
import { pusat, REPLIKA } from './pusat.js';
import { selat, lepa } from './alam-selat.js';
import { kubah } from './alam.js';
import { muatModel } from './model-blender.js';

const V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI;

export async function semporna(s, bilik, { ringan = false } = {}) {
  const env = await hdri('sunset'); s.environment = env; s.environmentIntensity = 0.62; s.fog = new T.FogExp2(new T.Color('#e3a98c').multiplyScalar(1.5), 0.0036);
  const surya = V(-0.42, 0.1, -1).normalize();
  s.add(kubah(await tekstur('h-senja.webp'), 1.5));
  const [cg, cgT, uk, air, MB] = await Promise.all([Promise.all([tekstur('h-papan.webp', { ulang: [5, 5], putar: PI / 2 }), tekstur('h-papan-n.webp', { ulang: [5, 5], putar: PI / 2, warna: false })]).then(([map, normalMap]) => bahan({ map, normalMap, roughness: 0.46 })), kayu('cengal', [0.3, 2], { roughness: 0.55 }), tekstur('ukiran.webp', { warna: false }), tekstur('air-n.webp', { warna: false }), muatModel(ringan)]);
  const wn = air.clone(); wn.repeat.set(1, 1); wn.needsUpdate = true;
  const laut = new Water(new T.PlaneGeometry(1400, 1400), { textureWidth: 512, textureHeight: 512, waterNormals: wn, sunDirection: surya, sunColor: '#ffb070', waterColor: '#0d4a50', distortionScale: 2.2, fog: true }); laut.material.uniforms.size.value = 2.4; laut.rotation.x = -PI / 2; laut.position.y = -1.3; laut.userData.gerak = (t) => { laut.material.uniforms.time.value = t * 0.55; }; s.add(laut); laut.name = 'laut';
  const surya_ = matahari(s, '#ffb676', 4.4, -12, 5.2, -17, 14); const isi = new T.DirectionalLight('#ffd9bd', 1.25); isi.position.set(4, 5, 9); s.add(isi);
  // Pelantar, tiang dan bumbung limas
  s.add(kotak(17, 0.22, 17, cg, 0, -0.11, -3)); const p = pantulan(new T.PlaneGeometry(17, 17), { kuat: 0.3, kabur: 0.022 }); p.position.z = -3; s.add(p); p.name = 'pantulan';
  const tg = []; for (const x of [-7.9, -2.7, 2.7, 7.9]) for (const z of [4.6, -10.8]) tg.push({ p: [x, 0, z] }); for (const x of [-7.9, 7.9]) for (const z of [-0.6, -5.7]) tg.push({ p: [x, 0, z] });
  s.add(MB.banyak('tiang', tg), MB.satu('bumbung'));
  // Siku berukir: dari setiap tiang ke arah rasuk di atasnya
  const sk = []; for (const { p: [x, , z] } of tg) { if (z > 4 || z < -10) { if (x > -7) sk.push({ p: [x, 0, z], r: [0, PI, 0] }); if (x < 7) sk.push({ p: [x, 0, z] }); } if (Math.abs(x) > 7) { if (z < 4) sk.push({ p: [x, 0, z], r: [0, -PI / 2, 0] }); if (z > -10) sk.push({ p: [x, 0, z], r: [0, PI / 2, 0] }); } } s.add(MB.banyak('siku', sk));
  // Ukiran tembus awan larat: dinding belakang, atas sisi dan susur tangan
  const uk1 = []; for (let i = 0; i < 8; i++) uk1.push({ p: [-6.9125 + i * 1.975, 3.45, -10.8], s: [1.975, 2.0, 1.5] }); for (const x of [-7.9, 7.9]) for (let i = 0; i < 15; i++) { const z = -10.193 + i * 1.0133; uk1.push({ p: [x, 3.79, z], r: [0, PI / 2, 0], s: [1.0133, 0.82, 1] }, { p: [x, 0.305, z], r: [0, PI / 2, 0], s: [1.0133, 1, 1] }); } s.add(MB.banyak('ukiran', uk1, !ringan));
  const nama = new T.Group(), tn = papan([['Virtual School', 124, 0.34], ['SMK Bugaya II, Semporna', 60, 0.82, 500]], 4.7, 0.88, { warna: '#ffdf9f', terang: 1.35 }); tn.position.z = 0.055; nama.add(tn); nama.position.set(0, 4.65, -8.6); s.add(nama);
  const pintu = susunGerbang(s, bilik, {}, (g, b) => {
    g.add(MB.satu('gerbang')); const mk = MB.satu('mahkota'); mk.position.y = 3.07; g.add(mk);
    const t = labelBilik(b, { warna: '#ffe3ad', terang: 1.25 }); t.position.set(0, 2.6, 0.058); t.scale.setScalar(0.86); g.add(t);
    const c = pintuCahaya(new T.PlaneGeometry(1.96, 2.35), b.jenis === 'akan-datang' ? '#8d95a0' : b.warna, b.jenis === 'akan-datang' ? 0.3 : 0.95); c.position.y = 1.18; g.add(c);
    for (const x of [-1.32, 1.32]) { const l = MB.satu('tanglung', false); l.position.set(x, 2.35, 0.1); g.add(l, jejaring(new T.CylinderGeometry(0.075, 0.075, 0.2, 12), cahaya('#ffc67d', 2.6), x, 2.35, 0.1, false), kotak(0.012, 0.3, 0.012, cgT, x, 2.8, 0.1, false)); }
  });
  for (const x of [-4, 0, 4]) lampu(s, '#ffb268', 20, x, 3.2, -4.5, 9);
  const alam = await selat(s, ringan);
  // Pasu dan bangku tepi; kedudukan sama digunakan untuk perlanggaran dan tempat duduk
  const halangan = [], kerusi = [];
  for (const d of [-1, 1]) {
    for (const z of [-0.75, 4.3]) { const q = pokokPasu(d + 9 + z, 1.2, '#5a3522'), pb = MB.satu('pasu'), pl = q.children[0].children[0]; pb.traverse((o) => { if (o.isMesh) o.material = MB.seramik; }); q.children[0].remove(pl); q.children[0].add(pb); q.position.set(d * 7, 0, z); s.add(q); halangan.push({ x: d * 7, z, r: 0.42 }); }
    const k = MB.satu('bangku');
    k.position.set(d * 7.05, 0, 1.75); k.rotation.y = -d * PI / 2; s.add(k);
    for (let i = 0; i < 6; i++) halangan.push({ x: d * 7.05, z: 0.4 + i * 0.54, r: 0.34 });
    for (const z of [1.1, 2.4]) kerusi.push({ x: d * 7.02, z, ry: -d * PI / 2, keluar: { x: d * 6.1, z } });
  }
  halangan.push(...tepiGerbang(pintu));
  const meja = pusat(s, { badan: cgT, garis: '#ffc67d', holo: '#7fe6ff', tinggi: 2.87, skala: 0.86, replika: REPLIKA.semporna(lepa(0)) }); halangan.push(meja.halangan); meja.g.remove(meja.g.children[0]); meja.g.add(MB.satu('pentas'));
  for (const { p: [x, , z] } of tg) halangan.push({ x, z, r: 0.2 });
  // Laut ringan untuk telefon perlahan: peta normal bergerak dan pantulan langit, tanpa lukisan cermin
  const wm = air.clone(); wm.repeat.set(260, 260); wm.needsUpdate = true; const lautRingan = rata(jejaring(new T.PlaneGeometry(1400, 1400), bahan({ color: '#1b4a55', roughness: 0.16, metalness: 0.35, normalMap: wm, normalScale: new T.Vector2(0.55, 0.55) }), 0, -1.3, 0, false)); lautRingan.visible = false; lautRingan.userData.gerak = (t) => wm.offset.set(t * 0.012, t * 0.02); s.add(lautRingan);
  const lampuKecil = s.children.filter((o) => o.isPointLight);
  return {
    bloom: [0.28, 0.7, 0.98], dedahan: 0.6, cat: 0.2, isi: ['#ffe2c9', 3.4, 1.9], pintu, halangan, kerusi, laut, lautRingan, pantulan: p, matahari: surya_, lampuKecil, mula: { x: 0, z: 3.5, ry: PI },
    meja, alam, ehap: { badan: '#f5ead8', aksen: '#ffb14e' }, ...ruang({ x: 7.62, z0: -11.2, z1: 5.25 }, { x: 10.5, z0: -14.5, z1: 10.5, y: 3.9, rendah: 3.3 }),
  };
}
