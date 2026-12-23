// Pavilion Semporna: pavilion kayu berukir di atas laut pada waktu senja.
import * as T from 'three';
import { Water } from 'three/addons/objects/Water.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { tekstur, hdri, bahan, cahaya, kayu, jejaring, kotak, banyak, rawak, papan, susunGerbang, pintuCahaya, pantulan, pokokPasu, kelapa } from './alat.js';

const NOTA = { pbs: 'Peperiksaan dan pentaksiran', erph: 'Rancangan pengajaran', disiplin: 'Disiplin dan pengawas' };
const V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI;
const rata = (g) => { g.rotation.x = -PI / 2; return g; };
function matahari(s, warna, kuat, x, y, z, r = 13) {
  const m = new T.DirectionalLight(warna, kuat); m.position.set(x, y, z); m.castShadow = true;
  Object.assign(m.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 60 }); m.shadow.mapSize.set(2048, 2048); m.shadow.bias = -0.0004; m.shadow.normalBias = 0.03; m.shadow.radius = 5;
  s.add(m, m.target); return m;
}
const lampu = (s, w, k, x, y, z, j = 9) => { const l = new T.PointLight(w, k, j, 1.8); l.position.set(x, y, z); s.add(l); return l; };
const nota = (b) => (b.jenis === 'akan-datang' ? 'Akan datang' : b.pilihan?.length ? b.pilihan.map((p) => p.nama).join(' · ') : NOTA[b.id] || 'Masuk');
const labelBilik = (b, o) => papan([[b.nama, 118, 0.38], [nota(b), 60, 0.76, 500]], 2, 0.5, o);

export async function semporna(s, bilik) {
  const env = await hdri('sunset'); s.environment = env; s.environmentIntensity = 0.62; s.fog = new T.FogExp2('#e2a27c', 0.0042);
  const surya = V(-0.42, 0.1, -1).normalize();
  const langit = new Sky(); langit.scale.setScalar(900); Object.assign(langit.material.uniforms.turbidity, { value: 5 }); langit.material.uniforms.rayleigh.value = 2.6; langit.material.uniforms.mieCoefficient.value = 0.004; langit.material.uniforms.mieDirectionalG.value = 0.86; langit.material.uniforms.sunPosition.value.copy(surya); s.add(langit);
  const [cg, cgT, uk, air] = await Promise.all([kayu('cengal', [6, 5], { roughness: 0.42 }), kayu('cengal', [0.3, 2], { roughness: 0.55 }), tekstur('ukiran.webp', { warna: false }), tekstur('air-n.webp', { warna: false })]);
  const wn = air.clone(); wn.repeat.set(1, 1); wn.needsUpdate = true;
  const laut = new Water(new T.PlaneGeometry(1400, 1400), { textureWidth: 512, textureHeight: 512, waterNormals: wn, sunDirection: surya, sunColor: '#ffb070', waterColor: '#0b3a44', distortionScale: 2.2, fog: true }); laut.material.uniforms.size.value = 2.4; laut.rotation.x = -PI / 2; laut.position.y = -1.3; laut.userData.gerak = (t) => { laut.material.uniforms.time.value = t * 0.55; }; s.add(laut); laut.name = 'laut';
  const surya_ = matahari(s, '#ffb676', 4.4, -12, 5.2, -17, 14); const isi = new T.DirectionalLight('#ffd9bd', 1.25); isi.position.set(4, 5, 9); s.add(isi);
  // Pulau batu kapur di ufuk
  const r = rawak(21), batu = bahan({ color: '#4c5248', roughness: 1, flatShading: false });
  for (const [x, z, w, h] of [[2, -170, 34, 26], [40, -150, 40, 20], [70, -170, 52, 38], [100, -160, 30, 17], [-95, -190, 60, 22], [-128, -170, 34, 13]]) {
    const g = new T.SphereGeometry(1, 48, 28, 0, PI * 2, 0, PI / 2), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const X = a.getX(i), Y = a.getY(i), Z = a.getZ(i), n = Math.sin(X * 7 + x) * 0.13 + Math.sin(X * 15 + Z * 9) * 0.07 + Math.sin(X * 31 + Y * 13 + z) * 0.035; a.setXYZ(i, X * (1 + n * 0.4), Math.pow(Y, 0.72) * (1 + n * 1.5), Z); } g.computeVertexNormals(); const j = jejaring(g, batu, x, -1.5, z, false); j.scale.set(w / 2, h, w / 3); s.add(j);
  }
  // Pelantar, tiang dan bumbung limas
  s.add(kotak(17, 0.22, 17, cg, 0, -0.11, -3)); const p = pantulan(new T.PlaneGeometry(17, 17), { kuat: 0.3, kabur: 0.022 }); p.position.z = -3; s.add(p); p.name = 'pantulan';
  const tg = []; for (const x of [-7.9, -2.7, 2.7, 7.9]) for (const z of [4.6, -10.8]) tg.push({ p: [x, 1.4, z] }); for (const x of [-7.9, 7.9]) for (const z of [-0.6, -5.7]) tg.push({ p: [x, 1.4, z] }); s.add(banyak(new T.CylinderGeometry(0.17, 0.2, 5.6, 20), cgT, tg));
  for (const z of [4.6, -10.8]) s.add(kotak(16.6, 0.3, 0.22, cgT, 0, 4.15, z)); for (const x of [-7.9, 7.9]) s.add(kotak(0.22, 0.3, 15.6, cgT, x, 4.15, -3.1));
  const at = []; for (let i = -15; i <= 15; i++) for (const d of [-1, 1]) at.push({ p: [i * 0.57, 5.65, -3.1 + d * 4.4], r: [d * 0.36, 0, 0] }); s.add(banyak(new T.BoxGeometry(0.1, 0.16, 9.6), cgT, at)); for (const d of [-1, 1]) { const b = kotak(19, 0.06, 9.9, bahan({ color: '#5b3a26', roughness: 0.9 }), 0, 5.78, -3.1 + d * 4.4); b.rotation.x = d * 0.36; s.add(b); } s.add(kotak(19, 0.32, 0.3, cgT, 0, 7.2, -3.1));
  // Ukiran tembus sulur
  const ukir = (l, t, ul) => { const m = tekstur('ukiran.webp', { warna: false, ulang: [ul, 1] }); const b = bahan({ color: '#8a5230', roughness: 0.55, alphaTest: 0.45, side: T.DoubleSide }); m.then((x) => { b.alphaMap = x; b.needsUpdate = true; }); return jejaring(new T.PlaneGeometry(l, t), b); };
  const uz = ukir(15.8, 1.05, 15); uz.position.set(0, 3.45, -10.8); s.add(uz); for (const x of [-7.9, 7.9]) { const u = ukir(15.2, 1.05, 15); u.rotation.y = PI / 2; u.position.set(x, 3.45, -3.1); s.add(u); const v = ukir(15.2, 0.86, 18); v.rotation.y = PI / 2; v.position.set(x, 0.5, -3.1); s.add(v, kotak(0.12, 0.08, 15.4, cgT, x, 0.97, -3.1)); }
  const nama = new T.Group(); nama.add(kotak(5, 0.95, 0.12, cgT)); const tn = papan([['Virtual School', 124, 0.34], ['SMK Bugaya II, Semporna', 60, 0.82, 500]], 4.7, 0.88, { warna: '#ffdf9f', terang: 1.35 }); tn.position.z = 0.07; nama.add(tn); nama.position.set(0, 4.65, -8.6); s.add(nama);
  const pintu = susunGerbang(s, bilik, {}, (g, b) => {
    g.add(kotak(0.2, 2.9, 0.2, cgT, -1.08, 1.45, 0), kotak(0.2, 2.9, 0.2, cgT, 1.08, 1.45, 0), kotak(2.75, 0.18, 0.3, cgT, 0, 2.98, 0), kotak(2.3, 0.5, 0.12, cgT, 0, 2.6, 0));
    const t = labelBilik(b, { warna: '#ffe3ad', terang: 1.25 }); t.position.set(0, 2.6, 0.08); g.add(t); const u = ukir(2.3, 0.62, 3.6); u.position.set(0, 3.38, 0); g.add(u);
    const c = pintuCahaya(new T.PlaneGeometry(1.96, 2.35), b.jenis === 'akan-datang' ? '#8d95a0' : b.warna, b.jenis === 'akan-datang' ? 0.3 : 0.95); c.position.y = 1.18; g.add(c);
    for (const x of [-1.32, 1.32]) { g.add(jejaring(new T.SphereGeometry(0.13, 20, 14), cahaya('#ffc67d', 2.6), x, 2.35, 0.1, false), kotak(0.012, 0.5, 0.012, cgT, x, 2.72, 0.1, false)); }
  });
  for (const x of [-4, 0, 4]) lampu(s, '#ffb268', 20, x, 3.2, -4.5, 9);
  for (const [x, z, k] of [[-13, -13, 2], [-16, -8, 3], [14, -15, 4], [17, -9, 6]]) { const q = kelapa(k, 6.5 + k * 0.4); q.position.set(x, -1.6, z); q.rotation.y = k; s.add(q); const t = jejaring(new T.SphereGeometry(1, 32, 12, 0, PI * 2, 0, PI / 2), bahan({ color: '#cbb48a', roughness: 1 }), x, -1.75, z); t.scale.set(3.6, 0.9, 3); s.add(t); }
  // Pasu dan bangku tepi; kedudukan sama digunakan untuk perlanggaran dan tempat duduk
  const halangan = [], kerusi = [];
  for (const d of [-1, 1]) {
    for (const z of [-0.75, 4.3]) { const q = pokokPasu(d + 9 + z, 1.2, '#5a3522'); q.position.set(d * 7, 0, z); s.add(q); halangan.push({ x: d * 7, z, r: 0.42 }); }
    const k = new T.Group(); k.add(kotak(3, 0.09, 0.62, cg, 0, 0.375, 0), kotak(0.12, 0.33, 0.5, cgT, -1.2, 0.165, 0), kotak(0.12, 0.33, 0.5, cgT, 1.2, 0.165, 0), kotak(3, 0.07, 0.06, cgT, 0, 0.24, 0));
    k.position.set(d * 7.05, 0, 1.75); k.rotation.y = -d * PI / 2; s.add(k);
    for (let i = 0; i < 6; i++) halangan.push({ x: d * 7.05, z: 0.4 + i * 0.54, r: 0.34 });
    for (const z of [1.1, 2.4]) kerusi.push({ x: d * 7.02, z, ry: -d * PI / 2, keluar: { x: d * 6.1, z } });
  }
  for (const p of pintu) for (const e of [-1.08, 1.08]) halangan.push({ x: p.x + Math.cos(p.a) * e, z: p.z + Math.sin(p.a) * e, r: 0.2 });
  for (const x of [-2.7, 2.7]) halangan.push({ x, z: 4.6, r: 0.24 });
  // Laut ringan untuk telefon perlahan: peta normal bergerak dan pantulan langit, tanpa lukisan cermin
  const wm = air.clone(); wm.repeat.set(260, 260); wm.needsUpdate = true; const lautRingan = rata(jejaring(new T.PlaneGeometry(1400, 1400), bahan({ color: '#1b4a55', roughness: 0.16, metalness: 0.35, normalMap: wm, normalScale: new T.Vector2(0.55, 0.55) }), 0, -1.3, 0, false)); lautRingan.visible = false; lautRingan.userData.gerak = (t) => wm.offset.set(t * 0.012, t * 0.02); s.add(lautRingan);
  const lampuKecil = s.children.filter((o) => o.isPointLight);
  return {
    bloom: [0.28, 0.7, 0.98], dedahan: 0.6, cat: 0.2, isi: ['#ffe2c9', 3.4], pintu, halangan, kerusi, laut, lautRingan, pantulan: p, matahari: surya_, lampuKecil, mula: { x: 0, z: 3.5, ry: PI },
    /** Kawasan boleh dijejak: segi empat pelantar, dibatasi lengkung gerbang di utara. */
    batas(o) { o.x = Math.max(-7.4, Math.min(7.4, o.x)); o.z = Math.min(5.1, o.z); const dz = o.z - 1; if (dz < 0) { const r = Math.hypot(o.x, dz); if (r > 7.85) { o.x *= 7.85 / r; o.z = 1 + dz * 7.85 / r; } } },
    /** Kamera dibenarkan keluar sedikit di selatan, tetapi tidak di belakang gerbang atau bumbung. */
    kameraBoleh: (x, y, z) => Math.abs(x) < 7.7 && z < 10.5 && y > 0.3 && y < 3.9 && (z > 1 || Math.hypot(x, z - 1) < 7.7),
  };
}
