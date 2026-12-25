// Hutan di luar Atrium Cahaya Siang: pokok rimbun, anak sungai dan haiwan yang keluar masuk secara rawak.
import * as T from 'three';
import { tekstur, bahan, rawak } from './alat.js';
import { pek, kawanan, semai, buatAlam, laluan, berjalan, meluncur, serentak, modelSendiri, rnd, pilih, masa } from './alam.js';

const PI = Math.PI;
// Garis tengah sungai: dari timur laut, melintasi sisi timur, membelok ke selatan dan barat daya
const SUNGAI = [[26, -62], [19.5, -42], [17.2, -24], [18.6, -10], [16.4, 2], [16, 11], [9, 17.5], [-3, 18.6], [-14, 21], [-27, 19], [-44, 27], [-66, 30]];
const lengkung = new T.CatmullRomCurve3(SUNGAI.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), TITIK = lengkung.getSpacedPoints(150);
const jarakSungai = (x, z) => { let m = 1e9; for (const p of TITIK) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < m) m = d; } return Math.sqrt(m); };
const LEBAR = 2.1, licin = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Tinggi tanah: rata di sekeliling atrium, parit sungai, berbukit di kejauhan. */
function tanah(x, z) { const d = Math.max(Math.abs(x) - 9, z - 9.5, -15 - z, 0), j = jarakSungai(x, z); return -0.07 + licin(3, 11, d) * (Math.sin(x * 0.19) * Math.cos(z * 0.23) * 0.3) * licin(2, 6, j) + licin(26, 60, d) * (4 + 2.5 * Math.sin(x * 0.06 + 1) * Math.cos(z * 0.05)) * licin(3, 14, j) - (1 - licin(LEBAR * 0.55, LEBAR * 1.55, j)) * 1.0; }

function ular() {                 // badan lembut dengan corak sisik batik
  const g = new T.CylinderGeometry(1, 1, 1, 8, 54, false); g.rotateX(PI / 2); const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const u = a.getZ(i) + 0.5, r = 0.052 * Math.pow(Math.sin(PI * Math.min(0.97, u * 0.94 + 0.045)), 0.42) * (u > 0.93 ? 0.95 : u > 0.88 ? 0.72 : 1); a.setXYZ(i, a.getX(i) * r, a.getY(i) * r * 0.8 + 0.045, (u - 0.5) * 2.7); }
  g.computeVertexNormals(); const c = document.createElement('canvas'); c.width = 64; c.height = 512; const k = c.getContext('2d'); k.fillStyle = '#b08a4a'; k.fillRect(0, 0, 64, 512); const r = rawak(8);
  for (let i = 0; i < 17; i++) { const y = i * 31; k.fillStyle = '#2b1d10'; k.beginPath(); for (let q = 0; q <= 12; q++) { const t = q / 12 * PI * 2; k.lineTo(32 + Math.cos(t) * (17 + r() * 8), y + Math.sin(t) * (11 + r() * 4)); } k.fill(); k.fillStyle = '#7b5426'; k.beginPath(); k.ellipse(32, y, 11, 6, 0, 0, 7); k.fill(); k.fillStyle = '#e6d3a0'; k.fillRect(0, y + 13, 9, 5); k.fillRect(55, y + 13, 9, 5); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return modelSendiri(g, t);
}
function rama() {                 // dua sayap bercorak
  const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'); const sayap = (p, w) => { k.fillStyle = w; k.beginPath(); p.forEach((q, i) => (i ? k.bezierCurveTo(...q) : k.moveTo(...q))); k.fill(); };
  sayap([[4, 60], [30, 0, 110, -6, 124, 14], [126, 44, 70, 66, 4, 64]], '#17110d'); sayap([[10, 58], [36, 12, 92, 6, 110, 20], [104, 42, 60, 56, 12, 60]], '#ffffff'); sayap([[4, 64], [70, 62, 104, 86, 88, 112], [66, 132, 22, 104, 4, 68]], '#17110d'); sayap([[10, 68], [58, 70, 88, 90, 76, 104], [56, 114, 26, 96, 10, 72]], '#dddddd');
  k.strokeStyle = '#17110d'; k.lineWidth = 2.5; for (const [x, y] of [[104, 18], [92, 34], [70, 50], [80, 98], [54, 104]]) { k.beginPath(); k.moveTo(6, 62); k.lineTo(x, y); k.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, -0.07, 0.13, 0, -0.07, 0.13, 0, 0.07, 0, 0, 0.07, 0, 0, -0.07, -0.13, 0, -0.07, -0.13, 0, 0.07, 0, 0, 0.07], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7]); g.computeVertexNormals(); return modelSendiri(g, t);
}

export async function hutan(s) {
  const A = buatAlam(s), [M, rt, air, rp] = await Promise.all([pek('hutan').catch(() => null), tekstur('a-rumput-tanah.webp', { ulang: [1, 1] }), tekstur('air-n.webp', { warna: false }), tekstur('a-rumput.webp')]);
  // Tanah: jejaring lebih rapat berhampiran atrium
  const n = 116, g = new T.PlaneGeometry(2, 2, n, n), p = g.attributes.position, uv = g.attributes.uv, w = new Float32Array(p.count * 3), C = new T.Color(), hijau = new T.Color('#c3dca0'), lumpur = new T.Color('#6f5b3f'), r = rawak(17);
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), x = Math.sign(a) * (Math.abs(a) * 24 + Math.abs(a) ** 3 * 56), z = -Math.sign(b) * (Math.abs(b) * 24 + Math.abs(b) ** 3 * 56), j = jarakSungai(x, z); p.setXYZ(i, x, tanah(x, z), z); uv.setXY(i, x / 5.5, z / 5.5); C.copy(lumpur).lerp(hijau, licin(LEBAR * 0.9, LEBAR * 1.9, j)).multiplyScalar(0.86 + 0.2 * Math.sin(x * 0.5 + Math.sin(z * 0.31) * 2)); w.set([C.r, C.g, C.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(w, 3)); g.computeVertexNormals(); const jt = new T.Mesh(g, bahan({ map: rt, vertexColors: true, roughness: 1 })); jt.receiveShadow = true; s.add(jt);
  // Air sungai mengalir
  const N = 150, sv = [], su = [], si = [], T3 = new T.Vector3(); for (let i = 0; i <= N; i++) { const q = TITIK[i]; lengkung.getTangentAt(i / N, T3); for (const d of [-1, 1]) { sv.push(q.x - T3.z * d * LEBAR * 1.35, -0.42, q.z + T3.x * d * LEBAR * 1.35); su.push(d * 0.8 + 0.8, i * 0.42); } if (i < N) si.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sv, 3)); sg.setAttribute('uv', new T.Float32BufferAttribute(su, 2)); sg.setIndex(si); sg.computeVertexNormals(); const an = air.clone(); an.needsUpdate = true;
  const sungai = new T.Mesh(sg, bahan({ color: '#5f8f8a', roughness: 0.08, metalness: 0.25, normalMap: an, normalScale: new T.Vector2(0.5, 0.5), transparent: true, opacity: 0.86, side: T.DoubleSide, envMapIntensity: 5 })); sungai.renderOrder = -1; s.add(sungai);
  // Pantulan langit mengandungi titik biru ungu yang terang: hadkan merah dan biru kepada hijau (air sahaja)
  sungai.material.onBeforeCompile = (p) => { p.fragmentShader = p.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight.rb = min(outgoingLight.rb, outgoingLight.gg * vec2(1.0, 1.06));\n#include <opaque_fragment>'); }; sungai.material.customProgramCacheKey = () => 'sungai'; A.terus((t) => { an.offset.y = -t * 0.22; });
  // Batu di tebing
  const bg = new T.IcosahedronGeometry(1, 2), ba = bg.attributes.position; for (let i = 0; i < ba.count; i++) { const x = ba.getX(i), y = ba.getY(i), z = ba.getZ(i), k = 1 + 0.2 * Math.sin(x * 3.1 + y * 2) * Math.cos(z * 2.7) + 0.08 * Math.sin(x * 9 + z * 7); ba.setXYZ(i, x * k, y * k * 0.7, z * k); bg.attributes.normal.setXYZ(i, x * 0.8, y, z * 0.8); }
  const batu = []; for (let i = 0; i < 90; i++) { const q = TITIK[(r() * 150) | 0], a = r() * 6.28, d = LEBAR * (0.75 + r() * 0.8), x = q.x + Math.cos(a) * d, z = q.z + Math.sin(a) * d; batu.push({ p: [x, tanah(x, z) + 0.02, z], ry: r() * 6, s: 0.14 + r() * r() * 0.6, w: pilih(['#8b877c', '#767468', '#9c968a', '#5f6455']) }); }
  A.tambah(semai(modelSendiri(bg), batu, { mat: bahan({ roughness: 0.95 }) }));
  if (!M) return A;
  // Pokok: banyak lapisan mengelilingi atrium, jarang di lorong haiwan
  const jenis = { ara: [], jati: [], kapok: [], rimbun: [], buluh: [], palma: [] }, urut = ['rimbun', 'kapok', 'palma', 'ara', 'jati', 'buluh', 'rimbun', 'kapok'], ada = [];
  for (let i = 0, c = 0; i < 2600 && c < 150; i++) {
    const a = r() * PI * 2, d = 15 + Math.pow(r(), 1.35) * 44, x = Math.sin(a) * d, z = -3 + Math.cos(a) * d * 1.02, luar = Math.max(Math.abs(x) - 8.7, z - 9, -14.5 - z), sg_ = jarakSungai(x, z); if (luar < 6.2 || sg_ < 3.6) continue;
    const k = urut[c % 8], jr = k === 'ara' ? 5 : k === 'palma' ? 2 : 3; if (ada.some((q) => (q[0] - x) ** 2 + (q[1] - z) ** 2 < (jr * 0.5 + q[2] * 0.5 + (luar > 20 ? 0 : 0.6)) ** 2)) continue; if ((k === 'ara' || k === 'jati') && luar < 9.5) continue;
    ada.push([x, z, jr]); jenis[k].push({ p: [x, tanah(x, z), z], ry: r() * 6.28, s: 0.78 + r() * 0.55, w: new T.Color().setHSL(0.25 + r() * 0.07, 0.25, 0.72 + r() * 0.2) }); c++;
  }
  const dekat = (a) => a.sort((p, q) => Math.hypot(p.p[0], p.p[2] + 3) - Math.hypot(q.p[0], q.p[2] + 3)), T_ = (nama, l, o) => A.tambah(semai(M.get(nama), l, o)), kulit = (l) => l.map((q) => ({ ...q, w: '#ddd2ac' }));
  for (const k in jenis) dekat(jenis[k]);
  T_('ara-batang', kulit(jenis.ara), { tapis: 0.3 }); T_('ara-daun', jenis.ara, { goyang: 0.1, tinggi: 9 }); T_('jati-batang', kulit(jenis.jati), { tapis: 0.3 }); T_('jati-daun', jenis.jati, { goyang: 0.16, tinggi: 13 });
  T_('kapok', jenis.kapok, { goyang: 0.14, tinggi: 11, warna: '#d9ffb0' }); T_('rimbun', jenis.rimbun, { goyang: 0.12, tinggi: 7.5, warna: '#d6ffb0' }); T_('buluh', jenis.buluh, { goyang: 0.3, tinggi: 9 }); T_('palma', jenis.palma, { goyang: 0.25, tinggi: 7, warna: '#e6ffc8' });
  // Renek, paku pakis dan rumput
  const bawah = (kira, min, maks, sk) => { const l = []; for (let i = 0; i < kira * 6 && l.length < kira; i++) { const a = r() * PI * 2, d = min + r() * (maks - min), x = Math.sin(a) * d, z = -3 + Math.cos(a) * d, luar = Math.max(Math.abs(x) - 8.7, z - 9, -14.5 - z); if (luar < 0.7 || jarakSungai(x, z) < 2.6 || (luar > 1.6 && luar < 5.4 && r() < 0.75)) continue; l.push({ p: [x, tanah(x, z), z], ry: r() * 6.28, s: sk * (0.6 + r() * 0.8), w: new T.Color().setHSL(0.25 + r() * 0.06, 0.3, 0.7 + r() * 0.2) }); } return dekat(l); };
  T_('renek', bawah(90, 10, 30, 1.0), { goyang: 0.05, tinggi: 1, warna: '#d8ffb8' }); T_('paku', bawah(46, 11, 32, 0.34), { goyang: 0.05, tinggi: 1, tapis: 0.3 });
  const rg = new T.BufferGeometry(), rv = [], ru = [], ri = []; [0, 1.05, 2.1].forEach((a, i) => { const x = Math.cos(a) * 0.42, z = Math.sin(a) * 0.42; rv.push(-x, 0, -z, x, 0, z, x, 0.42, z, -x, 0.42, -z); ru.push(0, 0, 1, 0, 1, 1, 0, 1); ri.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }); rg.setAttribute('position', new T.Float32BufferAttribute(rv, 3)); rg.setAttribute('uv', new T.Float32BufferAttribute(ru, 2)); rg.setAttribute('normal', new T.Float32BufferAttribute(new Array(12).fill([0, 1, 0]).flat(), 3)); rg.setIndex(ri);
  A.tambah(semai(modelSendiri(rg, rp), bawah(620, 9.6, 27, 1.1), { goyang: 0.05, tinggi: 0.42, tapis: 0.35 }));

  // ---------- Haiwan ----------
  const K = {}; const buat = (nama, n, o) => A.tambah(K[nama] = kawanan(M.get(nama), n, o));
  buat('gajah', 4); buat('rusa', 5); buat('harimau', 1, { tapis: 0.4, dua: true }); buat('arnab', 5); buat('merak', 3, { tapis: 0.4, dua: true }); buat('helang', 2, { tapis: 0.3, dua: true, warna: '#d8b48c' });
  A.tambah(K.bangau = kawanan(M.get('helang'), 9, { mat: bahan({ map: M.get('helang').tex, color: new T.Color(1.5, 2.8, 5.6), roughness: 0.9, side: T.DoubleSide, alphaTest: 0.3 }) }), K.bayan = kawanan(M.get('helang'), 7, { mat: bahan({ map: M.get('helang').tex, color: new T.Color(0.2, 1.9, 0.9), roughness: 0.8, side: T.DoubleSide, alphaTest: 0.3 }) }), K.tiung = kawanan(M.get('helang'), 6, { mat: bahan({ map: M.get('helang').tex, color: new T.Color(0.05, 0.14, 0.5), roughness: 0.6, side: T.DoubleSide, alphaTest: 0.3 }) }));
  A.tambah(K.ular = kawanan(ular(), 2, { kasar: 0.45, glsl: 'float uq=transformed.z*4.6-fasa;transformed.x+=sin(uq)*.15*smoothstep(1.35,.7,transformed.z+.0)+sin(uq)*.03;' }));
  A.tambah(K.rama = kawanan(rama(), 14, { dua: true, tapis: 0.4, mat: bahan({ map: rama().tex, side: T.DoubleSide, alphaTest: 0.4, roughness: 0.8 }), glsl: 'float rk=.25+1.05*abs(sin(fasa));transformed.y+=abs(transformed.x)*sin(rk);transformed.x*=cos(rk);' }));
  const warnaRama = ['#ff9a3c', '#7fc4ff', '#fff2b0', '#ffd24a', '#f5f5ff', '#8fe0c0']; for (let i = 0; i < 14; i++) K.rama.setColorAt(i, new T.Color(warnaRama[i % 6]));
  /** Laluan darat pada satu sisi: keluar dari pokok, melintas berhampiran kaca, kemudian masuk semula. d: jarak dari dinding. */
  const lintas = (d, sisi = pilih(['barat', 'timur', 'selatan', 'barat', 'timur'])) => {
    const a = rnd(-9, -4), b = rnd(2.5, 7), balik = Math.random() < 0.5; let t;
    if (sisi === 'selatan') t = [[-26, 17 + d], [-9, 10 + d], [-2, 9.6 + d * 0.8], [5, 9.8 + d * 0.8], [11.5, 6 + d], [12, -4], [13.5, -24]];
    else { const q = sisi === 'barat' ? -1 : 1, D = 8.7 + (q > 0 ? Math.min(d, 3.6) : d); t = [[q * (q > 0 ? 14 : 27), a - 19], [q * (D + 1.6), a - 5], [q * D, a], [q * (D + 0.3), (a + b) / 2], [q * D, b], q > 0 ? [9, 13.2] : [q * (D + 7), b + 6], q > 0 ? [-14, 15] : [q * 28, b + 13]]; }
    return laluan(balik ? t.reverse() : t, tanah);
  };
  A.pelawat('gajah', [22, 50], () => { const L = lintas(rnd(4, 4.8)), h = rnd(0.35, 0.6); return serentak([[1, 0, 0], [0.92, 4.4, 0.3], [0.5, 7.0, -0.3]].map(([k, o, q], i) => berjalan(K.gajah, i, L, { laju: 0.95, skala: k, langkah: 2.3, henti: i === 1 ? [] : [[h, 5]], ofset: o, sisi: q, kitarDiam: 4 }))); }, { awal: 6 });
  A.pelawat('gajah-minum', [60, 120], () => { const t = laluan([[33, 6], [24, 5], [20.6, 3.4], [21, -2], [30, -9]], tanah); return berjalan(K.gajah, 3, t, { laju: 0.8, skala: 1.05, langkah: 2.3, henti: [[0.4, 14]], kitarDiam: 4 }); });
  A.pelawat('rusa', [9, 26], () => { const L = lintas(rnd(1.6, 3)); return serentak([0, 1, 2].map((i) => berjalan(K.rusa, i, L, { laju: 1.15, skala: [1, 0.94, 0.72][i], langkah: 1.5, henti: [[0.38 + i * 0.05, 5 + i], [0.6, 4]], ofset: i * 2, sisi: [0, 0.8, -0.6][i], kitarDiam: 2.6 }))); }, { awal: 0 });
  A.pelawat('rusa-lari', [26, 60], () => { const L = lintas(rnd(3, 4.4)); return serentak([3, 4].map((i, n) => berjalan(K.rusa, i, L, { laju: 6.2, langkah: 3.4, jalan: 2, ofset: n * 3, sisi: n * 0.9 }))); });
  A.pelawat('harimau', [30, 75], () => berjalan(K.harimau, 0, lintas(rnd(2.6, 4)), { laju: 1.05, langkah: 1.35, henti: [[rnd(0.4, 0.55), 5]], kitarDiam: 4 }), { awal: 26 });
  A.pelawat('arnab', [6, 18], () => { const L = lintas(rnd(1.1, 1.8)); return serentak([0, 1, 2].map((i) => berjalan(K.arnab, i, L, { laju: 2.1, skala: 0.9 + i * 0.12, langkah: 1.0, henti: [[0.36 + i * 0.03, 4], [0.5, 3 + i], [0.62, 3]], ofset: i * 1.3, sisi: (i - 1) * 0.7, kitarDiam: 1.6 }))); }, { awal: 2 });
  A.pelawat('merak', [20, 44], () => { const L = lintas(rnd(1.4, 2.2)); return serentak([0, 1].map((i) => berjalan(K.merak, i, L, { laju: 0.8, langkah: 0.6, henti: [[0.42, 7], [0.55, 4]], ofset: i * 2.2, sisi: i * 0.7, kitarDiam: 2 }))); }, { awal: 10 });
  A.pelawat('ular', [24, 60], () => { const L = lintas(rnd(0.9, 1.5), pilih(['barat', 'timur'])), o = {}; return { lama: L.L / 0.8, tamat: () => K.ular.sorok(0), kemas(u, k) { const m = k * 0.8; L.di(m, o); K.ular.taruh(0, o.x, o.y + 0.01, o.z, o.ry, 1, m * 0.73); } }; }, { awal: 14 });
  const udara = (y0, y1, R) => { const a = rnd(0, 6.28), b = a + PI + rnd(-0.7, 0.7); return laluan([[Math.sin(a) * 60, y1 + 4, Math.cos(a) * 60], [Math.sin(a + 0.5) * R, y1, Math.cos(a + 0.5) * R], [Math.sin(a + 1.3) * R * 0.8, y0, Math.cos(a + 1.3) * R * 0.8], [Math.sin(a + 2.1) * R, y1, Math.cos(a + 2.1) * R], [Math.sin(b) * 60, y1 + 5, Math.cos(b) * 60]]); };
  const kawan = (k, n, y0, y1, R, laju, sk, kitar, jr) => serentak(Array.from({ length: n }, (_, i) => { const q = i ? Math.ceil(i / 2) * (i % 2 ? 1 : -1) : 0; return meluncur(k, i, L0, { laju, skala: sk * rnd(0.9, 1.1), kitar: kitar * rnd(0.9, 1.1), ofset: Math.abs(q) * jr, geser: [q * jr, rnd(-0.4, 0.4), 0], alun: 0.2 }); })); let L0;
  A.pelawat('bangau', [16, 36], () => { L0 = udara(5.5, 9, 17); return kawan(K.bangau, 7, 0, 0, 0, 5, 0.9, 1.1, 1.3); }, { awal: 3 });
  A.pelawat('bayan', [10, 28], () => { L0 = udara(2.6, 6, 14); return kawan(K.bayan, 6, 0, 0, 0, 7, 0.36, 0.42, 0.8); }, { awal: 7 });
  A.pelawat('tiung', [12, 30], () => { L0 = udara(3, 7, 15); return kawan(K.tiung, 5, 0, 0, 0, 6, 0.34, 0.5, 0.9); });
  A.pelawat('helang', [14, 40], () => { const c = [rnd(-16, 16), rnd(-22, -4)], R = rnd(12, 17), y = rnd(12, 16), f = rnd(0, 6); return { lama: 34, tamat: () => K.helang.sorok(0), kemas(u, k) { const a = f + k * 0.42; K.helang.taruh(0, c[0] + Math.sin(a) * R, y + Math.sin(k * 0.3), c[1] + Math.cos(a) * R, a + PI / 2, 1.5 * Math.min(1, k, 34 - k), k % 9 < 2.4 ? k * 0.9 : 0.02, 0, 0, -0.35); } }; }, { awal: 1 });
  for (let i = 0; i < 14; i++) { const q = i % 3 === 2 ? [rnd(-7, 7), rnd(10, 12.5)] : [(i % 2 ? 1 : -1) * rnd(9.4, 11.4), rnd(-9, 7)], f = rnd(0, 9), v = rnd(0.25, 0.5); A.terus((t) => { const a = t * v + f, x = q[0] + Math.sin(a) * 1.1 + Math.sin(a * 2.7) * 0.4, z = q[1] + Math.cos(a * 0.8) * 1.6; K.rama.taruh(i, x, 0.9 + Math.sin(a * 1.9 + f) * 0.55 + Math.sin(t * 7 + f) * 0.04, z, Math.atan2(Math.cos(a), -Math.sin(a * 0.8)), 1.1, t * 1.3 + f); }); }
  A.K = K; A.M = M; A.panas(24); return A;
}
export { tanah };
