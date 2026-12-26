// Laut di luar Observatori Terumbu: paus, jerung, penyu, pari, sotong, obor-obor, siput dan pelbagai ikan yang datang secara rawak, serta rumpai dan karang.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bahan, rawak } from './alat.js';
import { terumbuKarang, bebola } from './karang.js';
import { pek, kawanan, semai, buatAlam, laluan, meluncur, serentak, modelSendiri, tampal, rnd, pilih } from './alam.js';

const PI = Math.PI, W = new T.Color();
/** Cantum geometri dan warnakan setiap bucu: [[geo, warna | (x,y,z)=>warna]]. */
function cantum(isi) {
  return mergeGeometries(isi.map(([g, w]) => { const h = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(h.attributes)) if (!['position', 'normal'].includes(k)) h.deleteAttribute(k); const p = h.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { W.set(typeof w === 'function' ? w(p.getX(i), p.getY(i), p.getZ(i)) : w); a.set([W.r, W.g, W.b], i * 3); } h.setAttribute('color', new T.BufferAttribute(a, 3)); return h; }));
}
const bola = (x, y, z, a, b, c, n = 14) => new T.SphereGeometry(1, n, Math.round(n * 0.7)).scale(a, b, c).translate(x, y, z);
const tiub = (titik, r0, r1, n = 12, q = 6) => { const c = new T.CatmullRomCurve3(titik.map((p) => new T.Vector3(...p))), g = new T.TubeGeometry(c, n, 1, q), p = g.attributes.position, v = new T.Vector3(); for (let i = 0; i <= n; i++) { c.getPointAt(i / n, v); const r = r0 + (r1 - r0) * i / n; for (let k = 0; k <= q; k++) { const j = i * (q + 1) + k; p.setXYZ(j, v.x + (p.getX(j) - v.x) * r, v.y + (p.getY(j) - v.y) * r, v.z + (p.getZ(j) - v.z) * r); } } return g; };
const campur = (a, b, t) => `#${new T.Color(a).lerp(new T.Color(b), Math.min(1, Math.max(0, t))).getHexString()}`;

function penyu() {
  const k = new T.SphereGeometry(1, 34, 22), p = k.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), tr = 1 - 0.22 * Math.max(0, -z) ** 2; p.setXYZ(i, x * 0.37 * tr, y > 0 ? y * 0.19 : y * 0.075, z * 0.48); } k.computeVertexNormals();
  // Sisik karapas: garisan gelap antara perisai heksagon
  const sisik = (x, y, z) => { if (y < 0.002) return '#cfc08c'; const cx = Math.abs(x), garis = Math.min(Math.abs(((z + 0.48) / 0.19) % 1 - 0.5 - (cx > 0.13 ? 0.25 : 0)) < 0.44 ? 1 : 0, Math.abs(cx - 0.12) > 0.014 ? 1 : 0, Math.abs(cx - 0.285) > 0.012 ? 1 : 0); return garis ? campur('#6d5a2c', '#97824a', 0.5 + 0.5 * Math.sin(x * 40 + z * 23)) : '#33290f'; };
  const kulit = (x, y, z) => (Math.sin(x * 60) * Math.sin(z * 55) > 0.25 ? '#4a5836' : '#a3a878'), sirip = (d, x, z, a, b, r) => bola(0, 0, 0, a, 0.022, b, 12).translate(d * a * 0.85, 0, 0).rotateY(d * r).translate(d * x, -0.01, z);
  return cantum([[k, sisik], [bola(0, 0.02, 0.56, 0.085, 0.078, 0.12), kulit], [bola(0, 0.0, 0.47, 0.07, 0.06, 0.1), kulit], [bola(0.062, 0.04, 0.6, 0.014, 0.014, 0.014, 8), '#0b0b0b'], [bola(-0.062, 0.04, 0.6, 0.014, 0.014, 0.014, 8), '#0b0b0b'],
    ...[-1, 1].flatMap((d) => [[sirip(d, 0.26, 0.28, 0.33, 0.1, 0.45), kulit], [sirip(d, 0.2, -0.36, 0.16, 0.075, 0.75), kulit]])]);
}
function pari() {
  const nu = 26, nv = 10, v = [], id = [], tepi = (u) => [0.62 - Math.pow(Math.abs(u), 1.25) * 0.72, -0.62 + Math.pow(Math.abs(u), 0.7) * 0.36];
  for (const s of [1, -1]) for (let i = 0; i <= nu; i++) for (let k = 0; k <= nv; k++) { const u = i / nu * 2 - 1, t = k / nv, [a, b] = tepi(u); v.push(u * 1.55, s * (0.13 * Math.pow(1 - Math.abs(u), 1.3) + 0.012) * Math.pow(Math.sin(PI * (0.02 + t * 0.96)), 0.7), a + (b - a) * t); }
  const n = (nu + 1) * (nv + 1); for (let s = 0; s < 2; s++) for (let i = 0; i < nu; i++) for (let k = 0; k < nv; k++) { const a = s * n + i * (nv + 1) + k, b = a + nv + 1; if (s) id.push(a, a + 1, b, b, a + 1, b + 1); else id.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(id); g.computeVertexNormals();
  return cantum([[g, (x, y, z) => (y < 0 ? (Math.abs(x) > 1.2 ? '#7f8a90' : '#e8eceb') : Math.abs(Math.abs(x) - 0.42 - (0.35 - z) * 0.3) < 0.12 && z > 0.1 ? '#b9c4c8' : '#1b2731')], [tiub([[0, 0, -0.55], [0, 0.03, -1.2], [0, 0, -2]], 0.03, 0.006), '#1b2731'], ...[-1, 1].map((d) => [bola(d * 0.2, -0.02, 0.72, 0.035, 0.05, 0.17, 10), '#24323d'])]);
}
function sotong() {               // sotong: hujung mantel ke hadapan (+z), sesungut di belakang
  const m = new T.LatheGeometry([[0.001, 0.5], [0.03, 0.47], [0.075, 0.34], [0.1, 0.12], [0.1, -0.02], [0.085, -0.08], [0.001, -0.08]].map((p) => new T.Vector2(...p)), 18).rotateX(PI / 2), bintik = (x, y, z) => (Math.sin(x * 130 + z * 47) * Math.sin(y * 120 - z * 60) > 0.35 ? '#9c4a3e' : y > 0 ? '#d98d78' : '#f0cdbd');
  const f = new T.Shape(); f.moveTo(0, 0.5); f.quadraticCurveTo(0.25, 0.36, 0.2, 0.24); f.quadraticCurveTo(0.12, 0.18, 0.05, 0.2); f.lineTo(-0.05, 0.2); f.quadraticCurveTo(-0.12, 0.18, -0.2, 0.24); f.quadraticCurveTo(-0.25, 0.36, 0, 0.5);
  const s = new T.ExtrudeGeometry(f, { depth: 0.008, bevelEnabled: false, curveSegments: 10 }).rotateX(PI / 2), a = []; for (let i = 0; i < 8; i++) { const q = i / 8 * PI * 2; a.push([tiub([[Math.cos(q) * 0.035, Math.sin(q) * 0.035, -0.15], [Math.cos(q) * 0.055, Math.sin(q) * 0.05, -0.3], [Math.cos(q) * 0.03, Math.sin(q) * 0.03, -0.46]], 0.016, 0.004, 8, 5), bintik]); }
  for (const d of [-1, 1]) a.push([tiub([[d * 0.03, 0, -0.15], [d * 0.05, -0.02, -0.4], [d * 0.03, 0, -0.75]], 0.009, 0.006, 10, 5), '#d98d78'], [bola(d * 0.03, 0, -0.76, 0.018, 0.012, 0.05, 8), '#c06a58']);
  return cantum([[m, bintik], [s, bintik], [bola(0, 0, -0.12, 0.068, 0.06, 0.07), bintik], [bola(0.062, 0.012, -0.12, 0.026, 0.026, 0.026, 10), '#f3ead2'], [bola(-0.062, 0.012, -0.12, 0.026, 0.026, 0.026, 10), '#f3ead2'], [bola(0.08, 0.012, -0.12, 0.013, 0.013, 0.015, 8), '#090909'], [bola(-0.08, 0.012, -0.12, 0.013, 0.013, 0.015, 8), '#090909'], ...a]);
}
function kurita() {               // sotong kurita merayap di batu
  const w = (x, y, z) => (Math.sin(x * 38 + y * 21) * Math.sin(z * 41 - y * 17) > 0.2 ? '#7e2f22' : '#b9583c'), a = []; for (let i = 0; i < 8; i++) { const q = i / 8 * PI * 2 + 0.2, c = Math.cos(q), s = Math.sin(q), b = i % 2 ? 1 : -1; a.push([tiub([[c * 0.1, 0.13, s * 0.1], [c * 0.32, 0.06, s * 0.32], [c * 0.58 - s * 0.1 * b, 0.04, s * 0.58 + c * 0.1 * b], [c * 0.75 - s * 0.32 * b, 0.05, s * 0.75 + c * 0.32 * b], [c * 0.6 - s * 0.45 * b, 0.09, s * 0.6 + c * 0.45 * b]], 0.062, 0.01, 18, 7), w]); }
  return cantum([[bola(0, 0.36, -0.14, 0.19, 0.24, 0.26, 20).rotateX(-0.35), w], [bola(0, 0.2, 0.04, 0.15, 0.12, 0.14), w], [bola(0.09, 0.3, 0.1, 0.04, 0.045, 0.04, 10), '#e9d9a8'], [bola(-0.09, 0.3, 0.1, 0.04, 0.045, 0.04, 10), '#e9d9a8'], [bola(0.1, 0.305, 0.135, 0.028, 0.01, 0.012, 8), '#0a0a0a'], [bola(-0.1, 0.305, 0.135, 0.028, 0.01, 0.012, 8), '#0a0a0a'], ...a]);
}
function siput() {                // cangkerang berpusar dengan badan merayap
  const nt = 54, nr = 7, v = [], id = []; for (let i = 0; i <= nt; i++) { const t = i / nt * PI * 2 * 3.4, e = Math.exp(-0.17 * t), R = 0.24 * e, r = 0.17 * e; for (let k = 0; k <= nr; k++) { const q = k / nr * PI * 2; v.push((R + r * Math.cos(q)) * Math.cos(t), (R + r * Math.cos(q)) * Math.sin(t), 0.3 * (1 - e) + r * Math.sin(q) * 1.05); } } for (let i = 0; i < nt; i++) for (let k = 0; k < nr; k++) { const a = i * (nr + 1) + k, b = a + nr + 1; id.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(id); g.computeVertexNormals(); g.rotateY(PI / 2).rotateX(-0.5).translate(-0.05, 0.33, -0.05);
  const b = '#8a8f6a'; return cantum([[g, (x, y, z) => { const t = Math.atan2(y - 0.33, z); return Math.sin(t * 9 + Math.hypot(y - 0.33, z) * 40) > 0.3 ? '#7a3f22' : '#e8cfa0'; }], [bola(0, 0.05, 0.06, 0.12, 0.055, 0.42), b], [bola(0, 0.12, 0.38, 0.07, 0.08, 0.11), b], [tiub([[0.035, 0.18, 0.44], [0.06, 0.3, 0.52]], 0.013, 0.01, 4, 5), b], [tiub([[-0.035, 0.18, 0.44], [-0.06, 0.3, 0.52]], 0.013, 0.01, 4, 5), b], [bola(0.06, 0.31, 0.525, 0.02, 0.02, 0.02, 8), '#111'], [bola(-0.06, 0.31, 0.525, 0.02, 0.02, 0.02, 8), '#111']]);
}
function obor() {
  const l = new T.LatheGeometry([[0.001, 0.3], [0.12, 0.28], [0.24, 0.2], [0.31, 0.07], [0.32, 0], [0.29, 0.01], [0.2, 0.12], [0.001, 0.2]].map((p) => new T.Vector2(...p)), 28), a = [[l, (x, y, z) => (Math.abs(Math.sin(Math.atan2(z, x) * 8)) > 0.86 ? '#ffd9f0' : '#e79ad0')]];
  for (let i = 0; i < 14; i++) { const q = i / 14 * PI * 2, c = Math.cos(q) * 0.28, s = Math.sin(q) * 0.28; a.push([tiub([[c, 0.02, s], [c * 0.9, -0.45, s * 0.9], [c * 1.05, -1.1, s * 1.05]], 0.006, 0.002, 8, 3), '#f3c4e6']); } for (let i = 0; i < 4; i++) { const q = i / 4 * PI * 2; a.push([tiub([[Math.cos(q) * 0.05, 0.12, Math.sin(q) * 0.05], [Math.cos(q) * 0.11, -0.25, Math.sin(q) * 0.11], [Math.cos(q) * 0.05, -0.62, Math.sin(q) * 0.05]], 0.045, 0.01, 10, 5), '#ffd0e8']); }
  return cantum(a);
}
function bintang() { const s = new T.Shape(); for (let i = 0; i < 30; i++) { const a = i / 30 * PI * 2, r = 0.1 + 0.2 * Math.pow(0.5 + 0.5 * Math.cos(a * 5), 1.6); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.035, bevelSegments: 1 }).rotateX(-PI / 2).translate(0, 0.03, 0); return cantum([[g, (x, y, z) => (Math.sin(Math.hypot(x, z) * 90) > 0.4 ? '#ffd7a0' : '#ffffff')]]); }

export const KAYUH = 'float sx=abs(transformed.x),ex=max(0.,sx-.27);float dp=transformed.z>0.?1.:.35;float ay=sin(fasa-ex*1.6)*1.05*dp;transformed.y+=sin(ay)*ex;transformed.x-=sign(transformed.x)*ex*(1.-cos(ay));transformed.z-=cos(fasa)*ex*.3*dp;';
/** Seekor penyu kecil untuk replika tengah. */
export const penyuReplika = () => kawanan(modelSendiri(penyu()), 1, { mat: bahan({ vertexColors: true, roughness: 0.6 }), glsl: KAYUH });

export async function laut(s, kaustik, ringan = false) {
  const A = buatAlam(s), M = await pek('laut').catch(() => null), r = rawak(77); if (!M) return A;
  const dasar = (x, z) => { const d = Math.hypot(x, z), y = -z; return d < 12 ? -0.35 : Math.sin(x * 0.21) * Math.cos(y * 0.17) * 1.1 + Math.sin(x * 0.7 + y * 0.5) * 0.18 + Math.max(0, d - 15) * 0.09; };
  const bh = (o, k = 0.9) => tampal(kaustik(bahan({ roughness: 0.75, ...o }), k), `kau${k}`, () => {}), warnaV = (o, k) => bh({ vertexColors: true, ...o }, k), model = (n, o, k) => bh({ map: M.get(n).tex, ...o }, k);
  const letak = (kira, a, b, sk, w, dalam = 0) => { const l = []; for (let i = 0; i < kira; i++) { const q = r() * PI * 2, d = a + Math.pow(r(), 1.4) * (b - a), x = Math.sin(q) * d, z = Math.cos(q) * d; l.push({ p: [x, dasar(x, z) - dalam, z], ry: r() * 6.28, s: sk * (0.6 + r() * 0.9), w: w ? w[(r() * w.length) | 0] : '#ffffff' }); } return l.sort((p, q) => Math.hypot(p.p[0], p.p[2]) - Math.hypot(q.p[0], q.p[2])); };
  A.tambah(semai(modelSendiri(bintang()), letak(26, 11.3, 17, 0.9, ['#ff7a3c', '#e0483c', '#ffb23c', '#5f7bff', '#d05fc0'], -0.02), { mat: warnaV({}, 0.7) }));
  const Kk = await terumbuKarang(s, A, { bh, dasar, penyuM: penyu(), KAYUH, ringan });
  // ---------- Haiwan ----------
  const renang = (L, k = 0.16) => `float zr=transformed.z/${(L / 2).toFixed(2)};transformed.x+=sin(zr*2.3-fasa)*${(L * k * 0.35).toFixed(3)}*pow(clamp(.55-zr*.55,0.,1.4),1.6);`, renangTegak = (L, k) => renang(L, k).replace('transformed.x', 'transformed.y'), K = {};
  const buat = (id, n, m, o = {}) => A.tambah(K[id] = kawanan(typeof m === 'string' ? M.get(m) : m, n, { mat: typeof m === 'string' ? model(m, o.bahan || {}, o.k ?? 0.8) : warnaV(o.bahan || {}, o.k ?? 0.8), glsl: o.glsl || '' }));
  buat('paus', 2, 'paus', { glsl: renangTegak(11, 0.12), k: 0.5 }); buat('sirip', 1, 'paus-sirip', { k: 0.5 }); buat('jerung', 2, 'jerung'); buat('tukul', 3, 'jerung-tukul', { glsl: renang(3.2, 0.2), bahan: { color: '#cfe0e6' } }); buat('tuna', 14, 'tuna', { bahan: { roughness: 0.35, metalness: 0.25 } });
  buat('kakap', 46, 'ikan-merah', { glsl: renang(0.6, 0.26), bahan: { roughness: 0.35, metalness: 0.2 } }); buat('tongkol', 12, 'ikan-perak', { glsl: renang(0.62, 0.24), k: 1.2 }); buat('kecil', 70, 'ikan-kecil', { glsl: renang(0.34, 0.3), k: 1.4 });
  buat('penyu', 4, modelSendiri(penyu()), { glsl: KAYUH });
  buat('pari', 2, modelSendiri(pari()), { glsl: 'float ax=abs(transformed.x);transformed.y+=sin(fasa-ax*1.3)*ax*ax*.3;transformed.y+=transformed.z<-.7?sin(fasa-transformed.z)*.08:0.;' });
  buat('sotong', 7, modelSendiri(sotong()), { bahan: { roughness: 0.4 }, k: 0.6, glsl: 'if(transformed.z>-.09)transformed.xy*=1.+.12*sin(fasa)*(1.-smoothstep(.1,.5,transformed.z));else{float tz=-.12-transformed.z;transformed.xy*=1.+tz*(1.6+1.3*sin(fasa));transformed.y+=sin(tz*11.-fasa)*tz*.18;}if(abs(transformed.x)>.1&&transformed.z>.15)transformed.y+=sin(fasa*2.+transformed.z*14.)*(abs(transformed.x)-.1)*.12;' });
  buat('kurita', 2, modelSendiri(kurita()), { bahan: { roughness: 0.45 }, glsl: 'float rr=length(transformed.xz);transformed.y+=max(0.,rr-.3)*(.5+.5*sin(fasa+atan(transformed.z,transformed.x)*3.))*.2;if(transformed.y>.22)transformed.xyz*=1.+.035*sin(fasa*.7);' });
  buat('siput', 9, modelSendiri(siput()), { bahan: { roughness: 0.4 }, glsl: 'if(transformed.y<.11)transformed.y+=.012*sin(transformed.z*26.-fasa);' });
  A.tambah(K.obor = kawanan(modelSendiri(obor()), 9, { mat: new T.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.62, emissive: '#a04a90', emissiveIntensity: 0.45, side: T.DoubleSide, roughness: 0.3, depthWrite: false }), glsl: 'if(transformed.y>-.03){float ok=sin(fasa);transformed.xz*=1.-.2*ok*(1.-clamp(transformed.y/.3,0.,1.));transformed.y*=1.+.14*ok;}else{transformed.x+=sin(transformed.y*5.+fasa)*.07*-transformed.y;transformed.z+=cos(transformed.y*4.+fasa)*.06*-transformed.y;transformed.xz*=1.-.16*sin(fasa+transformed.y*3.);}' }));

  /** Laluan melengkung di luar kubah: muncul dari kabus biru, lalu dekat kaca, kemudian hilang. */
  const lalu = (R, y0, y1, jauh = 46, rentang = rnd(1.5, 2.6)) => { const a = rnd(0, 6.28), d = Math.random() < 0.5 ? 1 : -1, t = [[Math.sin(a - d * 0.7) * jauh, y1, Math.cos(a - d * 0.7) * jauh]]; for (let i = 0; i <= 5; i++) { const q = a + d * rentang * i / 5, k = 1 + 0.25 * Math.abs(i / 2.5 - 1) ** 2; t.push([Math.sin(q) * R * k, y0 + (y1 - y0) * Math.abs(i / 2.5 - 1), Math.cos(q) * R * k]); } const e = a + d * (rentang + 0.7); t.push([Math.sin(e) * jauh, y1, Math.cos(e) * jauh]); return laluan(t); };
  const atas = (y) => { const a = rnd(0, 6.28), b = rnd(-4, 4), c = Math.cos(a), q = Math.sin(a), t = (u, h) => [q * u + c * b, h, c * u - q * b]; return laluan([t(-52, y + 2), t(-24, y), t(-6, y - 0.6), t(8, y - 0.4), t(26, y + 1), t(52, y + 3)]); };
  const kumpul = (k, n, L, o, jr) => serentak(Array.from({ length: n }, (_, i) => meluncur(k, i, L, { ...o, skala: o.skala * rnd(0.8, 1.15), kitar: o.kitar * rnd(0.85, 1.15), ofset: rnd(0, jr[2]), geser: [rnd(-jr[0], jr[0]), rnd(-jr[1], jr[1]), 0], alun: 0.12 })));
  A.pelawat('paus', [30, 70], () => { const L = Math.random() < 0.5 ? atas(rnd(15, 17)) : lalu(23, rnd(6, 9), 12, 58); return serentak([meluncur(K.paus, 0, L, { laju: 2.3, skala: 1, kitar: 5.5, alun: 0.4 }), meluncur(K.paus, 1, L, { laju: 2.3, skala: 0.45, kitar: 4, ofset: 5, geser: [4.2, -1.2, 0], alun: 0.4 })]); }, { awal: 1 });
  A.pelawat('paus-sirip', [50, 110], () => meluncur(K.sirip, 0, lalu(26, rnd(7, 11), 14, 58), { laju: 2.8, kitar: 6 }));
  A.pelawat('jerung', [16, 44], () => meluncur(K.jerung, 0, lalu(13.6, rnd(2.4, 4.5), 7), { laju: 2.2, kitar: 1.6 }), { awal: 8 }); A.pelawat('jerung2', [30, 70], () => meluncur(K.jerung, 1, lalu(16, rnd(4, 7), 9), { laju: 2.4, kitar: 1.6, skala: 1.15 }));
  A.pelawat('jerung-tukul', [26, 60], () => { const L = lalu(14.6, rnd(3.4, 6), 9); return serentak([0, 1, 2].map((i) => meluncur(K.tukul, i, L, { laju: 2, kitar: 1.8, ofset: i * 3.4, geser: [i % 2 ? 1.6 : 0, i * 0.7, 0], skala: 1 - i * 0.12 }))); });
  A.pelawat('penyu', [8, 26], () => meluncur(K.penyu, 0, lalu(12.4, rnd(1.8, 3.6), 6), { laju: 0.95, skala: 1.35, kitar: 2.6, alun: 0.25 }), { awal: 0 }); A.pelawat('penyu-berdua', [22, 50], () => { const L = lalu(13, rnd(3.5, 6), 8); return serentak([1, 2].map((i) => meluncur(K.penyu, i, L, { laju: 1.05, skala: 1.5 - i * 0.2, kitar: 2.8, ofset: i * 1.9, geser: [i * 0.9, i * 0.4, 0], alun: 0.25 }))); }, { awal: 12 });
  A.pelawat('pari', [18, 46], () => { const L = Math.random() < 0.5 ? atas(11.6) : lalu(14, rnd(3, 6), 8); return serentak([0, 1].map((i) => meluncur(K.pari, i, L, { laju: 1.5, skala: 1.25 - i * 0.35, kitar: 3.4, ofset: i * 3.4, geser: [i * 1.8, 0, 0], alun: 0.3 }))); }, { awal: 5 });
  A.pelawat('sotong', [14, 38], () => kumpul(K.sotong, 7, lalu(12.8, rnd(1.7, 3), 5), { laju: 1.3, skala: 1.25, kitar: 1.5 }, [0.9, 0.7, 4]), { awal: 4 });
  A.pelawat('tuna', [14, 36], () => kumpul(K.tuna, 14, lalu(15, rnd(4, 8), 10), { laju: 4.6, skala: 1, kitar: 0.7 }, [1.8, 1.3, 7]), { awal: 9 });
  A.pelawat('kakap', [6, 20], () => kumpul(K.kakap, 46, lalu(12.8, rnd(2, 4.6), 6), { laju: 2, skala: 0.85, kitar: 0.55 }, [1.3, 1.0, 9]), { awal: 0 });
  A.pelawat('tongkol', [6, 18], () => kumpul(K.tongkol, 12, lalu(12, rnd(1, 2.6), 4, 40, 2.8), { laju: 0.9, skala: 0.95, kitar: 0.9 }, [0.6, 0.5, 5]), { awal: 1 });
  // Ikan kecil sentiasa berlegar di beberapa rumpun karang dekat kaca
  const sarang = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * PI * 2 + 0.35, d = 12.3; return [Math.sin(a) * d, 0.9 + (i % 3) * 0.35, Math.cos(a) * d]; }), wk = ['#ffb347', '#6fc3ff', '#ffe95c', '#ff8fb0', '#b0ffdf', '#c9a0ff', '#ffffff'];
  const ik = Array.from({ length: 70 }, (_, i) => ({ s: sarang[i % 7], f: r() * 6.28, R: 0.4 + r() * 0.8, v: (0.5 + r() * 0.6) * (r() < 0.5 ? 1 : -1), y: r() * 0.9, k: 0.6 + r() * 0.8 })); ik.forEach((_, i) => K.kecil.setColorAt(i, new T.Color(wk[i % 7]).multiplyScalar(1.25)));
  A.terus((t) => ik.forEach((q, i) => { const a = q.f + t * q.v, e = Math.sin(a * 2.3 + q.f) * 0.25; K.kecil.taruh(i, q.s[0] + Math.sin(a) * (q.R + e), q.s[1] + q.y + Math.sin(a * 1.7) * 0.12, q.s[2] + Math.cos(a) * (q.R + e) * 0.7, a + (q.v > 0 ? PI / 2 : -PI / 2), q.k, t * 2.2 + q.f); }));
  // Obor-obor naik perlahan; siput merayap; sotong kurita berpindah
  Array.from({ length: 9 }, (_, i) => { const a = i / 9 * PI * 2 + r(), d = 12.6 + r() * 5, f = r() * 40, v = 0.16 + r() * 0.1, sk = 0.8 + r() * 0.9; A.terus((t) => { const y = 0.8 + ((t * v + f) % 11), k = Math.min(1, (y - 0.8) * 1.2, (11.8 - y) * 1.2); K.obor.taruh(i, Math.sin(a + t * 0.006) * d, y, Math.cos(a + t * 0.006) * d, t * 0.1 + f, sk * Math.max(0.01, k), t * 0.36 + f, 0, Math.sin(t * 0.3 + f) * 0.18, Math.cos(t * 0.24 + f) * 0.18); }); });
  Array.from({ length: 9 }, (_, i) => { const a0 = i / 9 * PI * 2 + 0.2, d = 11.15 + (i % 3) * 0.55, g = i % 2 ? 1 : -1; A.terus((t) => { const a = a0 + g * t * 0.0045, x = Math.sin(a) * d, z = Math.cos(a) * d; K.siput.taruh(i, x, dasar(x, z), z, a + g * PI / 2, 0.55 + (i % 4) * 0.14, t * 0.5); }); });
  A.pelawat('kurita', [6, 24], () => { const a0 = rnd(0, 6.28), g = pilih([1, -1]), d = 11.7; return { lama: 46, tamat: () => K.kurita.sorok(0), kemas(u, k) { const a = a0 + g * (k * 0.012 + Math.sin(k * 0.8) * 0.006), x = Math.sin(a) * d, z = Math.cos(a) * d; K.kurita.taruh(0, x, dasar(x, z) + 0.05, z, a + g * 0.9, 0.95 * Math.min(1, k * 0.7, (46 - k) * 0.7), k * 0.42); } }; }, { awal: 0 });
  buat('bola', 60, 'ikan-perak', { glsl: renang(0.62, 0.24), k: 1.4 }); bebola(A, K.bola, 60);
  Object.assign(K, Kk); A.jasad.tanah = dasar; A.jasad.pagar = (b) => { const x = b.px + b.ox, z = b.pz + b.oz, d = Math.hypot(x, z) || 1, R = Math.min(Math.hypot(b.px, b.pz), 10.95 + b.r); if (b.py < 12 && d < R) { b.ox = x / d * R - b.px; b.oz = z / d * R - b.pz; } };
  A.badan(K, { paus: {}, sirip: {}, jerung: {}, tukul: {}, tuna: {}, kakap: {}, tongkol: {}, kecil: {}, penyu: {}, pari: {}, sotong: {}, obor: { tetap: 1 }, kurita: { darat: 1, tetap: 1 }, siput: { darat: 1 }, bola: {}, badut: {}, karangI: {}, jalur: {}, ungu: {}, ketam: { darat: 1, tetap: 1 }, rehat: { jisim: 1e5 }, selam: { jisim: 1e6 } });
  A.K = K; A.M = M; A.panas(26); return A;
}
