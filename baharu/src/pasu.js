// Tumbuhan pasu di ruang legar lobi: keladi, palma areca, ara dan paku sarang burung dalam pasu seramik.
import * as T from 'three';
import { tekstur, bahan, jejaring, rawak } from './alat.js';
import { Bina, rimbunan, roset } from './flora.js';

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), licin = T.MathUtils.smoothstep;
let mDaun = null, mKulit = null; const simpan = new Map();
/** Daun dalaman: bahan piawai (menerima cahaya persekitaran setiap tema) dengan cahaya yang menembusi helaian. */
export function bahanDaunDalam() {
  if (mDaun) return mDaun; mDaun = bahan({ vertexColors: true, side: T.DoubleSide, roughness: 0.46, alphaTest: 0.4, alphaToCoverage: true });
  const kosong = new T.DataTexture(new Uint8Array([60, 90, 40, 255]), 1, 1); kosong.needsUpdate = true; mDaun.map = mDaun.alphaMap = kosong;
  Promise.all([tekstur('h-daun.webp'), tekstur('h-daun-a.webp', { warna: false })]).then(([a, b]) => { mDaun.map = a; mDaun.alphaMap = b; mDaun.needsUpdate = true; });
  mDaun.onBeforeCompile = (x) => { x.fragmentShader = x.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;if(dot(normal,vViewPosition)<0.)normal=normalize(normal+normalize(vViewPosition)*.6);').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\n{float tb=pow(max(0.,dot(-normalize(vViewPosition),directionalLights[0].direction)*.5+.5),3.);reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(1.,1.05,.3)*tb*.22;}\n#endif'); };
  mDaun.customProgramCacheKey = () => 'daun-dalam'; return mDaun;
}
const kulit = () => { if (!mKulit) { mKulit = bahan({ vertexColors: true, roughness: 0.95, color: '#cdbfa8' }); tekstur('h-kulit.webp').then((t) => { mKulit.map = t; mKulit.needsUpdate = true; }); } return mKulit; };

function jenis(k, b) {
  const kunci = k + b; if (simpan.has(kunci)) return simpan.get(kunci); const r = rawak(b * 733 + 19), D = new Bina(), B = new Bina(); let d;
  if (k === 0) {                 // keladi besar: tangkai tegak, helaian lebar
    d = [roset({ benih: b, sel: 'keladi', n: 11, L: 1.12, lebar: 0.62, tegak: 1.02 }).daun, roset({ benih: b + 3, sel: 'paku', n: 9, L: 0.46, lebar: 0.17, tegak: 0.55 }).daun];
  } else if (k === 1) {          // palma areca: beberapa batang halus
    for (let i = 0; i < 6; i++) { const a = i * 2.4, q = 0.07 + r() * 0.07, h = 0.42 + r() * 0.5, x = Math.cos(a) * q, z = Math.sin(a) * q, at = V(x * 1.7, h, z * 1.7); B.tiub([V(x, -0.05, z), V(x * 1.3, h * 0.5, z * 1.3), at], (s) => 0.02 - 0.006 * s, { lilit: 7, ruas: 4, uv: [1, 0.4], warna: (s) => [0.75 + s * 0.2, 0.95, 0.42] }); for (let j = 0; j < 4; j++) { const e = a + (j - 1.5) * 1.05 + (r() - 0.5) * 0.4, u = V(Math.cos(e), 0, Math.sin(e)), L = 0.85 + r() * 0.35, n = 0.95 - j * 0.1 + r() * 0.2, P = (m, y) => at.clone().addScaledVector(u, L * m).add(V(0, L * y, 0)); D.jalur([P(0.01, 0), P(0.2, n * 0.5), P(0.52, n * 0.78), P(0.92, n * 0.55)], () => 0.4, 'palma', { ruas: 8, lipat: 0.42, sisi: V(-u.z, 0, u.x), v0: 0.05, warna: (s) => { const g = 0.62 + 0.45 * licin(s, 0, 0.5); return [g * 1.12, g, g * 0.72]; } }); } }
    d = [D.geo()];
  } else if (k === 2) {          // ara: batang berjalin dan mahkota rimbun
    for (let i = 0; i < 3; i++) { const f = i / 3 * PI * 2; B.tiub(Array.from({ length: 8 }, (_, j) => { const u = j / 7, a = f + u * 5.2, q = 0.045 * (1 - u * 0.2); return V(Math.cos(a) * q, -0.05 + u * 0.98, Math.sin(a) * q); }), (s) => 0.032 - 0.01 * s, { lilit: 7, ruas: 16, uv: [1, 0.5], warna: () => 0.95 }); }
    const c = V(0, 1.22, 0), RM = V(0.62, 0.56, 0.62); for (let i = 0; i < 11; i++) { const k_ = (i + 0.5) / 11, y = 0.95 - k_ * 1.75, a = i * 2.39996, h = Math.sqrt(Math.max(0, 1 - y * y)), p = V(Math.cos(a) * h * 0.36, y * 0.33, Math.sin(a) * h * 0.36).add(c); B.tiub([V(0, 0.88, 0), V(p.x * 0.5, (p.y + 0.9) / 2, p.z * 0.5), p], (s) => 0.014 - 0.009 * s, { lilit: 5, ruas: 3, warna: () => 0.8 }); rimbunan(D, r, p, V(0.26, 0.22, 0.26), 15, 0.42, 'ara', c, RM, [1.15, 1.15, 1.05]); }
    d = [D.geo(), roset({ benih: b + 5, sel: 'paku', n: 10, L: 0.44, lebar: 0.16, tegak: 0.5 }).daun];
  } else {                       // paku sarang burung: helaian panjang tegak
    for (let i = 0; i < 17; i++) { const a = i * 2.39996, q = i / 17, u = V(Math.cos(a), 0, Math.sin(a)), L = 0.95 - q * 0.12 + r() * 0.2, n = 1.05 - q * 0.62, P = (m, y) => V().addScaledVector(u, L * m).add(V(0, L * y, 0)); D.jalur([P(0.03, 0), P(0.2, n * 0.5), P(0.5, n * 0.86), P(0.84, n * 0.72)], () => 0.22 + 0.04 * Math.sin(i), 'pisang', { ruas: 8, lipat: 0.28, sisi: V(-u.z, 0, u.x), warna: (s) => { const g = 0.5 + 0.6 * licin(s, 0, 0.6); return [g * 0.95, g * 1.05, g * 0.75]; } }); }
    d = [D.geo()];
  }
  const o = { daun: d, batang: B.p.length ? B.geo() : null }; simpan.set(kunci, o); return o;
}
const glasir = new Map();
/** Glasir seramik berbintik dengan jalur menegak halus. */
function seramik(warna) {
  if (glasir.has(warna)) return glasir.get(warna); const c = document.createElement('canvas'), t = document.createElement('canvas'); c.width = t.width = 512; c.height = t.height = 256; const x = c.getContext('2d'), y = t.getContext('2d'), r = rawak(61); x.fillStyle = warna; x.fillRect(0, 0, 512, 256); y.fillStyle = '#888'; y.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 64; i++) { const g = y.createLinearGradient(i * 8, 0, i * 8 + 8, 0); g.addColorStop(0, '#555'); g.addColorStop(0.5, '#ccc'); g.addColorStop(1, '#555'); y.fillStyle = g; y.fillRect(i * 8, 56, 8, 160); }
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(0.24, 'rgba(255,255,255,.04)'); g.addColorStop(0.8, 'rgba(0,0,0,.08)'); g.addColorStop(1, 'rgba(0,0,0,.42)'); x.fillStyle = g; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 1500; i++) { x.fillStyle = r() < 0.6 ? `rgba(40,24,12,${r() * 0.3})` : `rgba(255,250,235,${r() * 0.25})`; x.beginPath(); x.arc(r() * 512, r() * 256, 0.4 + r() * 1.4, 0, 7); x.fill(); }
  const a = new T.CanvasTexture(c), b = new T.CanvasTexture(t); a.colorSpace = T.SRGBColorSpace; for (const q of [a, b]) { q.wrapS = T.RepeatWrapping; q.anisotropy = 4; } const m = bahan({ map: a, bumpMap: b, bumpScale: 1.6, roughness: 0.38 }); glasir.set(warna, m); return m;
}
let mTanah = null;
export function tumbuhan(k, b = 1, { bayang = true } = {}) { const o = jenis(k, b), g = new T.Group(); for (const q of o.daun) g.add(jejaring(q, bahanDaunDalam(), 0, 0, 0, bayang)); if (o.batang) g.add(jejaring(o.batang, kulit(), 0, 0, 0, bayang)); g.rotation.y = b * 1.7; return g; }
/** Pasu lengkap; anak pertama ialah pasunya (boleh disembunyikan untuk bekas tanaman panjang). */
export function pokokPasu(b = 7, s = 1, warna = '#d9d4ca') {
  const g = new T.Group(), badan = new T.Group(), n = Math.abs(Math.round(b)), k = n % 4;
  badan.add(jejaring(new T.LatheGeometry([[0, 0], [0.2, 0], [0.225, 0.012], [0.262, 0.14], [0.292, 0.3], [0.306, 0.43], [0.318, 0.45], [0.322, 0.485], [0.312, 0.5], [0.288, 0.5], [0.28, 0.485], [0.276, 0.43]].map((p) => new T.Vector2(...p)), 48), seramik(warna)));
  if (!mTanah) { mTanah = bahan({ color: '#8d7f6c', roughness: 1 }); tekstur('h-lantai.webp').then((t) => { mTanah.map = t; mTanah.needsUpdate = true; }); } const tn = jejaring(new T.CircleGeometry(0.28, 28).rotateX(-PI / 2), mTanah, 0, 0.45, 0); badan.add(tn); g.add(badan);
  const t = tumbuhan(k, 1 + n % 3); t.position.y = 0.44; t.rotation.y = n * 2.1; t.scale.setScalar(0.92); g.add(t); g.scale.setScalar(s); return g;
}

/** Kurung dedaun di dalam bilik: bucu daun yang melepasi dinding dilipat masuk dengan lembut.
 *  p: pokok yang sudah ditambah ke induknya; had: { x1, x2, z1, z2 } muka dalam dinding dalam koordinat induk. */
export function kurungDaun(p, had) {
  const induk = p.parent; induk.updateWorldMatrix(true, false); p.updateWorldMatrix(false, true);
  const balik = induk.matrixWorld.clone().invert(), v = V(), L = 0.22;
  const lipat = (u, a, b) => (u < a + L ? a + L * Math.exp((u - a - L) / L) : u > b - L ? b - L * Math.exp((b - L - u) / L) : u);
  p.traverse((o) => {
    if (!o.isMesh || o.material !== mDaun) return;
    const M = balik.clone().multiply(o.matrixWorld), N = M.clone().invert(), geo = o.geometry.clone(), q = geo.attributes.position;
    let ubah = false;
    for (let i = 0; i < q.count; i++) {
      v.fromBufferAttribute(q, i).applyMatrix4(M); const x = lipat(v.x, had.x1, had.x2), z = lipat(v.z, had.z1, had.z2);
      if (x === v.x && z === v.z) continue; v.x = x; v.z = z; v.applyMatrix4(N); q.setXYZ(i, v.x, v.y, v.z); ubah = true;
    }
    if (ubah) { geo.computeVertexNormals(); geo.computeBoundingSphere(); geo.computeBoundingBox(); o.geometry = geo; } else geo.dispose();
  });
  return p;
}
