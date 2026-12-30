// VERSI UJIAN: avatar.js dengan kain yang kekal satu helaian semasa berjalan dan berlari.
// Avatar modular Virtual School: badan, muka, gaya kepala dan pakaian berkongsi satu rangka.
import { sasaranTari, sasaranJoging, TEMPOH_JOGING, RENTAK } from './tari.js';
import * as T from 'three';
import { aset, rawak } from './alat.js';
import { buatPayung } from './payung.js';
import { binaKasut, KASUT_BAJU } from './kasut.js';
import { pasangWajah, wajahBaharu, sahWajah, muatMuka, lapisMuka } from './wajah.js';

/** Tudung uniform: satu fesyen sahaja bagi murid, pengawas dan NPC pengawas. */
export const TUDUNG_SEKOLAH = [['tudung-sekolah', 'Tudung sekolah']];
/** Kelajuan (m/s): berjalan pantas, berlari, dan had kelajuan sebelum gerakan bertukar kepada lari. */
export const LAJU_JALAN = 2.5, LAJU_LARI = 4.4, HAD_JALAN = 3.1;
export const KULIT = ['#f3cfae', '#e0b089', '#c68e62', '#9a6844', '#6b4630'];
export const KEPALA = {
  tudung: [['tudung-bawal', 'Bawal'], ['tudung-labuh', 'Labuh'], ['tudung-sarung', 'Sarung'], ['tudung-shawl', 'Shawl'], ['tudung-turban', 'Turban']],
  rambut: [['rambut-panjang', 'Panjang'], ['rambut-bob', 'Pendek'], ['rambut-ekor', 'Ponytail'], ['rambut-sanggul', 'Sanggul'], ['rambut-tocang', 'Tocang dua']],
  lelaki: [['rambut-pendek', 'Pendek'], ['rambut-tepi', 'Belah tepi'], ['rambut-pacak', 'Berpacak'], ['rambut-keriting', 'Keriting'], ['rambut-topi', 'Bertopi']],
};
export const PAKAIAN = {
  tudung: [['kurung-sulam', 'Kurung bersulam'], ['kurung-labuh', 'Kurung labuh'], ['kurung-klasik', 'Kurung klasik'], ['kurung-minimal', 'Kurung minimalis'], ['kurung-songket', 'Kurung songket']],
  rambut: [['jubah-bunga', 'Dress berbunga'], ['p-blaus', 'Blaus dan slack'], ['p-sukan', 'Pakaian sukan'], ['kebaya', 'Kebaya'], ['p-overall', 'Overall']],
  lelaki: [['l-kasual', 'Polo kasual'], ['l-formal', 'Kemeja formal'], ['l-separuh', 'Blazer biru'], ['l-sut', 'Sut biru'], ['l-moden', 'Jaket hijau'], ['l-kot', 'Kot panjang'], ['l-santai', 'Baju panas'], ['l-coklat', 'Blazer coklat'], ['l-luar', 'Jaket luar'], ['l-hitam', 'Sut hitam']],
};
// Uniform sementara: bentuk pakaian sedia ada dengan kain dan warna sendiri (tukar di sini apabila uniform sebenar diterima).
const KAIN = (w) => ({ w, r: 0.85, peta: 'tudung-kain.webp', ulang: [5, 5] }), KURUNG = (baju, kain) => ({ asas: 'kurung-klasik', mat: { baju: KAIN(baju), kain: KAIN(kain), lengan: KAIN(baju), kasut: { w: '#fff', r: 0.42, peta: 'kasut-hitam.webp' } } });
const SERAGAM = {
  'l-formal': { asas: 'seragam-l-kemas', mat: { baju: { peta: 'blender/l-formal.webp' } } },      // kemeja formal guru: masuk dalam seluar, tali pinggang kelihatan
  'seragam-l-murid': { asas: 'seragam-l-kemas', mat: { baju: { w: '#dedfe2', peta: 'blender/seragam-murid-kemas.webp' }, tali: { w: '#6b1222' } } },
  'seragam-l-murid-pendek': { asas: 'seragam-l-kemas', pendek: true, mat: { baju: { w: '#dedfe2', peta: 'blender/seragam-murid-kemas.webp' }, tali: { w: '#6b1222' } } },
  'seragam-l-pengawas': { asas: 'seragam-l-kemas', mat: { baju: { peta: 'blender/seragam-pengawas.webp' }, tali: { w: '#6b1222' } } },
  'seragam-p-murid': KURUNG('#dcdde0', '#4fa3b5'),
  'seragam-p-pengawas': { ...KURUNG('#86b4e4', '#17181b'), tudung: '#86b4e4' },
};
export const UNIFORM = { murid: { L: [['seragam-l-murid-pendek', 'Lengan pendek'], ['seragam-l-murid', 'Lengan panjang']], P: [['seragam-p-murid', 'Uniform murid']] }, pengawas: { L: [['seragam-l-pengawas', 'Uniform pengawas']], P: [['seragam-p-pengawas', 'Uniform pengawas']] } };
const pemuat = new T.TextureLoader();
// ---------- Avatar ----------
// Badan: rakaman gerakan manusia (aset/gerak.js). Muka: kerdipan, arah pandangan, pernafasan dan pertuturan dijana secara langsung.
const PUTIH = new T.Color('#e8e2da'), ke = (b, J) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new J(u.buffer); };
const lembut = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-dt * k));
/** Avatar modular: badan + muka + gaya kepala + pakaian (fail aset/b-*.js). Boleh ditukar bila-bila masa dengan pakai(). */
const failBahagian = new Map(), petaBahagian = new Map();
const ubah = (f, { mat = {}, buang = [] }) => ({ ...f, L: f.L.filter((e) => !buang.includes(e.nama)).map((e) => (mat[e.nama] ? { ...e, mat: { ...e.mat, ...mat[e.nama] } } : e)) });
/** Fail bahagian; uniform dan tudung sekolah (id+#warna) ialah variasi bahan bagi fail sedia ada. */
function muatFail(id) {
  if (failBahagian.has(id)) return failBahagian.get(id);
  const u = SERAGAM[id], [asal, warna] = id.split('+'); let p;
  if (u) p = muatFail(u.asas).then((f) => ({ ...ubah(f, u), pendek: u.pendek })); else if (warna) p = muatFail(asal).then((f) => ({ ...f, L: f.L.map((e) => (/^(tudung|rim)/.test(e.nama) ? { ...e, mat: { ...e.mat, ...KAIN(warna) } } : e)) }));
  else p = import(`../aset/b-${id}.js`).then((m) => (/^rambut-(panjang|bob)/.test(id) ? { ...m.default, L: m.default.L.map((e) => ({ ...e, labuh: 1 })) } : m.default));      // rambut labuh memang menutup telinga
  p.catch(() => failBahagian.delete(id)); failBahagian.set(id, p); return p;
}
const salinanPendek = new WeakMap(), lenganPendek = (e) => { if (!salinanPendek.has(e)) salinanPendek.set(e, { ...e, pendek: true }); return salinanPendek.get(e); };
const muatPeta = (n, warna = true) => { if (!petaBahagian.has(n)) petaBahagian.set(n, pemuat.loadAsync(aset(n)).then((t) => { t.flipY = false; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (warna) t.colorSpace = T.SRGBColorSpace; return t; })); return petaBahagian.get(n); };
// Geometri dinyahkod sekali bagi setiap bahagian dan dikongsi oleh semua avatar. Indeks ringan: bucu dalam sel 1.4 cm (muka 0.5 cm)
// yang sehala dan sekawasan tekstur dicantum
// (rambut: sebahagian helaian sahaja), jadi avatar rakan yang jauh memerlukan jauh lebih sedikit segi tiga tanpa data tambahan.
const geoAsas = new WeakMap(), SEL = 0.014;
function indeksRingan(G, e, I = G.index.array) {
  const P = G.attributes.position.array;
  if (e.mat.rambut) { const o = []; for (let i = 0; i < I.length; i += 3) if (((I[i] / 24) | 0) % 5 < 2) o.push(I[i], I[i + 1], I[i + 2]); return o; }
  // Lapisan dalam dan luar kain, serta sempadan tekstur, tidak dicantum: percantuman itu menyebabkan muka dan baju kelihatan pecah
  const n_ = G.attributes.normal, u_ = G.attributes.uv, sel = new Map(), wakil = new Uint32Array(P.length / 3), o = []; for (let i = 0; i < wakil.length; i++) { const S = e.nama === 'body' && P[i * 3 + 1] > 1.4 ? 0.005 : SEL, k = `${Math.round(P[i * 3] / S)},${Math.round(P[i * 3 + 1] / S)},${Math.round(P[i * 3 + 2] / S)},${n_ ? [n_.getX(i), n_.getY(i), n_.getZ(i)].map((v) => Math.round(v * 1.3)) : ''},${u_ ? [Math.floor(u_.getX(i) * 9), Math.floor(u_.getY(i) * 9)] : ''}`; if (!sel.has(k)) sel.set(k, i); wakil[i] = sel.get(k); }
  for (let i = 0; i < I.length; i += 3) { const a = wakil[I[i]], b = wakil[I[i + 1]], c = wakil[I[i + 2]]; if (a !== b && b !== c && a !== c) o.push(a, b, c); } return o;
}
const salinGeo = (B, morf) => { const G = new T.BufferGeometry(); for (const n in B.attributes) G.setAttribute(n, B.attributes[n]); G.setIndex(B.index); if (morf && B.morphAttributes.position) { G.morphTargetsRelative = true; G.morphAttributes.position = B.morphAttributes.position; } return G; };
const buangGeo = (G) => { for (const n of Object.keys(G.attributes)) G.deleteAttribute(n); if (!G.userData.indeksSendiri) G.index = null; G.dispose(); };   // atribut dikongsi: jangan padam penimbalnya
const buangJejaring = (j) => { buangGeo(j.userData.penuh); if (j.userData.ringan) buangGeo(j.userData.ringan); j.material.dispose(); j.customDepthMaterial?.dispose(); };
const TERSOROK = new Set(['teeth', 'tongue', 'eyelashes']);      // tidak kelihatan dari jauh
/** Tukar satu jejaring antara butiran penuh dan ringan. */
function tahapButiran(j, ringan) {
  const u = j.userData; if (ringan && !u.ringan) {
    const G = (u.ringan = salinGeo(u.asas, false)); if (j.name === 'body') { G.setIndex(indeksRingan(u.asas, u.e, u.penuh.index.array)); G.userData.indeksSendiri = true; } else G.setIndex((u.asas.userData.ringan ??= new T.BufferAttribute(new Uint32Array(indeksRingan(u.asas, u.e)), 1)));
  }
  j.geometry = ringan ? u.ringan : u.penuh; j.visible = !(ringan && TERSOROK.has(j.name)); j.castShadow = !ringan && !u.e.mat.lut;
}
/** Kedudukan bucu di sepanjang lengan atas: 0 bahu, 1 siku, lebih 1 lengan bawah dan tangan; -1 bukan lengan. */
function sepanjangLengan(G, rangka) {
  const P = G.attributes.position, J = G.attributes.skinIndex, W = G.attributes.skinWeight, o = new Float32Array(P.count).fill(-1), v = new T.Vector3();
  const tl = (n) => rangka.bones.findIndex((b) => b.name === n), di = (i) => new T.Vector3().setFromMatrixPosition(rangka.boneInverses[i].clone().invert());
  for (const s of ['Left', 'Right']) {
    const bahu = di(tl(s + 'Arm')), a = di(tl(s + 'ForeArm')).sub(bahu), L2 = a.lengthSq(), lengan = new Set(rangka.bones.map((b, i) => (b.name.startsWith(s) && /(Arm|Hand)/.test(b.name) ? i : -1)));
    for (let i = 0; i < P.count; i++) { let w = 0; for (let k = 0; k < 4; k++) if (lengan.has(J.getComponent(i, k))) w += W.getComponent(i, k); if (w > 0.5) o[i] = v.fromBufferAttribute(P, i).sub(bahu).dot(a) / L2; }
  }
  return o;
}
const HUJUNG_LENGAN = 0.74;      // lengan pendek berakhir sedikit di atas siku
function pendekkanLengan(G, rangka) {
  const t = sepanjangLengan(G, rangka), P = G.attributes.position, J = G.attributes.skinIndex, I = G.index.array, o = [], tl = (n) => rangka.bones.findIndex((b) => b.name === n), di = (n) => new T.Vector3().setFromMatrixPosition(rangka.boneInverses[tl(n)].clone().invert()), paksi = ['Left', 'Right'].map((s) => di(s + 'ForeArm').sub(di(s + 'Arm')));
  for (let i = 0; i < I.length; i += 3) if (Math.min(t[I[i]], t[I[i + 1]], t[I[i + 2]]) <= HUJUNG_LENGAN) o.push(I[i], I[i + 1], I[i + 2]);
  for (let i = 0; i < P.count; i++) if (t[i] > HUJUNG_LENGAN) { const a = paksi[P.getX(i) * paksi[0].x > 0 ? 0 : 1], d = t[i] - HUJUNG_LENGAN; P.setXYZ(i, P.getX(i) - a.x * d, P.getY(i) - a.y * d, P.getZ(i) - a.z * d); }      // ratakan hujung lengan
  // hujung lengan dilonggarkan sedikit supaya kulit tidak menembusi
  const bh = ['Left', 'Right'].map((s) => di(s + 'Arm')), v = new T.Vector3(); for (let i = 0; i < P.count; i++) if (t[i] > 0.35) { const q = P.getX(i) * paksi[0].x > 0 ? 0 : 1, a = paksi[q]; v.fromBufferAttribute(P, i).sub(bh[q]); v.addScaledVector(a, -v.dot(a) / a.lengthSq()).normalize().multiplyScalar(0.007 * T.MathUtils.smoothstep(t[i], 0.35, 0.7)); P.setXYZ(i, P.getX(i) + v.x, P.getY(i) + v.y, P.getZ(i) + v.z); }
  const W = G.attributes.skinWeight; for (let i = 0; i < P.count; i++) if (t[i] > 0.4) { const A = tl((P.getX(i) * paksi[0].x > 0 ? 'Left' : 'Right') + 'Arm'); J.setXYZW(i, A, 0, 0, 0); W.setXYZW(i, 1, 0, 0, 0); }      // tidak ikut siku
  G.setIndex(new T.BufferAttribute(new I.constructor(o), 1));
}
async function binaBahagian(e, rangka) {
  let B = geoAsas.get(e); if (!B) { geoAsas.set(e, (B = nyahkod(e))); if (e.pendek) pendekkanLengan(B, rangka); if (e.nama === 'baju' || e.nama === 'kain') tandaKain(B, rangka); if (!e.labuh && (e.mat.rambut || /rambut/.test(e.mat.peta || ''))) bukaTelinga(B, rangka); }
  const j = new T.SkinnedMesh(salinGeo(B, true), await binaBahan(e)), a = e.mat; j.userData.asas = B; j.userData.e = e; j.userData.penuh = j.geometry;
  j.name = e.nama; j.frustumCulled = false; j.castShadow = !a.lut; j.receiveShadow = !a.rambut && e.nama !== 'eyes'; if (a.lut) j.renderOrder = 2; j.bind(rangka, new T.Matrix4()); if (!a.lut) for (const m of [j.material].flat()) { m.userData.rangka = rangka; if (B.attributes.kainDuduk) m.defines = { ...m.defines, KAIN: 1, ...(e.nama === 'baju' ? { KAIN_LUAR: 1 } : {}) }; m.onBeforeCompile = sediaDuduk; } if (B.attributes.kainDuduk) { const D = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); D.userData.rangka = rangka; D.defines = { ...D.defines, KAIN: 1 }; D.onBeforeCompile = sediaDuduk; j.customDepthMaterial = D; } return j;
}
/** Lubang telinga bebas: segi tiga rambut yang jatuh di hadapan telinga dibuang. Pusat telinga diukur dari tulang kepala (ruang ikat). */
const TELINGA = { L: { y: 0.074, z: 0.031 }, P: { y: 0.062, z: 0.023 }, ry: 0.029, rz: 0.021 };
function bukaTelinga(G, rangka) {
  const i = rangka.bones.findIndex((b) => /Head$/.test(b.name)); if (i < 0) return; const k = new T.Vector3().setFromMatrixPosition(rangka.boneInverses[i].clone().invert()), P = G.attributes.position, I = G.index.array, dalam = (y, z, x) => Math.abs(x - k.x) > 0.055 && ((y - k.y - m.y) / TELINGA.ry) ** 2 + ((z - k.z - m.z) / TELINGA.rz) ** 2 < 1, m = k.y > 1.45 ? TELINGA.L : TELINGA.P, o = [];
  for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (!dalam((P.getY(a) + P.getY(b) + P.getY(c)) / 3, (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3, (P.getX(a) + P.getX(b) + P.getX(c)) / 3)) o.push(a, b, c); }
  if (o.length < I.length) G.setIndex(new T.BufferAttribute(new I.constructor(o), 1));
}
/** Kain panjang: x = bahagian yang mengikut kaki semasa duduk, y = bahagian betis berbanding paha. */
function tandaKain(G, rangka) {
  const P = G.attributes.position, J = G.attributes.skinIndex, W = G.attributes.skinWeight, o = new Float32Array(P.count * 2); let pinggul = 0, bawah = 0; const n = rangka.bones.map((b) => (/UpLeg$/.test(b.name) ? 1 : /(Leg|Foot|ToeBase)$/.test(b.name) ? 2 : b.name === 'Hips' ? 3 : 0));
  for (let i = 0; i < P.count; i++) { let a = 0, b = 0; for (let k = 0; k < 4; k++) { const w = W.getComponent(i, k), t = n[J.getComponent(i, k)]; if (t === 1) a += w; else if (t === 2) b += w; else if (t === 3 && P.getY(i) < 0.35) pinggul += w; } if (P.getY(i) < 0.35) bawah++; o[i * 2] = a + b > 0.05 ? T.MathUtils.smoothstep(0.8 - P.getY(i), 0.04, 0.26) : 0; o[i * 2 + 1] = a + b ? b / (a + b) : 0; }
  let dasar = 9; for (let i = 0; i < P.count; i++) dasar = Math.min(dasar, P.getY(i)); const labuh = !bawah && dasar < 0.66;      // baju kurung: tiada bahagian betis, tetapi hujungnya di atas kain mesti bergerak seperti kain itu
  if (!labuh && (pinggul < bawah * 0.1 || !bawah)) return;      // seluar atau baju pendek: setiap kaki berasingan
  G.setAttribute('kainDuduk', new T.BufferAttribute(o, 2));
}
/** Permukaan tempat duduk (0.42 m di semua ruang): kain dan badan di atas kerusi tidak turun melepasi permukaan ini. */
const TEMPAT = 0.42, sediaDuduk = function (S) {
  const r = this.userData.rangka; S.uniforms.tempat = r.tempat; S.uniforms.kakiKain = r.kaki; S.uniforms.beratDuduk = r.duduk;
  S.vertexShader = S.vertexShader.replace('#include <common>', `#include <common>
uniform float tempat;
#ifdef KAIN
attribute vec2 kainDuduk; uniform vec4 kakiKain; uniform float beratDuduk;
#endif`).replace('#include <skinning_vertex>', `#include <skinning_vertex>
  #ifdef KAIN
  if (beratDuduk < 1.0 && kainDuduk.x > 0.0) {      // berjalan dan berlari: bahagian depan kain mengikut kaki yang di hadapan, bahagian belakang mengikut kaki yang di belakang
    vec4 aL = getBoneMatrix(kakiKain.x) * skinVertex, aR = getBoneMatrix(kakiKain.y) * skinVertex;
    float dp = clamp((position.z - 0.02) / 0.09, -1.0, 1.0), hL = (bindMatrixInverse * aL).z, hR = (bindMatrixInverse * aR).z, bz = hL - hR;
    // Betis yang tergantung di bawah paha terangkat diikuti; betis yang dilipat ke belakang hampir tidak, supaya kain tidak berpintal
    float lt = max(0.85 - position.y, 0.05), bL = kainDuduk.y * mix(0.28, 0.85, smoothstep(0.28, 0.75, (hL - position.z) / lt)), bR = kainDuduk.y * mix(0.28, 0.85, smoothstep(0.28, 0.75, (hR - position.z) / lt));
    vec3 kL = (bindMatrixInverse * mix(aL, getBoneMatrix(kakiKain.z) * skinVertex, bL)).xyz, kR = (bindMatrixInverse * mix(aR, getBoneMatrix(kakiKain.w) * skinVertex, bR)).xyz;
    float kw = mix(smoothstep(-0.14, 0.14, position.x), smoothstep(-0.14, 0.14, bz * dp), abs(dp) * 0.9 * smoothstep(0.02, 0.16, abs(bz)));
    transformed = mix(transformed, mix(kR, kL, kw), kainDuduk.x * (1.0 - beratDuduk));
  }
  if (beratDuduk > 0.0 && kainDuduk.x > 0.0) {      // semasa duduk, kain mengikut purata kedua-dua kaki supaya kekal satu helaian
    vec4 kv = mix((getBoneMatrix(kakiKain.x) + getBoneMatrix(kakiKain.y)) * 0.5 * skinVertex, (getBoneMatrix(kakiKain.z) + getBoneMatrix(kakiKain.w)) * 0.5 * skinVertex, kainDuduk.y);
    transformed = mix(transformed, (bindMatrixInverse * kv).xyz, kainDuduk.x * beratDuduk);
    #ifdef KAIN_LUAR
    transformed += normalize(mix(vec3(0.0, 1.0, 0.0), objectNormal, 0.45)) * 0.02 * smoothstep(0.0, 0.5, kainDuduk.x) * beratDuduk;      // baju kekal di atas kain semasa duduk
    #endif
  }
  #endif
  if (tempat > 0.0) {
    vec4 dw = modelMatrix * vec4(transformed, 1.0); float dh = tempat - dw.y;
    float dk = smoothstep(0.34, 0.28, abs(transformed.x)) * smoothstep(0.27, 0.22, transformed.z) * smoothstep(-0.4, -0.3, transformed.z) * step(0.0, dh) * smoothstep(0.24, 0.18, dh);
    transformed.y += dh * dk;
  }`);
};
function nyahkod(e) {
  const p = ke(e.p, Uint16Array), P = new Float32Array(p.length); for (let i = 0; i < p.length; i++) P[i] = p[i] * e.s + e.a[i % 3];
  const u = ke(e.u, Int16Array), U = new Float32Array(u.length); for (let i = 0; i < u.length; i++) U[i] = u[i] * e.us;
  const G = new T.BufferGeometry(), at = (n, a, s, z = false) => G.setAttribute(n, new T.BufferAttribute(a, s, z));
  at('position', P, 3); at('normal', ke(e.n, Int8Array), 3, true); at('uv', U, 2); at('skinIndex', ke(e.j, Uint8Array), 4); at('skinWeight', ke(e.w, Uint8Array), 4, true); if (e.c) at('color', ke(e.c, Uint8Array), 4, true);
  G.setIndex(new T.BufferAttribute(ke(e.i, e.b ? Uint32Array : Uint16Array), 1));
  if (e.nama === 'body') {      // kulit di bawah kolar ditarik ke dalam sedikit supaya tidak menembusi baju semasa leher berpaling
    const N = G.attributes.normal; let tinggi = 0; for (let i = 1; i < P.length; i += 3) tinggi = Math.max(tinggi, P[i]); const leher = tinggi * 0.862; for (let i = 0; i < P.length / 3; i++) { const y = P[i * 3 + 1], k = T.MathUtils.smoothstep(leher - y, 0, 0.045) * (y > tinggi * 0.6 ? T.MathUtils.smoothstep(0.27 - Math.abs(P[i * 3]), 0, 0.07) : 0) * 0.012; if (k) { P[i * 3] -= N.getX(i) * k; P[i * 3 + 1] -= N.getY(i) * k; P[i * 3 + 2] -= N.getZ(i) * k; } }
  }
  if (e.m) { G.morphTargetsRelative = true; G.morphAttributes.position = e.m.map((m) => { const k = ke(m.k, Uint16Array), d = ke(m.d, Int16Array), q = new Float32Array(P.length); for (let i = 0; i < k.length; i++) for (let c = 0; c < 3; c++) q[k[i] * 3 + c] = d[i * 3 + c] * m.s; return new T.BufferAttribute(q, 3); }); }
  return G;
}
async function binaBahan(e) {
  const a = e.mat, M = new T.MeshStandardMaterial({ color: a.w || '#fff', roughness: a.r ?? 0.8, metalness: a.logam || 0, side: a.dua === 0 ? T.FrontSide : T.DoubleSide, alphaTest: a.alfa || 0, vertexColors: !!e.c });
  if (a.peta) { const k = `${a.peta}|${a.ulang}`; let t = petaBahagian.get(k) || await muatPeta(a.peta); if (a.ulang && !petaBahagian.has(k)) { t = t.clone(); t.repeat.set(...a.ulang); t.needsUpdate = true; petaBahagian.set(k, t); } M.map = await t; }
  if (a.norm) M.normalMap = await muatPeta(a.norm, false);
  if (a.lut) { M.transparent = true; M.depthWrite = false; } if (a.alfa) M.alphaToCoverage = true;
  return M;
}
export async function avatarModular(k) {
  const [A, gm] = await Promise.all([muatFail('asas' + k), import('../aset/gerak.js')]), g = new T.Group(), tulang = {}, muka = [], tl = A.tulang.map((b) => { const o = new T.Bone(); o.name = b.n; o.position.fromArray(b.t); o.quaternion.fromArray(b.q); return (tulang[b.n] = o); });
  A.tulang.forEach((b, i) => (b.p ? tulang[b.p] : g).add(tl[i])); g.updateMatrixWorld(true); const rangka = new T.Skeleton(tl); rangka.tempat = { value: -9 }; rangka.duduk = { value: 0 }; rangka.kaki = { value: new T.Vector4(...['LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'].map((n) => tl.findIndex((b) => b.name === n))) }; g.userData.tempat = rangka.tempat; g.userData.duduk = rangka.duduk; let gigi = null, badan = null, penuh = null;
  for (const e of A.L) { const j = await binaBahagian(e, rangka); g.add(j); if (j.morphTargetInfluences) muka.push(j.morphTargetInfluences); if (e.nama === 'teeth') gigi = j.material; if (e.nama === 'body') { badan = j; penuh = j.geometry.index.array.slice(); } }
  let wajahKini = wajahBaharu(k), muka_ = null;
  /** Selepas wajah atau butiran berubah: tampalan muka hanya pada butiran penuh, dan kening lukisannya menggantikan kening model. */
  const aturMuka = () => { const ada = !jauh && !!muka_?.material.map; if (muka_) muka_.visible = ada; g.children.forEach((j) => { if (j.name === 'eyebrows') j.visible = !ada; }); };
  const h = hidupkan(k === 'L' ? 'lelaki' : 'perempuan', gm.default[k === 'L' ? 'lelaki' : 'perempuan'], g, tulang, muka, gigi), dipakai = new Map(); let versi = 0, jauh = false;
  /** ids: gaya kepala dan pakaian. kasut: 'reka' atau 'reka#warna'; kosong = kasut yang sepadan dengan pakaian. */
  h.pakai = async (ids, kasut, wajah) => {
    if (sahWajah(wajah, k)) wajahKini = wajah;
    ids = ids.filter(Boolean); kasut = kasut || ids.map((i) => KASUT_BAJU[i]).find(Boolean); if (kasut) ids = [...ids, `kasut:${kasut}`];
    const petaMuka = muatMuka(wajahKini, k).catch(() => null);      // gagal dimuatkan: kekal dengan muka asal
    const u = ids.find((i) => SERAGAM[i]); if (u) ids = ids.map((i) => (i.startsWith('tudung-') ? `tudung-sekolah+${SERAGAM[u].tudung || '#dedfe2'}` : i));
    const v = ++versi, F = await Promise.all(ids.map((i) => (i.startsWith('kasut:') ? { L: [] } : muatFail(i)))), J = await Promise.all(F.map((f, i) => dipakai.has(ids[i]) ? dipakai.get(ids[i]) : ids[i].startsWith('kasut:') ? binaKasut(ids[i].slice(6), k, badan.userData.asas, rangka, ids.includes('p-martha') ? badan.material : null) : Promise.all(f.L.filter((e) => !(kasut && e.nama === 'kasut')).map((e) => binaBahagian(f.pendek && e.nama === 'baju' ? lenganPendek(e) : e, rangka))))); if (v !== versi) return false;
    for (const [id, l] of dipakai) if (!ids.includes(id)) { l.forEach((j) => { g.remove(j); buangJejaring(j); }); dipakai.delete(id); }
    J.forEach((l, i) => { l.forEach((j) => g.add(j)); dipakai.set(ids[i], l); });
    const tm = await petaMuka; if (v !== versi) return false;
    if (tm) { if (!muka_) g.add(muka_ = lapisMuka(badan, k)); if (muka_.material.map !== tm) { muka_.material.map = tm; muka_.material.needsUpdate = true; } } else if (muka_) muka_.material.map = null;
    g.children.forEach((j) => { if (j.isSkinnedMesh) pasangWajah(j, wajahKini, k); });
    const T_ = F.filter((f) => f.badan).map((f) => ke(f.badan, Uint8Array)), out = [], kulitLengan = F.some((f) => f.pendek) ? sepanjangLengan(badan.userData.asas, rangka) : null; for (let f = 0; f < penuh.length / 3; f++) if (T_.every((b) => (b[f >> 3] >> (7 - (f & 7))) & 1) || (kulitLengan && Math.min(kulitLengan[penuh[f * 3]], kulitLengan[penuh[f * 3 + 1]], kulitLengan[penuh[f * 3 + 2]]) > HUJUNG_LENGAN - 0.2)) out.push(penuh[f * 3], penuh[f * 3 + 1], penuh[f * 3 + 2]);
    const u_ = badan.userData; u_.penuh.setIndex(out); u_.penuh.userData.indeksSendiri = true; if (u_.ringan) { badan.geometry = u_.penuh; buangGeo(u_.ringan); u_.ringan = null; }
    h.R.kain = J.flat().some((j) => j.userData.asas.attributes.kainDuduk);
    h.R.larang = ids.some((i) => i.startsWith('tudung-labuh')) ? 'belakang' : null;   // tudung labuh menutup bahagian belakang
    h.ringan(jauh); return true;
  };
  /** Butiran ringan untuk avatar rakan yang jauh. */
  h.jejaring = () => g.children.filter((j) => j.isSkinnedMesh);
  h.ringan = (ya) => { jauh = ya; g.children.forEach((j) => { if (j.isSkinnedMesh) { if (j !== muka_) tahapButiran(j, ya); pasangWajah(j, wajahKini, k); } }); aturMuka(); };
  h.buang = () => { versi++; g.removeFromParent(); if (muka_) { muka_.removeFromParent(); buangGeo(muka_.geometry); muka_.material.dispose(); muka_ = null; }
    g.children.forEach((j) => { if (j.isSkinnedMesh) buangJejaring(j); }); dipakai.clear(); rangka.dispose(); };
  return h;
}
function hidupkan(jenis, D, g, tulang, muka, gigi) {
    const h_ = {};
    g.updateMatrixWorld(true);
    // Arah tapak tangan pada pose asal, disimpan dalam ruang tulang tangan (ibu jari berada di sebelah tapak)
    const V = () => new T.Vector3(), di = (n) => tulang[n].getWorldPosition(V()), tangan = ['Left', 'Right'].map((s) => {
      const H = di(s + 'Hand'), lat = di(s + 'HandIndex1').sub(di(s + 'HandPinky1')), n = lat.cross(di(s + 'HandMiddle1').sub(H)).normalize();
      if (n.dot(di(s + 'HandThumb3').sub(di(s + 'HandIndex1').add(H).multiplyScalar(0.5))) < 0) n.negate();
      return { s, lain: s === 'Left' ? 'Right' : 'Left', arah: s === 'Left' ? 1 : -1, paha: (s === 'Left' ? 'Right' : 'Left') + 'UpLeg', lutut: (s === 'Left' ? 'Right' : 'Left') + 'Leg', maju: tulang[s + 'HandMiddle1'].position.clone().normalize(), tapak: n.applyQuaternion(tulang[s + 'Hand'].getWorldQuaternion(new T.Quaternion()).invert()) };
    });
// Pose jari dikira daripada arah tapak tangan: 'lurus' (jari rapat, hampir lurus) dan 'genggam' (penumbuk)
    const POSE = { lurus: { jari: [[7, 11, 7], [9, 13, 8], [11, 15, 9], [13, 17, 10]], ibu: [[0.80, 0.42, 0.42], [0.97, 0.02, 0.24], [0.98, -0.08, 0.16]] }, genggam: { jari: [[74, 98, 62], [78, 100, 62], [80, 100, 62], [82, 98, 60]], ibu: [[0.72, 0.30, 0.62], [0.55, -0.38, 0.74], [0.12, -0.96, 0.25]] }, capai: { sebar: 0.17, jari: [[6, 14, 9], [13, 18, 11], [21, 22, 13], [20, 20, 12]], ibu: [[0.66, 0.44, 0.60], [0.84, 0.20, 0.50], [0.93, 0.06, 0.36]] }, tunjuk: { sebar: 0.05, jari: [[2, 5, 3], [58, 82, 48], [72, 92, 55], [80, 96, 58]], ibu: [[0.68, 0.52, 0.52], [0.84, 0.30, 0.45], [0.90, 0.10, 0.42]] }, lentik: { jari: [[-8, -9, -7], [-12, -11, -8], [-16, -13, -9], [-20, -15, -10]], ibu: [[0.62, 0.60, 0.5], [0.85, 0.35, 0.3], [0.9, 0.3, 0.05]] } };
    const jari = [];
    for (const { s } of tangan) {
      const H = di(s + 'Hand'), F = di(s + 'HandMiddle1').sub(H).normalize(), L = di(s + 'HandIndex1').sub(di(s + 'HandPinky1')), P = V().crossVectors(L, F).normalize();
      if (P.dot(di(s + 'HandThumb3').sub(di(s + 'HandIndex1').add(H).multiplyScalar(0.5))) < 0) P.negate(); L.addScaledVector(F, -L.dot(F)).normalize();
      const paksi = V().crossVectors(F, P), dunia = (n) => tulang[n].getWorldQuaternion(new T.Quaternion()), qH = dunia(s + 'Hand');
      const hala = (n, i) => di(n + Math.min(i + 1, 3)).sub(di(n + Math.min(i, 2))).normalize();
      const sudut = {}; for (const m in POSE) sudut[m] = {};
      ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'].forEach((nj, x) => { const n = s + 'Hand' + nj; for (const m in POSE) { let ibu = qH, jum = 0; for (let i = 1; i <= 3; i++) {
        const d = hala(n, i), q = new T.Quaternion(); if (nj === 'Thumb') { const [a, b, c] = POSE[m].ibu[i - 1]; q.setFromUnitVectors(d, V().addScaledVector(F, a).addScaledVector(L, b).addScaledVector(P, c).normalize()); }
        else { jum += POSE[m].jari[x][i - 1] * Math.PI / 180; const sebar = (1.5 - x) * (POSE[m].sebar ?? (m === 'lurus' ? -0.02 : 0.02)); q.setFromAxisAngle(paksi, jum).multiply(new T.Quaternion().setFromUnitVectors(d, V().copy(F).addScaledVector(L, sebar).normalize())); }
        const w = q.multiply(dunia(n + i)); sudut[m][n + i] = ibu.clone().invert().multiply(w); ibu = w; } } });
      for (const n in sudut.lurus) jari.push({ s, b: tulang[n], a: sudut.lurus[n], z: sudut.genggam[n], l: sudut.lentik[n], c: sudut.capai[n], t: sudut.tunjuk[n] });
    }
    // ---------- Pegangan pensel tiga jari (tangan kanan) ----------
    // Hujung telunjuk di atas pensel, ibu jari di sisi, jari tengah menyokong dari bawah; batang pensel bersandar pada pangkal telunjuk. Diselesaikan sekali daripada ukuran tangan sebenar.
    const pensel = (() => {
      const s = 'RightHand', H = di(s), F = di(s + 'Middle1').sub(H).normalize(), L = di(s + 'Index1').sub(di(s + 'Pinky1')), P = V().crossVectors(L, F).normalize(), th = di(s + 'Thumb3').sub(di(s + 'Index1').add(H).multiplyScalar(0.5)); if (P.dot(th) < 0) P.negate(); L.addScaledVector(F, -L.dot(F)).normalize();
      const paksi = V().crossVectors(F, P), dunia = (n) => tulang[n].getWorldQuaternion(new T.Quaternion()), ukur = (nj) => { const a = [1, 2, 3].map((i) => di(s + nj + i)), l = [a[0].distanceTo(a[1]), a[1].distanceTo(a[2])]; return { a, l: [...l, l[1] * (nj === 'Thumb' ? 0.8 : 0.82)] }; };
      const I = ukur('Index'), M_ = ukur('Middle'), B = ukur('Thumb'), LI = I.l[0] + I.l[1] + I.l[2], ti = (o, f, l, p) => o.clone().addScaledVector(F, f).addScaledVector(L, l).addScaledVector(P, p);
      const C = ti(I.a[0], LI * 0.4, LI * 0.06, LI * 0.64), W = ti(I.a[0], LI * 0.02, LI * 0.23, LI * 0.02), atas = W.sub(C).normalize(), hujung = C.clone().addScaledVector(atas, -0.03), tegak = (f, l, p) => { const v = V().addScaledVector(F, f).addScaledVector(L, l).addScaledVector(P, p); return v.addScaledVector(atas, -v.dot(atas)).normalize(); };
      const sasar = { Index: C.clone().addScaledVector(tegak(1, 0.25, -0.35), 0.0115), Middle: C.clone().addScaledVector(atas, -0.007).addScaledVector(tegak(0.25, -1, 0.1), 0.012), Thumb: C.clone().addScaledVector(atas, 0.006).addScaledVector(tegak(-0.45, 1, 0.3), 0.0125) }, arah = {}, lipat = {};
      for (const [nj, u] of [['Index', I], ['Middle', M_]]) { let baik = 9; for (let a = 0; a <= 85; a += 2.5) for (let b = 5; b <= 100; b += 2.5) for (let c = -0.35; c <= 0.36; c += 0.05) { const d = V().copy(F).addScaledVector(L, c).normalize(), q = [a, a + b, a + b * 1.45].map((x) => d.clone().applyAxisAngle(paksi, x * Math.PI / 180)), t = u.a[0].clone(); q.forEach((x, i) => t.addScaledVector(x, u.l[i])); const j = t.distanceTo(sasar[nj]) + Math.abs(c) * 0.004 + (b > 75 ? (b - 75) * 0.0002 : 0); if (j < baik) { baik = j; arah[nj] = q; lipat[nj] = [a, b]; } } }
      { const p = [B.a[0].clone()], d0 = [[0.7, 0.42, 0.55], [0.85, 0.12, 0.5], [0.9, -0.12, 0.42]]; d0.forEach(([f, l, q], i) => p.push(ti(p[i], f, l, q).sub(p[i]).setLength(B.l[i]).add(p[i]))); for (let n = 0; n < 40; n++) { p[3].copy(sasar.Thumb); for (let i = 2; i >= 0; i--) p[i].sub(p[i + 1]).setLength(B.l[i]).add(p[i + 1]); p[0].copy(B.a[0]); for (let i = 1; i <= 3; i++) p[i].sub(p[i - 1]).setLength(B.l[i - 1]).add(p[i - 1]); } arah.Thumb = [0, 1, 2].map((i) => p[i + 1].clone().sub(p[i]).normalize()); }
      for (const [nj, sd, sb] of [['Ring', [lipat.Middle[0] + 7, lipat.Middle[1] + 16, 48], 0.02], ['Pinky', [lipat.Middle[0] + 12, lipat.Middle[1] + 22, 50], 0]]) { let j = 0; const d = V().copy(F).addScaledVector(L, sb).normalize(); arah[nj] = sd.map((x) => d.clone().applyAxisAngle(paksi, (j += x) * Math.PI / 180)); }
      const Q = {}, sendi = { Ring: [], Pinky: [] }; for (const nj in arah) { const u = ukur(nj); let ibu = dunia(s); if (sendi[nj]) { let t = u.a[0].clone(); sendi[nj].push(t); arah[nj].forEach((d, i) => { t = t.clone().addScaledVector(d, u.l[i]); sendi[nj].push(t); }); } for (let i = 1; i <= 3; i++) { const d = di(s + nj + Math.min(i + 1, 3)).sub(di(s + nj + Math.min(i, 2))).normalize(), w = new T.Quaternion().setFromUnitVectors(d, arah[nj][i - 1]).multiply(dunia(s + nj + i)); Q[s + nj + i] = ibu.clone().invert().multiply(w); ibu = w; } }
      // Orientasi tangan semasa menulis: pensel condong ke belah bahu kanan, sisi kelingking berehat di atas kertas
      const titik = [...sendi.Pinky.slice(0, 3), ...sendi.Ring.slice(1, 3)].map((v) => v.clone().sub(hujung)), tumit = H.clone().addScaledVector(L, -0.02).sub(hujung), mahuF = V().set(0.5, -0.12, 0.86).normalize(), mahuT = V().set(0.8, -0.5, -0.32).normalize(), mahuU = V().set(-0.5, 0.72, -0.48).normalize(), x0 = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(mahuF, mahuT.clone().addScaledVector(mahuF, -mahuT.dot(mahuF)).normalize()), mahuF, mahuT.clone().addScaledVector(mahuF, -mahuT.dot(mahuF)).normalize()).multiply(new T.Matrix4().makeBasis(V().crossVectors(F, P), F, P).transpose())); let q = x0, nilai = 99;
      // Cari putaran di sekitar pose sasaran supaya kelingking dan sisi tapak tangan menyentuh kertas serentak dengan mata pensel
      for (let a = -45; a <= 45; a += 5) for (let b = -40; b <= 40; b += 5) for (let c = -40; c <= 40; c += 5) { const x = new T.Quaternion().setFromEuler(new T.Euler(a * Math.PI / 180, b * Math.PI / 180, c * Math.PI / 180)).multiply(x0), r = Math.min(...titik.map((v) => v.clone().applyQuaternion(x).y)), h = tumit.clone().applyQuaternion(x).y, u = atas.clone().applyQuaternion(x), n = Math.abs(r - 0.0085) * 60 + Math.abs(h - 0.02) * 28 + (1 - u.dot(mahuU)) * 1.6 + (1 - F.clone().applyQuaternion(x).dot(mahuF)) * 1.0 + (1 - P.clone().applyQuaternion(x).dot(mahuT)) * 0.8 + (r < 0.005 ? 1 : 0); if (n < nilai) { nilai = n; q = x; } }
      const asas = new T.Matrix4().makeBasis(V().crossVectors(F, P), F, P); return { Q, f: F.clone().applyQuaternion(q), t: P.clone().applyQuaternion(q), tip: hujung.sub(H), atas,
        /** Kedudukan mata pensel relatif kepada pergelangan, dan arah batang, bagi tangan berarah f dan bertapak t (dunia). */
        letak(f, t) { const y = f.clone().normalize(), z = t.clone().addScaledVector(y, -t.dot(y)).normalize(), r = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(y, z), y, z).multiply(asas.clone().transpose())); return { tip: this.tip.clone().applyQuaternion(r), atas: this.atas.clone().applyQuaternion(r) }; } };
    })();
    const pegangPensel = (w) => { if (w < 0.002) return; for (const n in pensel.Q) tulang[n].quaternion.slerp(pensel.Q[n], w); genggam.Right = -9; };
    const genggam = { Left: -9, Right: -9 }, kepal = (s, w) => { if (Math.abs(w - genggam[s]) < 0.004) return; genggam[s] = w; for (const q of jari) if (q.s === s) q.b.quaternion.copy(q.a).slerp(w < 0 ? q.l : q.z, Math.abs(w)); }; kepal('Left', 0); kepal('Right', 0);
    /** Tangan terbuka semula jadi: jari sedikit berenggang dan melentur, ibu jari terpisah (mencapai objek). */
    const bukaJari = (s, w) => { if (w < 0.002) return; for (const q of jari) if (q.s === s) q.b.quaternion.slerp(q.c, w); genggam[s] = -9; };
    /** Menyentuh: telunjuk lurus, tiga jari lain dilipat, ibu jari terbuka (menekan skrin, mencapai fail). */
    const tunjukJari = (s, w) => { if (w < 0.002) return; for (const q of jari) if (q.s === s) q.b.quaternion.slerp(q.t, w); genggam[s] = -9; };
    // Putar satu tulang dengan putaran dalam ruang dunia
    const qd = new T.Quaternion(), qp = new T.Quaternion(), putar = (b, r) => { b.parent.getWorldQuaternion(qp); b.quaternion.premultiply(qd.copy(qp).invert().multiply(r).multiply(qp)); b.updateWorldMatrix(false, true); };
    const halaKe = (b, hujung, sasar, w) => { const asal = hujung.getWorldPosition(V()).sub(b.getWorldPosition(V())).normalize(); putar(b, new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(asal, sasar.normalize()), w)); };
    /** Ayunan lengan: positif apabila tangan sebelah itu ke hadapan. */
    const ayunan = (h, hadapan) => di(h.lutut).sub(di(h.paha)).normalize().dot(hadapan) - 0.18;
    /** Berjalan: dada berpusing sedikit bertentangan dengan pinggul dan setiap bahu mengikut tangan yang dihayun; kepala kekal ke hadapan. */
    function bahuBerayun(hadapan, w) {
      const kiri = tangan.find((h) => h.s === 'Left'), a = {}; for (const h of tangan) a[h.s] = T.MathUtils.clamp(ayunan(h, hadapan) / 0.42, -1, 1);
      const luar = di('LeftArm').sub(di('RightArm')).setY(0).normalize(), paksi = V().crossVectors(luar, hadapan).normalize(), pusing = (a.Left - a.Right) * 0.5 * w; if (!kiri) return;
      for (const n of ['Spine1', 'Spine2']) putar(tulang[n], new T.Quaternion().setFromAxisAngle(paksi, pusing * 0.06)); putar(tulang.Neck, new T.Quaternion().setFromAxisAngle(paksi, -pusing * 0.1));
      for (const h of tangan) { const l = di(h.s + 'Arm').sub(di(h.lain + 'Arm')).normalize(); putar(tulang[h.s + 'Shoulder'], new T.Quaternion().setFromAxisAngle(V().crossVectors(l, hadapan).normalize(), a[h.s] * 0.15 * w).premultiply(new T.Quaternion().setFromAxisAngle(V().crossVectors(l, V().set(0, 1, 0)).normalize(), Math.abs(a[h.s]) * 0.05 * w))); }
    }
    /** Lengan santai: rapat ke badan, siku hampir lurus, tapak menghadap paha (menghadap riba semasa duduk). */
    function kemasLengan(santai, rehat, hayun) {
      g.updateWorldMatrix(true, true); const hadapan = V().set(Math.sin(R.ry), 0, Math.cos(R.ry)).applyQuaternion(g.parent ? g.parent.getWorldQuaternion(new T.Quaternion()) : new T.Quaternion());
      if (hayun > 0.001) bahuBerayun(hadapan, hayun);
      for (const h of tangan) {
        const lengan = tulang[h.s + 'Arm'], depan = tulang[h.s + 'ForeArm'], tg = tulang[h.s + 'Hand'];
        const luar = di(h.s + 'Arm').sub(di(h.lain + 'Arm')).setY(0).normalize();
        if (santai > 0.001) {
          const a = di(h.s + 'ForeArm').sub(di(h.s + 'Arm')).normalize(); a.addScaledVector(luar, (jenis === 'lelaki' ? 0.13 : 0.26) - a.dot(luar));   // perempuan: ruang untuk baju kurung yang kembang
          // Hayunan: lengan bergerak bertentangan dengan paha sebelah yang sama, iaitu seiring dengan paha sebelah lagi
          const ayun = ayunan(h, hadapan); if (hayun > 0.001) a.addScaledVector(hadapan, hayun * (ayun * 0.72 + 0.02 - a.dot(hadapan)));
          if (hayun < 0.999) a.addScaledVector(hadapan, (1 - hayun) * (-0.01 - a.dot(hadapan)) * 0.9);      // berdiri: lengan tergantung lurus di sisi, tidak ke belakang
          halaKe(lengan, depan, a, santai);
          const atas = di(h.s + 'ForeArm').sub(di(h.s + 'Arm')).normalize(), bawah = di(h.s + 'Hand').sub(di(h.s + 'ForeArm')).normalize(); bawah.lerp(atas, 0.68);
          // Siku: sedikit bengkok sepanjang hayunan, lebih bengkok apabila tangan ke hadapan
          if (hayun > 0.001) { const lentur = 0.2 + 0.5 * T.MathUtils.smoothstep(ayun, -0.3, 0.42), tegakLurus = hadapan.clone().addScaledVector(atas, -hadapan.dot(atas)).normalize(); bawah.lerp(atas.clone().multiplyScalar(Math.cos(lentur)).addScaledVector(tegakLurus, Math.sin(lentur)), hayun); }
          halaKe(depan, tg, bawah, santai);
        }
        // Pergelangan hampir selari dengan lengan bawah
        halaKe(tg, tulang[h.s + 'HandMiddle1'], di(h.s + 'Hand').sub(di(h.s + 'ForeArm')).normalize(), 0.85 * santai + 0.4 * (1 - santai) * (1 - rehat));
        const paksi = di(h.s + 'Hand').sub(di(h.s + 'ForeArm')).normalize(), n = V().copy(h.tapak).applyQuaternion(tg.getWorldQuaternion(new T.Quaternion()));
        const mahu = luar.clone().negate().lerp(V().set(0, -1, 0), rehat);
        n.addScaledVector(paksi, -n.dot(paksi)).normalize(); mahu.addScaledVector(paksi, -mahu.dot(paksi)).normalize();
        const sudut = Math.atan2(V().crossVectors(n, mahu).dot(paksi), n.dot(mahu));
        putar(depan, new T.Quaternion().setFromAxisAngle(paksi, sudut * 0.6)); putar(tg, new T.Quaternion().setFromAxisAngle(paksi, sudut * 0.4));
      }
    }
    // ---------- Pose berdiri ----------
    // Setiap lengan: [tulang rujukan, sasaran pergelangan, arah siku, arah jari, arah tapak, lenturan jari]. x: ke luar badan (positif = sebelah tangan itu), y: atas, z: hadapan.
    // Sasaran diukur dari tulang rujukan, dikali saiz badan; tangan ditempatkan dengan kinematik songsang.
    const LELAKI = {
      peluk: { w: 3, Right: ['Spine1', [-0.125, 0.085, 0.215], [0.75, -0.65, 0.25], [-0.86, 0.12, -0.42], [-0.35, 0, -0.94], 0.1], Left: ['Spine1', [-0.085, 0.045, 0.185], [0.75, -0.65, 0.2], [-0.92, 0.3, -0.12], [-0.1, 0.1, -1], 0.12] },
      poket: { w: 2, Right: ['Hips', [0.182, -0.005, 0.035], [0.75, 0.1, -0.7], [-0.3, -0.93, 0.2], [-0.95, 0.25, 0], 0.25], Left: ['Hips', [0.182, -0.005, 0.035], [0.75, 0.1, -0.7], [-0.3, -0.93, 0.2], [-0.95, 0.25, 0], 0.25] },
    };
    LELAKI.poketKanan = { w: 1.5, Right: LELAKI.poket.Right }; LELAKI.poketKiri = { w: 1.5, Left: LELAKI.poket.Left };
    const PEREMPUAN = {
      temu: { w: 3, Right: ['Hips', [0.07, 0.055, 0.215], [0.9, -0.1, -0.35], [-0.93, -0.3, 0.12], [-0.05, -0.25, -0.97], 0.2], Left: ['Hips', [0.075, 0.045, 0.19], [0.9, -0.1, -0.35], [-0.93, -0.33, 0.1], [-0.05, -0.25, -0.97], 0.22] },
      belakang: { w: 2, Right: ['Hips', [0.045, 0.0, -0.2], [0.85, 0, -0.5], [-0.85, -0.5, -0.05], [0, 0.05, -1], 0.3], Left: ['Hips', [0.05, 0.015, -0.175], [0.85, 0, -0.5], [-0.85, -0.5, -0.05], [0, 0.05, -1], 0.3] },
    };
    const POSE_DIRI = jenis === 'lelaki' ? LELAKI : PEREMPUAN, saiz = (di('Head').y - di('LeftFoot').y) / 1.5, asalRujuk = {}; for (const n of ['Hips', 'Spine1']) asalRujuk[n] = tulang[n].getWorldQuaternion(new T.Quaternion()).invert();
    const panjang = {}; for (const h of tangan) panjang[h.s] = [di(h.s + 'ForeArm').distanceTo(di(h.s + 'Arm')), di(h.s + 'Hand').distanceTo(di(h.s + 'ForeArm'))];
    const asasTangan = (F, P) => { const y = F.clone().normalize(), z = P.clone().addScaledVector(y, -P.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(y, z), y, z)); };
    for (const h of tangan) h.songsang = asasTangan(h.maju, h.tapak).invert();
    const S = { pose: null, w: 0, lama: 0, tukar: 1.2 + Math.random() * 3 };
    /** Pilih pose seterusnya secara rawak; antara dua pose, tangan kembali ke sisi dahulu. */
    function pilihPose(dt, diam) {
      if (R.poseUji !== undefined) { S.pose = R.poseUji; S.w = S.pose ? R.wUji ?? 1 : 0; return; }
      S.tukar -= dt; const boleh = diam && !R.tenang; if (!diam) S.tukar = Math.max(S.tukar, 1.4);
      const kekal = boleh && S.tukar > 0; if (S.pose) { S.w = Math.max(0, Math.min(1, S.w + dt * (kekal ? 1.15 : boleh ? -1.15 : -3.2))); if (!S.w) { S.lama = S.pose; S.pose = null; S.tukar = boleh ? 1.5 + Math.random() * 5 : 1.4; } }
      else if (boleh && S.tukar <= 0) { const c = Object.keys(POSE_DIRI).filter((k) => k !== S.lama && k !== R.larang); let j = c.reduce((n, k) => n + POSE_DIRI[k].w, 0) * Math.random(); S.pose = c.find((k) => (j -= POSE_DIRI[k].w) <= 0) || c[0] || 'temu'; S.tukar = 8 + Math.random() * 9; }
    }
    function tanganBerpose(asasKepal) {
      const w = S.w * S.w * (3 - 2 * S.w);
      for (const h of tangan) {
        const p = S.pose && w > 0.002 && POSE_DIRI[S.pose][h.s]; kepal(h.s, p ? asasKepal + (p[5] - asasKepal) * w : asasKepal); if (!p) continue;
        const A = tulang[h.s + 'Arm'], B = tulang[h.s + 'ForeArm'], C = tulang[h.s + 'Hand'], dulu = [A, B, C].map((b) => b.quaternion.clone());
        const putarBadan = tulang[p[0]].getWorldQuaternion(new T.Quaternion()).multiply(asalRujuk[p[0]]), ruang = ([x, y, z]) => V().set(x * h.arah, y, z).applyQuaternion(putarBadan);
        const bahu = di(h.s + 'Arm'), sasar = di(p[0]).add(ruang(p[1]).multiplyScalar(saiz)), [l1, l2] = panjang[h.s], u = sasar.clone().sub(bahu), d = Math.min(u.length(), (l1 + l2) * 0.996); u.normalize();
        const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), t = Math.sqrt(Math.max(0, l1 * l1 - k * k)), kutub = ruang(p[2]); kutub.addScaledVector(u, -kutub.dot(u)).normalize();
        halaKe(A, B, u.clone().multiplyScalar(k).addScaledVector(kutub, t), 1); halaKe(B, C, bahu.clone().addScaledVector(u, d).sub(di(h.s + 'ForeArm')), 1);
        const F = ruang(p[3]), P = ruang(p[4]), paksi = di(h.s + 'Hand').sub(di(h.s + 'ForeArm')).normalize(), n = V().copy(h.tapak).applyQuaternion(C.getWorldQuaternion(new T.Quaternion())), m = P.clone();
        n.addScaledVector(paksi, -n.dot(paksi)).normalize(); m.addScaledVector(paksi, -m.dot(paksi)).normalize(); putar(B, new T.Quaternion().setFromAxisAngle(paksi, Math.atan2(V().crossVectors(n, m).dot(paksi), n.dot(m)) * 0.75));
        C.quaternion.copy(B.getWorldQuaternion(new T.Quaternion()).invert().multiply(asasTangan(F, P)).multiply(h.songsang));
        if (w < 0.999) [A, B, C].forEach((b, i) => { const q = b.quaternion.clone(); b.quaternion.copy(dulu[i]).slerp(q, w); }); A.updateWorldMatrix(false, true);
      }
    }
    // ---------- Tarian dan silat (koreografi dalam tari.js) ----------
    const RANTAI = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand'].filter((n) => tulang[n]);
    const ikat = {}, ikatT = {}, ikatP = {}; for (const n of RANTAI) { ikat[n] = tulang[n].getWorldQuaternion(new T.Quaternion()); ikatT[n] = tulang[n].quaternion.clone(); ikatP[n] = di(n); }
    const lebarKaki = Math.max(0, Math.abs(ikatP.LeftFoot.x) - 0.105 * saiz);        // pose asal berdiri mengangkang
    const TR = { w: 0, id: null, t: 0 }, eT = new T.Euler(0, 0, 0, 'YXZ'), qE = (a) => new T.Quaternion().setFromEuler(eT.set(a[1], a[0], a[2], 'YXZ')), tetap = (n, q) => { const b = tulang[n]; b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q)); b.updateWorldMatrix(false, false); };
    function duaTulang(A, B, C, bahu, sasar, l1, l2, kutub) {
      const u = sasar.clone().sub(bahu), d = Math.min(u.length(), (l1 + l2) * 0.997); u.normalize(); const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), t = Math.sqrt(Math.max(0, l1 * l1 - k * k)); kutub.addScaledVector(u, -kutub.dot(u)).normalize();
      halaKe(A, B, u.clone().multiplyScalar(k).addScaledVector(kutub, t), 1); halaKe(B, C, bahu.clone().addScaledVector(u, d).sub(B.getWorldPosition(V())), 1);
    }
    const JG = { f: 0 };
    /** Joging menggantikan klip larian; beratnya mengikut peralihan klip itu. */
    function joging(dt, laju, w) { if (w < 0.003) return; JG.f = (JG.f + dt / TEMPOH_JOGING(laju)) % 1; g.updateWorldMatrix(true, true); gayakan(sasaranJoging(JG.f, laju, jenis !== 'lelaki'), w); }
    function menari(dt) {
      if (R.tari && R.tari !== TR.id && TR.w < 0.02) { TR.id = R.tari; TR.t = RENTAK[TR.id] ? Date.now() / 1000 % RENTAK[TR.id] : 0; }
      if (!TR.id) { TR.w = 0; return; } const mahu = R.tari && R.tari === TR.id ? 1 : 0; TR.w = Math.max(0, Math.min(1, TR.w + dt * (mahu ? 2.4 : -3))); if (!TR.w) { TR.id = null; return; } TR.t += dt;
      gayakan(sasaranTari(TR.id, TR.t, jenis !== 'lelaki'), TR.w * TR.w * (3 - 2 * TR.w));
    }
    /** Selesaikan sasaran badan o dengan kinematik songsang dan campurkan dengan berat w. */
    function gayakan(o, w) {
      const dulu = RANTAI.map((n) => tulang[n].quaternion.clone()), hd = tulang.Hips.position.clone();
      const Q0 = g.getWorldQuaternion(new T.Quaternion()).multiply(qE([o.ry || 0, 0, 0])), O = g.getWorldPosition(V()), ke = (x, y, z) => V().set(x, y, z).applyQuaternion(Q0).add(O);
      const qh = Q0.clone().multiply(qE(o.hr)), tegak = (p, h) => V().set(p[0] * h.arah, p[1], p[2]); let dada = qh;
      if (o.atas) dada = tulang.Spine2.getWorldQuaternion(new T.Quaternion()).multiply(ikat.Spine2.clone().invert()); else {
      if (o.lantai) o.h[1] -= ikatP.Hips.y / saiz;
      tulang.Hips.position.copy(g.worldToLocal(ke(ikatP.Hips.x + o.h[0] * saiz, ikatP.Hips.y + o.h[1] * saiz, ikatP.Hips.z + o.h[2] * saiz))); tetap('Hips', qh.clone().multiply(ikat.Hips));
      ['Spine', 'Spine1', 'Spine2'].forEach((n, i) => { dada = qh.clone().multiply(qE(o.d.map((v) => v * (i + 1) / 3))); tetap(n, dada.clone().multiply(ikat[n])); });
      const leher = dada.clone().slerp(Q0.clone().multiply(qE([o.d[0] * 0.6 + o.k[0], o.k[1], o.k[2]])), 0.5); tetap('Neck', leher.clone().multiply(ikat.Neck)); tetap('Head', Q0.clone().multiply(qE([o.d[0] * 0.4 + o.k[0], o.k[1], o.k[2]])).multiply(ikat.Head)); }
      for (const h of tangan) { const n = h.s; if (!o.atas) {
        // Kaki: buku lali ke sasaran, lutut mengikut arah tapak
        const k = o[h.s === 'Left' ? 'kL' : 'kR'], qk = Q0.clone().multiply(qE([k[3] * h.arah, k[4], 0])), a = ikatP[n + 'Foot'], naik = Math.sin(Math.max(0, k[4])) * 0.12 * saiz;
        for (const x of ['UpLeg', 'Leg']) tulang[n + x].quaternion.copy(ikatT[n + x]); tulang[n + 'UpLeg'].updateWorldMatrix(false, true);
        duaTulang(tulang[n + 'UpLeg'], tulang[n + 'Leg'], tulang[n + 'Foot'], di(n + 'UpLeg'), ke((Math.abs(a.x) - lebarKaki + k[0] * saiz) * h.arah, a.y + k[1] * saiz + naik, a.z + k[2] * saiz), ikatP[n + 'Leg'].distanceTo(ikatP[n + 'UpLeg']), ikatP[n + 'Foot'].distanceTo(ikatP[n + 'Leg']), (o.lutut ? tegak(o.lutut, h) : V().set(Math.sin(k[3] * h.arah) * 0.8 + 0.06 * h.arah, 0, 1)).applyQuaternion(Q0));
        tetap(n + 'Foot', qk.multiply(ikat[n + 'Foot'])); if (tulang[n + 'ToeBase']) tulang[n + 'ToeBase'].quaternion.copy(ikatT[n + 'ToeBase']).premultiply(qd.setFromAxisAngle(V().set(1, 0, 0).applyQuaternion(ikat[n + 'Foot'].clone().invert()), -Math.max(0, k[1] > 0.12 ? 0 : k[4]) * 0.85)); }
        // Tangan: relatif kepada bahu dalam ruang dada; bahu naik sedikit apabila tangan tinggi
        const m = o[h.s === 'Left' ? 'L' : 'R']; if (!m) continue; const ruang = (v) => tegak(v, h).applyQuaternion(dada); for (const x of ['Shoulder', 'Arm', 'ForeArm', 'Hand']) tulang[n + x].quaternion.copy(ikatT[n + x]); tulang[n + 'Shoulder'].updateWorldMatrix(false, true);
        const angkat = Math.max(0, m.p[1] + 0.25) * 0.28; if (angkat) putar(tulang[n + 'Shoulder'], new T.Quaternion().setFromAxisAngle(ruang([0, 0, 1]), angkat));
        const [l1, l2] = panjang[n], bahu = di(n + 'Arm'), A = tulang[n + 'Arm'], B = tulang[n + 'ForeArm'], C = tulang[n + 'Hand']; duaTulang(A, B, C, bahu, ruang(m.p).multiplyScalar(l1 + l2).add(bahu), l1, l2, ruang(m.s));
        const F = ruang(m.f), P = ruang(m.t), paksi = di(n + 'Hand').sub(di(n + 'ForeArm')).normalize(), nn = V().copy(h.tapak).applyQuaternion(C.getWorldQuaternion(new T.Quaternion())), mm = P.clone();
        nn.addScaledVector(paksi, -nn.dot(paksi)).normalize(); mm.addScaledVector(paksi, -mm.dot(paksi)).normalize(); const pusing = Math.atan2(V().crossVectors(nn, mm).dot(paksi), nn.dot(mm)); putar(A, new T.Quaternion().setFromAxisAngle(di(n + 'ForeArm').sub(bahu).normalize(), pusing * 0.2)); halaKe(B, C, paksi, 1); putar(B, new T.Quaternion().setFromAxisAngle(paksi, pusing * 0.55));
        C.quaternion.copy(B.getWorldQuaternion(new T.Quaternion()).invert().multiply(asasTangan(F, P)).multiply(h.songsang)); kepal(n, genggam[n] + (m.j - genggam[n]) * w); bukaJari(n, (m.b || 0) * w);
      }
      if (w < 0.999) { RANTAI.forEach((n, i) => { const b = tulang[n]; b.quaternion.copy(a.copy(b.quaternion).slerp(dulu[i], 1 - w)); }); tulang.Hips.position.lerp(hd, 1 - w); g.updateWorldMatrix(false, true); }
    }
    // ---------- Berdiri tegak ----------
    // Rakaman asal condong ke hadapan dengan pinggul ke belakang. Badan disusun semula pada satu garis tegak: kepala, bahu, pinggul dan buku lali.
    const sediaBerdiri = (jarak) => {
      const p = ikatP, L = (p.LeftUpLeg.distanceTo(p.LeftLeg) + p.LeftLeg.distanceTo(p.LeftFoot)) * 0.9965, dx = Math.abs(p.LeftUpLeg.x) - (Math.abs(p.LeftFoot.x) - lebarKaki + jarak * saiz), z = p.LeftUpLeg.z - 0.022 * saiz;
      return { y: (Math.sqrt(L * L - dx * dx - 0.0005) - (p.LeftUpLeg.y - p.LeftFoot.y)) / saiz, kaki: [jarak, 0, (z - p.LeftFoot.z) / saiz, jenis === 'lelaki' ? 0.1 : 0.04, 0] };
    }, BERDIRI = sediaBerdiri(jenis === 'lelaki' ? 0.012 : -0.025), BERDIRI_KAIN = sediaBerdiri(0.035);      // kain: kaki dibuka sedikit supaya kain tidak terlipat di tengah
    function berdiriTegak(t, w) {
      if (w < 0.003) return; g.updateWorldMatrix(true, true); const s = Math.sin(t * 0.42 + M.fasa), B = R.kain ? BERDIRI_KAIN : BERDIRI;
      gayakan({ h: [s * 0.006, B.y - 0.0006, 0], hr: [0, 0, s * 0.006], d: [0, 0, -s * 0.008], k: [0, 0, 0], kL: B.kaki, kR: B.kaki }, w);
      for (const h of tangan) { const b = tulang[h.s + 'Shoulder']; b.quaternion.slerp(ikatT[h.s + 'Shoulder'], w); } g.updateWorldMatrix(false, true);
    }
    // ---------- Gaya duduk ----------
    // Kedudukan dalam meter dari titik duduk avatar (x: ke luar badan bagi tangan dan kaki, y: dari lantai, z: hadapan).
    // h: pinggul, hr: putaran pinggul, d: putaran dada, k: kepala [toleh, tunduk, senget]; kaki: p buku lali, a [arah tapak, jungkit, senget], l arah lutut;
    // tangan: p pergelangan (r: tulang rujukan), s arah siku, f arah jari, t arah tapak, j lenturan jari, b jari terbuka. kaku: kepala kurang menoleh.
    const LK = { p: [0.17, 0.085, 0.4], a: [0.2, 0], l: [0.3, 1, 0.6] }, PR = { p: [0.052, 0.08, 0.4], a: [0.03, 0], l: [0.02, 1, 0.5] };
    const RIBA = (x, z) => ({ p: [x, 0.655, z], s: [0.9, -0.3, -0.5], f: [-0.25, -0.25, 1], t: [0, -1, -0.1], j: 0.2 });
    const SILANG_L = { p: [-0.235, 0.655, 0.4], a: [0.25, -0.1, 1.25], l: [0.75, 0.32, 0.75] }, SILANG_P = { p: [-0.1, 0.27, 0.56], kain: [-0.085, 0.17, 0.5], a: [-0.1, 0.55], l: [-0.12, 1, 0.45] }, TUMPU_P = { p: [-0.035, 0.08, 0.36], a: [0.05, 0], l: [-0.1, 1, 0.5] };
    const DUDUK = jenis === 'lelaki' ? {
      biasa: { h: [0, 0.555, -0.02], hr: [0, 0, 0], d: [0, 0.06, 0], k: [0, 0.04, 0], kL: LK, kR: LK, L: RIBA(0.17, 0.27), R: RIBA(0.17, 0.27) },
      sandar: { sofa: 1, w: 3, h: [0, 0.545, -0.1], hr: [0, -0.2, 0], d: [0, 0.02, 0], k: [0, 0.03, 0], kL: { ...LK, p: [0.1, 0.085, 0.42] }, kR: SILANG_L, L: { p: [0.5, 0.865, -0.36], s: [0.2, -0.5, -1], f: [1, -0.12, 0.12], t: [0, -1, 0.1], j: 0.18 }, R: { p: [0.5, 0.865, -0.36], s: [0.2, -0.5, -1], f: [1, -0.12, 0.12], t: [0, -1, 0.1], j: 0.18 } },
      tumpu: { bangku: 1, w: 2, h: [0, 0.555, -0.03], hr: [0, -0.1, 0], d: [0, 0.02, 0], k: [0, 0.03, 0], kL: { ...LK, p: [0.1, 0.085, 0.42] }, kR: SILANG_L, L: { p: [0.31, 0.48, -0.15], s: [0.5, 0.1, -1], f: [0.7, -0.35, 0.3], t: [0, -1, 0], j: 0.05 }, R: { p: [0.31, 0.48, -0.15], s: [0.5, 0.1, -1], f: [0.7, -0.35, 0.3], t: [0, -1, 0], j: 0.05 } },
      kepala: { w: 2, h: [0, 0.55, -0.06], hr: [0, -0.12, 0], d: [0, -0.02, 0], k: [0, 0.02, 0], kL: { ...LK, p: [0.1, 0.085, 0.42] }, kR: SILANG_L, L: { r: 'Head', p: [0.075, 0.06, -0.085], s: [1, 0.12, 0.12], f: [-0.95, 0.12, -0.2], t: [0, 0.05, 1], j: 0.25 }, R: { r: 'Head', p: [0.075, 0.04, -0.1], s: [1, 0.12, 0.12], f: [-0.95, 0.12, -0.2], t: [0, 0.05, 1], j: 0.25 } },
      condong: { w: 3, h: [0, 0.555, 0], hr: [0, 0.22, 0], d: [0, 0.34, 0], k: [0, 0.08, 0], kL: { ...LK, p: [0.22, 0.085, 0.38] }, kR: { ...LK, p: [0.22, 0.085, 0.38] }, L: { p: [0.045, 0.63, 0.5], s: [1, -0.5, -0.1], f: [-0.75, -0.15, 0.6], t: [-0.6, -0.35, -0.7], j: 0.45 }, R: { p: [0.045, 0.65, 0.52], s: [1, -0.5, -0.1], f: [-0.75, -0.1, 0.6], t: [-0.6, -0.35, -0.7], j: 0.45 } },
    } : {
      biasa: { h: [0, 0.555, -0.02], hr: [0, 0, 0], d: [0, 0.03, 0], k: [0, 0.04, 0], kL: PR, kR: PR, L: RIBA(0.075, 0.25), R: RIBA(0.075, 0.25) },
      dagu: { w: 2, kaku: 1, h: [0, 0.555, 0], hr: [0, 0.12, 0], d: [0, 0.2, 0], k: [0.04, 0.02, 0.05], kL: TUMPU_P, kR: SILANG_P, R: { r: 'Head', p: [0.052, -0.088, 0.105], s: [-0.1, -1, 0.35], f: [-0.8, 0.28, 0.1], t: [0.05, 0.5, -0.9], j: 0.55 }, L: { p: [-0.13, 0.68, 0.33], s: [1, -0.4, 0.1], f: [-0.95, -0.1, 0.1], t: [0, -1, 0.1], j: 0.25 } },
      sopan: { w: 2, h: [0, 0.555, -0.02], hr: [0, 0.02, 0], d: [0, 0.05, 0], k: [0, 0.04, 0], kL: TUMPU_P, kR: SILANG_P, R: { p: [-0.02, 0.705, 0.27], s: [1, -0.4, -0.3], f: [-0.8, -0.15, 0.5], t: [0, -1, 0], j: 0.2 }, L: { p: [0.03, 0.68, 0.3], s: [1, -0.4, -0.3], f: [-0.8, -0.15, 0.5], t: [0, -1, 0], j: 0.2 } },
      pipi: { w: 2, kaku: 1, h: [0, 0.555, 0], hr: [0, 0.1, 0], d: [0, 0.17, 0.03], k: [-0.04, 0.02, -0.1], kL: TUMPU_P, kR: { ...SILANG_P, p: [-0.16, 0.32, 0.56] }, R: { r: 'Head', p: [0.085, -0.05, 0.07], s: [0.1, -1, 0.35], f: [-0.25, 0.9, -0.15], t: [-0.85, 0.1, -0.35], j: 0.4 }, L: { p: [-0.1, 0.69, 0.36], s: [1, -0.4, 0.1], f: [-0.9, -0.15, 0.35], t: [0, -1, 0], j: 0.18 } },
      peluk: { w: 2, h: [0, 0.55, -0.06], hr: [0, -0.06, 0], d: [0, 0.03, 0], k: [0, 0.04, 0], kL: TUMPU_P, kR: { ...SILANG_P, p: [-0.12, 0.29, 0.55] }, R: { r: 'Spine2', p: [-0.045, -0.035, 0.185], s: [0.85, -0.75, 0.05], f: [-0.8, 0.12, -0.6], t: [-0.55, 0, -0.8], j: 0.15 }, L: { r: 'Spine2', p: [-0.02, -0.07, 0.15], s: [0.85, -0.75, 0.05], f: [-0.95, 0.1, -0.25], t: [-0.2, 0.1, -1], j: 0.15 } },
    };
    const DK = { id: 'biasa', cermin: false, u: 0, tukar: 0, lama: null };
    /** Letakkan seluruh badan pada satu gaya duduk (kinematik songsang). */
    function susunDuduk(o, cermin, t) {
      const Q0 = g.getWorldQuaternion(new T.Quaternion()), O = g.getWorldPosition(V()); O.y -= g.position.y - R.y; const m_ = cermin ? -1 : 1, ke = (x, y, z) => V().set(x, y, z).applyQuaternion(Q0).add(O), q3 = (a) => Q0.clone().multiply(qE([a[0] * m_, a[1], a[2] * m_])), S_ = (h) => (cermin ? h.lain : h.s) === 'Left' ? 'L' : 'R', toleh = o.kaku ? 0.25 : 0.8;
      const qh = q3(o.hr), nafas = Math.sin(t * 1.45 + M.fasa) * 0.008, d = [o.d[0], o.d[1] - nafas, o.d[2]]; tulang.Hips.position.copy(g.worldToLocal(ke(o.h[0] * m_, o.h[1], o.h[2]))); tetap('Hips', qh.clone().multiply(ikat.Hips)); let dada = qh;
      ['Spine', 'Spine1', 'Spine2'].forEach((n, i) => { dada = q3(o.hr.map((v, j) => v + d[j] * (i + 1) / 3)); tetap(n, dada.clone().multiply(ikat[n])); });
      const kp = [o.k[0] * m_ + M.hx * toleh, o.k[1] + M.hy * toleh, o.k[2] * m_], qk = Q0.clone().multiply(qE(kp)); tetap('Neck', dada.clone().slerp(qk, 0.5).multiply(ikat.Neck)); tetap('Head', qk.clone().multiply(ikat.Head));
      for (const h of tangan) { const n = h.s; let k = o['k' + S_(h)]; if (R.kain && k.kain) k = { ...k, p: k.kain }; const ar = (v) => V().set(v[0] * h.arah, v[1], v[2]).applyQuaternion(Q0);
        for (const x of ['UpLeg', 'Leg']) tulang[n + x].quaternion.copy(ikatT[n + x]); tulang[n + 'UpLeg'].updateWorldMatrix(false, true);
        duaTulang(tulang[n + 'UpLeg'], tulang[n + 'Leg'], tulang[n + 'Foot'], di(n + 'UpLeg'), ke(k.p[0] * h.arah, k.p[1], k.p[2]), ikatP[n + 'Leg'].distanceTo(ikatP[n + 'UpLeg']), ikatP[n + 'Foot'].distanceTo(ikatP[n + 'Leg']), ar(k.l));
        tetap(n + 'Foot', Q0.clone().multiply(qE([k.a[0] * h.arah, k.a[1], -(k.a[2] || 0) * h.arah])).multiply(ikat[n + 'Foot'])); if (tulang[n + 'ToeBase']) tulang[n + 'ToeBase'].quaternion.copy(ikatT[n + 'ToeBase']); }
      for (const h of tangan) { const n = h.s, m = o[S_(h)], Qr = m.r === 'Head' ? qk : m.r ? dada : Q0, ar = (v) => V().set(v[0] * h.arah, v[1], v[2]).applyQuaternion(Qr), A = tulang[n + 'Arm'], B = tulang[n + 'ForeArm'], C = tulang[n + 'Hand'], [l1, l2] = panjang[n];
        for (const x of ['Shoulder', 'Arm', 'ForeArm', 'Hand']) tulang[n + x].quaternion.copy(ikatT[n + x]); tulang[n + 'Shoulder'].updateWorldMatrix(false, true); const sasar = m.r ? di(m.r).add(ar(m.p)) : ke(m.p[0] * h.arah, m.p[1], m.p[2]), naik = Math.max(0, sasar.y - di(n + 'Arm').y - 0.02) * 0.8; if (naik) putar(tulang[n + 'Shoulder'], new T.Quaternion().setFromAxisAngle(V().set(0, 0, h.arah).applyQuaternion(dada), naik));
        duaTulang(A, B, C, di(n + 'Arm'), sasar, l1, l2, V().set(m.s[0] * h.arah, m.s[1], m.s[2]).applyQuaternion(Q0)); const F = ar(m.f), P = ar(m.t), paksi = di(n + 'Hand').sub(di(n + 'ForeArm')).normalize(), nn = V().copy(h.tapak).applyQuaternion(C.getWorldQuaternion(new T.Quaternion())), mm = P.clone();
        nn.addScaledVector(paksi, -nn.dot(paksi)).normalize(); mm.addScaledVector(paksi, -mm.dot(paksi)).normalize(); const pusing = Math.atan2(V().crossVectors(nn, mm).dot(paksi), nn.dot(mm)); putar(B, new T.Quaternion().setFromAxisAngle(paksi, pusing * 0.65));
        C.quaternion.copy(B.getWorldQuaternion(new T.Quaternion()).invert().multiply(asasTangan(F, P)).multiply(h.songsang)); C.updateWorldMatrix(false, true); }
    }
    /** Pilih gaya secara rawak; antara dua gaya, avatar kembali ke duduk biasa dahulu. R.meja: di meja kerja (kaki rata, tangan pada kerja).
     *  R.sandaran: tempat duduk ada penyandar. R.dudukUji: [id, cermin] untuk ujian. */
    function gayaDuduk(dt, t, w) {
      if (w < 0.004) { DK.u = 0; DK.id = 'biasa'; DK.tukar = 0; return; } const boleh = R.aksi === 'duduk' && !R.meja && !R.payung && w > 0.9;
      if (R.dudukUji) { [DK.id, DK.cermin] = R.dudukUji; DK.u = R.uUji ?? 1; } else {
        DK.tukar -= dt; const kekal = boleh && DK.id !== 'biasa' && DK.tukar > 0; DK.u = Math.max(0, Math.min(1, DK.u + dt * (kekal ? 0.85 : boleh ? -0.95 : -2.8)));
        if (!DK.u && boleh && !kekal) { if (DK.id !== 'biasa') { DK.lama = DK.id; DK.id = 'biasa'; DK.tukar = 0.5 + Math.random() * 1.2; } else if (DK.tukar <= 0) { const c = Object.keys(DUDUK).filter((k) => k !== 'biasa' && (k !== DK.lama || k === 'sopan') && !(DUDUK[k].sofa && !R.sandaran) && !(DUDUK[k].bangku && R.sandaran)); let j = c.reduce((n, k) => n + DUDUK[k].w, 0) * Math.random(); DK.id = c.find((k) => (j -= DUDUK[k].w) <= 0) || c[0]; DK.cermin = DK.id === DK.lama ? !DK.cermin : Math.random() < 0.5; DK.tukar = 13 + Math.random() * 11; } } }
      const simpan = () => RANTAI.map((n) => tulang[n].quaternion.clone()), asal = simpan(), ha = tulang.Hips.position.clone(), u = DK.u * DK.u * (3 - 2 * DK.u), P = DUDUK[DK.id]; g.updateWorldMatrix(true, true);
      const campur = (q, h, k) => { RANTAI.forEach((n, i) => { const b = tulang[n]; b.quaternion.copy(a.copy(q[i]).slerp(b.quaternion, k)); }); tulang.Hips.position.lerpVectors(h, tulang.Hips.position, k); g.updateWorldMatrix(false, true); };
      if (u < 0.999) susunDuduk(DUDUK.biasa, false, t); if (u > 0.001) { const q = u < 0.999 && simpan(), h = tulang.Hips.position.clone(); susunDuduk(P, DK.cermin, t); if (q) campur(q, h, u); }
      if (w < 0.999) campur(asal, ha, w); for (const h of tangan) { const k = (DK.cermin ? h.lain : h.s) === 'Left' ? 'L' : 'R', j = DUDUK.biasa[k].j + (P[k].j - DUDUK.biasa[k].j) * u; kepal(h.s, genggam[h.s] + (j - genggam[h.s]) * w); }
    }
    /** Capaian ke titik sebenar dalam dunia (menekan skrin, mengambil buku), di atas apa-apa gerakan lain.
     *  R.capai = { w, condong, pandang: Vector3, Right|Left: { w, p, f, t, j, buka, ikut } }: pergelangan p, arah jari f, arah tapak t, genggaman j (0..1), buka: jari terbuka semula jadi; tunjuk: telunjuk menyentuh (hujung: bahagian panjang tangan yang ditolak dari p);
     *  ikut: p ialah hujung jari, dan tangan sebaris dengan lengan sebanyak ikut (0..1) supaya pergelangan tidak patah;
     *  neutral: pj ialah titik hujung telunjuk; lengan bawah, pergelangan dan telunjuk membentuk satu garis lurus (kedudukan neutral);
     *  sebaris: arah jari mengikut lengan bawah (0..1); siku: sejauh mana siku ke luar;
     *  lurus: 0 = siku berlipat di hadapan dada, 1 = sampai ke p. */
    let sedangCapai = false; const HUJUNG = di('RightHandMiddle3').distanceTo(di('RightHand')) + 0.02 * saiz, TELUNJUK = di('RightHandIndex3').distanceTo(di('RightHand')) + 0.022 * saiz, galat = { Left: V(), Right: V() };
    function capai() {
      const K = R.capai; if (!K || K.w < 0.002) { if (sedangCapai) { sedangCapai = false; genggam.Left = genggam.Right = -9; } return; } sedangCapai = true; g.updateWorldMatrix(true, true);
      const Qb = g.getWorldQuaternion(new T.Quaternion()), kanan = V().set(1, 0, 0).applyQuaternion(Qb), condong = new T.Quaternion().setFromAxisAngle(kanan, (K.condong || 0) * K.w / 2); putar(tulang.Spine, condong); putar(tulang.Spine1, condong);
      if (K.tegak != null) {      // duduk tegak: lengkung tulang belakang kembali ke asal, kemudian leher diletakkan di atas pinggul
        for (const x of ['Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder']) if (tulang[x] && ikatT[x]) tulang[x].quaternion.slerp(ikatT[x], K.w); tulang.Spine.updateWorldMatrix(false, true);
        const u = V().set(0, Math.cos(K.tegak), Math.sin(K.tegak)).applyQuaternion(Qb), d = di('Neck').sub(di('Hips')).normalize(); putar(tulang.Spine, new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(d, u), K.w)); putar(tulang.Spine, new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(di('Neck').sub(di('Hips')).normalize(), u), K.w));
      }
      if (K.pandang) { const q = new T.Quaternion().setFromUnitVectors(V().set(0, 0, 1).applyQuaternion(Qb), K.pandang.clone().sub(di('Head')).normalize()); putar(tulang.Neck, new T.Quaternion().slerp(q, 0.3 * K.w * (K.tunduk ?? 1))); putar(tulang.Head, new T.Quaternion().slerp(q, 0.4 * K.w * (K.tunduk ?? 1))); }
      if (K.hala) {      // berpaling semula jadi: tulang belakang berpusing sedikit, leher separuh, kepala selebihnya; tiada senget
        const { yaw = 0, tunduk = 0, dada = 0 } = K.hala, y = V().set(0, 1, 0).applyQuaternion(Qb); for (const n of ['Spine', 'Spine1', 'Spine2']) putar(tulang[n], new T.Quaternion().setFromAxisAngle(y, dada / 3 * K.w));
        const qd2 = tulang.Spine2.getWorldQuaternion(new T.Quaternion()).multiply(ikat.Spine2.clone().invert()), qk = Qb.clone().multiply(qE([yaw + M.tx * 0.12, tunduk + (M.hy || 0) * 0.3, 0])); for (const [n, q] of [['Neck', qd2.clone().slerp(qk, 0.45)], ['Head', qk]]) { const asal = tulang[n].getWorldQuaternion(new T.Quaternion()); tetap(n, asal.slerp(q.multiply(ikat[n]), K.w)); }
      }
      for (const h of tangan) {
        const n = h.s, m = K[n], w = m ? K.w * m.w : 0; if (w < 0.002) continue; const T3 = ['Arm', 'ForeArm', 'Hand'].map((x) => tulang[n + x]), dulu = T3.map((b) => b.quaternion.clone()), [A, B, C] = T3, [l1, l2] = panjang[n];
        const bahu = di(n + 'Arm'); let F = m.f, p_ = m.p; if (m.ikut) { F = p_.clone().sub(bahu).normalize().lerp(m.f, 1 - m.ikut).normalize(); p_ = p_.clone().addScaledVector(F, -HUJUNG * (m.hujung ?? 1)); }
        const lipat = V().set(0.05 * h.arah, -0.1, 0.25).applyQuaternion(Qb).add(bahu), sasar = lipat.lerp(p_, m.lurus ?? 1), jr = sasar.clone().sub(bahu), mak = (l1 + l2) * 0.965; if (jr.length() > mak) sasar.copy(bahu).addScaledVector(jr.normalize(), mak);      // sendi siku tidak pernah lurus sepenuhnya
        if (m.neutral) {      // lengan bawah + tangan sebagai satu ruas lurus dari siku ke hujung telunjuk
          const pn = V().set(0.04 * h.arah, 0.02, 0.36).applyQuaternion(Qb).add(bahu).lerp(m.pj.clone().add(galat[n]), m.lurus ?? 1), L2 = l2 + TELUNJUK, u = pn.sub(bahu), d = Math.min(u.length(), (l1 + L2) * 0.975); u.normalize(); const k = (l1 * l1 - L2 * L2 + d * d) / (2 * d), q = V().set((m.siku ?? 0.4) * h.arah, -1, -0.15).applyQuaternion(Qb); q.addScaledVector(u, -q.dot(u)).normalize();
          const sk = bahu.clone().addScaledVector(u, k).addScaledVector(q, Math.sqrt(Math.max(0, l1 * l1 - k * k))), hj = bahu.clone().addScaledVector(u, d); sasar.lerp(sk.clone().addScaledVector(hj.sub(sk).normalize(), l2), m.neutral);
        }
        duaTulang(A, B, C, bahu, sasar, l1, l2, V().set((m.siku ?? (m.neutral ? 0.4 : 0.55)) * h.arah, -1, -0.15).applyQuaternion(Qb));
        const paksi = di(n + 'Hand').sub(di(n + 'ForeArm')).normalize(), nn = V().copy(h.tapak).applyQuaternion(C.getWorldQuaternion(new T.Quaternion())), mm = m.t.clone(); nn.addScaledVector(paksi, -nn.dot(paksi)).normalize(); mm.addScaledVector(paksi, -mm.dot(paksi)).normalize(); putar(B, new T.Quaternion().setFromAxisAngle(paksi, Math.atan2(V().crossVectors(nn, mm).dot(paksi), nn.dot(mm)) * 0.6));
        C.quaternion.copy(B.getWorldQuaternion(new T.Quaternion()).invert().multiply(asasTangan(m.sebaris || m.neutral ? F.clone().lerp(paksi, Math.max(m.sebaris || 0, m.neutral || 0)) : F, m.t)).multiply(h.songsang)); T3.forEach((b, i) => { b.quaternion.copy(dulu[i].slerp(b.quaternion, w)); }); A.updateWorldMatrix(false, true);
        kepal(n, genggam[n] + (m.j - genggam[n]) * w); bukaJari(n, (m.buka || 0) * w); tunjukJari(n, (m.tunjuk || 0) * w); if (n === 'Right') pegangPensel((m.pensel || 0) * w);
        if (m.neutral > 0.99 && w > 0.95 && (m.lurus ?? 1) > 0.9) { const a = di(n + 'HandIndex3'), hj = a.clone().sub(di(n + 'HandIndex2')).setLength(0.022 * saiz).add(a); galat[n].addScaledVector(m.pj.clone().sub(hj), 0.35).clampLength(0, 0.07); }
      }
    }
    const T0 = D.tulang.map((n) => tulang[n]), klip = {}; for (const k in D.klip) { const c = D.klip[k]; klip[k] = { ...c, q: ke(c.q, Int16Array), h: ke(c.h, Float32Array), masa: jenis === 'lelaki' && k === 'diam' ? c.n * 0.55 : 0, w: k === 'diam' ? 1 : 0 }; }
    const a = new T.Quaternion(), b = new T.Quaternion(), hasil = T0.map(() => new T.Quaternion()), pinggul = new T.Vector3(), N = T0.length, r = rawak(jenis === 'lelaki' ? 77 : 1234);
    const ambil = (c, i, f, n, q) => { q.fromArray(c.q, (f * N + i) * 4); b.fromArray(c.q, (((f + 1) % c.n) * N + i) * 4); q.x /= 32767; q.y /= 32767; q.z /= 32767; q.w /= 32767; b.x /= 32767; b.y /= 32767; b.z /= 32767; b.w /= 32767; return q.slerp(b, n).normalize(); };
    const R = { jenis, x: 0, z: 0, ry: 0, y: 0, aksi: null }, M = { kelip: 1.5 + r() * 2, kt: 9, px: 0, py: 0, tx: 0, ty: 0, pt: 0, mulut: 0, fasa: r() * 9, tumpu: 0, senyum: 0 };
    const e = new T.Euler(), dq = new T.Quaternion();
    // Isyarat dari luar: kelajuan sebenar (m/s), kadar pusingan badan dan aksi 'lompat' | 'duduk' | null.
    /** Berjalan laju: langkah dipanjangkan (paha berayun lebih luas), pinggul turun sedikit dan tapak kaki kekal rata. */
    const paksiX = V(), arahP = V(), qB = new T.Quaternion(), qI = new T.Quaternion(), qP = new T.Quaternion(), kakiY = V();
    function langkahLuas(laju, w) {
      const k = T.MathUtils.clamp(laju / (klip.jalan.laju * 1.72), 1, 1.34) - 1; if (k * w < 0.01) return; g.updateWorldMatrix(true, true); g.getWorldQuaternion(qB); qI.copy(qB).invert(); paksiX.set(1, 0, 0).applyQuaternion(qB);
      const rendah = () => Math.min(tulang.LeftFoot.getWorldPosition(kakiY).y, tulang.RightFoot.getWorldPosition(kakiY).y), y0 = rendah();
      for (const s of ['Left', 'Right']) { const P = tulang[s + 'UpLeg'], F = tulang[s + 'Foot']; F.getWorldPosition(arahP).sub(P.getWorldPosition(kakiY)).applyQuaternion(qI); const u = Math.atan2(arahP.z, -arahP.y) * k * w;
        for (const [b, v] of [[P, -u], [F, u * 0.75]]) { b.parent.getWorldQuaternion(qP); dq.setFromAxisAngle(paksiX, v); b.quaternion.premultiply(qP.clone().invert().multiply(dq).multiply(qP)); b.updateWorldMatrix(false, true); } }
      tulang.Hips.position.y += y0 - rendah();
    }
    // ---------- Payung (R.payung: sasaran buka / tutup) ----------
    let payung = null; const PY = { k: 0 }, kanan = tangan.find((h) => h.s === 'Right'), pegang = V(), puncak = V();
    /** Lengan kanan memegang tangkai di hadapan bahu, di atas apa-apa gerakan lain (berdiri, berjalan, berlari, duduk). */
    function pegangPayung(dt, t) {
      const mahu = R.payung && !R.tari && !(R.capai?.w > 0.01 && R.capai.Right) && kanan ? 1 : 0;
      PY.k = Math.max(0, Math.min(1, PY.k + dt * (mahu ? 0.85 : -1.1))); if (!PY.k) { if (payung?.g.visible) payung.susun(0, pegang, puncak); PY.buka = false; return; }
      if (!payung) { payung = buatPayung(); g.add(payung.g); }
      if (!PY.buka) { PY.buka = true; payung.warnaBaharu(); }      // warna baharu setiap kali payung digunakan
      const h = kanan, n = h.s, w = T.MathUtils.smoothstep(PY.k, 0, 0.45); g.updateWorldMatrix(true, true);
      const Q0 = g.getWorldQuaternion(new T.Quaternion()), ar = ([x, y, z]) => V().set(x * h.arah, y, z).applyQuaternion(Q0);
      const A = tulang[n + 'Arm'], B = tulang[n + 'ForeArm'], C = tulang[n + 'Hand'], dulu = [A, B, C].map((b) => b.quaternion.clone()), [l1, l2] = panjang[n], bahu = di(n + 'Arm');
      duaTulang(A, B, C, bahu, bahu.clone().add(ar([-0.015, -0.13, 0.23]).multiplyScalar(saiz)), l1, l2, ar([0.45, -1, -0.2]));
      const F = ar([-0.72, 0.05, 0.69]).normalize(), P = ar([-0.69, 0, -0.72]).normalize(), paksi = di(n + 'Hand').sub(di(n + 'ForeArm')).normalize(), nn = V().copy(h.tapak).applyQuaternion(C.getWorldQuaternion(new T.Quaternion())), mm = P.clone();
      nn.addScaledVector(paksi, -nn.dot(paksi)).normalize(); mm.addScaledVector(paksi, -mm.dot(paksi)).normalize(); putar(B, new T.Quaternion().setFromAxisAngle(paksi, Math.atan2(V().crossVectors(nn, mm).dot(paksi), nn.dot(mm)) * 0.75));
      C.quaternion.copy(B.getWorldQuaternion(new T.Quaternion()).invert().multiply(asasTangan(F, P)).multiply(h.songsang));
      if (w < 0.999) [A, B, C].forEach((b, i) => { const q = b.quaternion.clone(); b.quaternion.copy(dulu[i]).slerp(q, w); });
      kepal(n, w); A.updateWorldMatrix(false, true);
      pegang.copy(di(n + 'Hand')).lerp(di(n + 'HandMiddle1'), 0.6).addScaledVector(P, 0.025 * saiz);
      puncak.copy(di('Head')).add(ar([0.1, 0.5, 0.08]).multiplyScalar(saiz)); g.worldToLocal(pegang); g.worldToLocal(puncak); payung.susun(PY.k, pegang, puncak);
    }
    /** Berdiri sopan (R.sopan, untuk NPC): rakaman asal memusingkan pinggul, dada dan kepala semasa kaki beralih. Di sini semuanya kekal menghadap ke depan;
     *  hanya kepala menoleh ke arah pandang (radian) supaya bertentang mata dengan pengguna. */
    function hadapDepan(dt, pandang, w) {
      if (w < 0.01) return; g.updateWorldMatrix(true, true); const Q0 = g.getWorldQuaternion(new T.Quaternion()), b0 = Q0.clone().invert(), atas = V().set(0, 1, 0).applyQuaternion(Q0); M.sh = lembut(M.sh || 0, T.MathUtils.clamp(pandang, -0.95, 0.95) + M.tx * 0.6, 4, dt);
      for (const [n, k, mahu] of [['Hips', 0.94, 0], ['Spine2', 0.94, M.sh * 0.12], ['Neck', 0.7, M.sh * 0.5], ['Head', 1, M.sh]]) { const h = V().set(0, 0, 1).applyQuaternion(ikat[n].clone().invert()).applyQuaternion(tulang[n].getWorldQuaternion(new T.Quaternion())).applyQuaternion(b0); putar(tulang[n], new T.Quaternion().setFromAxisAngle(atas, (mahu - Math.atan2(h.x, h.z)) * k * w)); }
    }
    /** Berdiri: rakaman asal menggerakkan kepala tanpa henti seperti mengangguk. Kepala distabilkan pada aras mata; hanya tolehan perlahan dan kecil yang tinggal. */
    function kepalaTenang(w, angguk) {
      if (w < 0.01) return; g.updateWorldMatrix(true, true); const Q0 = g.getWorldQuaternion(new T.Quaternion()), qk = Q0.clone().multiply(qE([R.sopan ? M.sh || 0 : (M.hx || 0) * 0.55, 0.02 + (M.hy || 0) * 0.12 + angguk, 0])), dd = tulang.Spine2.getWorldQuaternion(new T.Quaternion()).multiply(ikat.Spine2.clone().invert());
      for (const [n, q, k] of [['Neck', dd.slerp(qk, 0.5), 0.8], ['Head', qk, 0.94]]) tetap(n, tulang[n].getWorldQuaternion(new T.Quaternion()).slerp(q.multiply(ikat[n]), k * w));
    }
    const KADAR = { lompat: 13, duduk: 5 }; let dulu = 'diam';
    /** Satu langkah masa. laju: m/s; belok: baki sudut pusingan (radian). bercakap: 0..1. */
    function kemas(dt, t, { laju = 0, belok = 0, bercakap = 0, pandang = 0 } = {}) {
      const jalan = laju > 0.12, d = belok, L = klip.lompat;
      const mahu = R.aksi || (R.tari ? 'diam' : laju > HAD_JALAN ? 'lari' : jalan ? 'jalan' : 'diam'); let jum = 0;
      if (mahu !== dulu) { if (mahu === 'lompat') L.masa = 5; else if (mahu === 'lari' && dulu === 'jalan') klip.lari.masa = klip.jalan.masa / klip.jalan.n * klip.lari.n; else if (mahu === 'jalan' && dulu === 'lari') klip.jalan.masa = klip.lari.masa / klip.lari.n * klip.jalan.n; dulu = mahu; }
      for (const k in klip) { const c = klip[k]; c.w = lembut(c.w, k === mahu ? 1 : 0, KADAR[mahu] || 7, dt); if (c.w < 0.004) c.w = 0; jum += c.w;
        const m = c.masa + dt * c.fps * (c.laju ? T.MathUtils.clamp(laju / c.laju, 0.4, 1.72) : 1); c.masa = c === L ? Math.min(m, c.n - 1.001) : m % c.n; }
      if (R.aksi === 'lompat' && L.masa > L.n - 9) R.aksi = null; if (klip.duduk) klip.duduk.masa = 0;      // duduk diam: rakaman asal ada gerakan tangan seperti berbual
      let kira = 0; pinggul.set(0, 0, 0);
      for (const k in klip) { const c = klip[k]; if (!c.w) continue; const f = Math.floor(c.masa), n = c.masa - f, w = c.w / jum; kira += w; const f2 = (f + 1) % c.n;
        for (let i = 0; i < N; i++) { ambil(c, i, f, n, a); if (kira === w) hasil[i].copy(a); else hasil[i].slerp(a, w / kira); }
        pinggul.x += w * (c.h[f * 3] * (1 - n) + c.h[f2 * 3] * n); pinggul.y += w * (c.h[f * 3 + 1] * (1 - n) + c.h[f2 * 3 + 1] * n); pinggul.z += w * (c.h[f * 3 + 2] * (1 - n) + c.h[f2 * 3 + 2] * n); }
      for (let i = 0; i < N; i++) T0[i].quaternion.copy(hasil[i]); tulang.Hips.position.copy(pinggul);
      // Kepala dan mata: beralih fokus secara tidak sekata, mata mendahului kepala
      if ((M.pt -= dt) < 0) { M.pt = (jalan || bercakap ? 0.7 : 2.4) + r() * (jalan ? 2.6 : 4); const lari = r() < (bercakap ? 0.45 : 0.22); M.tx = lari ? (r() - 0.5) * 0.7 : (r() - 0.5) * 0.08; if (R.sopan) M.tx *= 0.16; M.ty = lari ? (r() - 0.45) * 0.3 : (r() - 0.5) * 0.05; if (r() < 0.3) M.kelip = Math.min(M.kelip, 0.02); }
      const sasar = jalan ? T.MathUtils.clamp(d, -0.4, 0.4) : pandang + M.tx; M.hx = lembut(M.hx || 0, sasar * 0.75, 2.6, dt); M.hy = lembut(M.hy || 0, M.ty * 0.6, 2.4, dt); M.px = lembut(M.px, T.MathUtils.clamp((R.sopan && !jalan ? M.tx : sasar - M.hx) / 0.21, -1.3, 1.3), 22, dt); M.py = lembut(M.py, T.MathUtils.clamp((M.ty - M.hy) / 0.14, -1, 1), 22, dt);
      const nafas = Math.sin(t * 1.45 + M.fasa), angguk = bercakap ? 0.022 * Math.sin(t * 2.7 + M.fasa) + 0.018 * Math.sin(t * 4.3) : 0;
      tulang.Neck.quaternion.multiply(dq.setFromEuler(e.set(M.hy * 0.35 + angguk * 0.5, M.hx * 0.4, 0))); tulang.Head.quaternion.multiply(dq.setFromEuler(e.set(M.hy * 0.65 + angguk, M.hx * 0.6, M.hx * 0.08 + 0.012 * Math.sin(t * 0.5 + M.fasa)))); tulang.Spine2.quaternion.multiply(dq.setFromEuler(e.set(-0.009 * nafas, 0, 0)));
      // Kerdipan: tutup pantas, buka lebih perlahan, kadangkala berganda
      if ((M.kelip -= dt) < 0) { M.kt = 0; M.kelip = r() < 0.15 ? 0.32 : 2 + r() * 3.6; } M.kt += dt; const kl = M.kt < 0.07 ? M.kt / 0.07 : M.kt < 0.1 ? 1 : Math.max(0, 1 - (M.kt - 0.1) / 0.15), kelip = Math.min(1, Math.max(kl, R.kuyu ?? (jenis === 'lelaki' ? 0.14 : 0.2)) + Math.max(0, M.py) * 0.16);          // kuyu: kelopak sedikit turun supaya mata lebih kecil
      // Pertuturan: suku kata bertindih dengan jeda frasa
      M.cakap = lembut(M.cakap || 0, bercakap, 6, dt); const u = t * 1 + M.fasa, frasa = T.MathUtils.smoothstep(Math.sin(u * 0.9) + 0.5 * Math.sin(u * 2.1), -0.75, -0.2), s1 = Math.max(0, Math.sin(u * 14.5 + 2.1 * Math.sin(u * 3.1))), s2 = 0.5 + 0.5 * Math.sin(u * 5.3 + 1.7 * Math.sin(u * 2.3)), v = M.cakap * frasa;
      const senyum = 0.02 + 0.07 * T.MathUtils.smoothstep(Math.sin(t * 0.31 + M.fasa), 0.35, 0.9) + 0.05 * M.cakap, X = [kelip, kelip, v * s1 * (0.12 + 0.24 * s2) - 0.1 * (1 - v * s1), senyum * (1 - 0.5 * v * s1), v * (1 - s2) * 0.3 * s1, v * Math.max(0, 0.5 - s2) * 0.4, v * s2 * 0.12, 0.1 * Math.max(0, Math.sin(t * 0.47 + M.fasa)), v * 0.3 * Math.max(0, Math.sin(u * 1.3)) + 0.05, 0.04 + senyum * 0.35];
      if (gigi) gigi.color.setRGB(0.27, 0.11, 0.09).lerp(PUTIH, T.MathUtils.smoothstep(X[2], 0.03, 0.2));   // gigi terlindung bayang bibir apabila mulut tertutup
      for (const q of muka) if (q.length === 2) { q[0] = M.px; q[1] = -M.py; } else for (let i = 0; i < 10; i++) q[i] = X[i];
      const wd = (klip.duduk?.w || 0) / jum; g.position.set(R.x, R.y + wd * (jenis === 'lelaki' ? 0.03 : 0.06), R.z); g.rotation.y = R.ry; if (g.userData.tempat) { g.userData.tempat.value = wd > 0.02 ? TEMPAT * wd : -9; g.userData.duduk.value = wd; }
      if (klip.diam.w && !R.tari) berdiriTegak(t, klip.diam.w / jum * (1 - TR.w));
      if (klip.diam.w && !R.tari) { const wd_ = klip.diam.w / jum * (1 - TR.w); if (R.sopan) hadapDepan(dt, pandang, wd_); kepalaTenang(wd_, bercakap ? 0.012 * Math.sin(t * 2.7 + M.fasa) : 0); }
      langkahLuas(laju, klip.jalan.w / jum); kemasLengan((klip.diam.w + klip.jalan.w) / jum, (klip.duduk?.w || 0) / jum, klip.jalan.w / jum);
      pilihPose(dt, mahu === 'diam' && !R.tari && !R.payung && !TR.w && klip.diam.w / jum > 0.85);
      tanganBerpose(Math.min(1, ((klip.lari?.w || 0) * 1.02 + klip.jalan.w * 0.9) / jum + (klip.duduk?.w || 0) / jum * 0.22 + (klip.lompat?.w || 0) / jum * 0.3));
      gayaDuduk(dt, t, (klip.duduk?.w || 0) / jum); joging(dt, laju, (klip.lari?.w || 0) / jum); menari(dt); capai(); pegangPayung(dt, t); if (R.basikal != null) kayuh(t);
    }
    /** Mengayuh basikal (R.basikal: sudut engkol, radian). Ukuran sepadan dengan basikal dalam pelajar.js. */
    function kayuh(t) {
      g.updateWorldMatrix(true, true);
      const kaki = (f) => ({ p: [0.12, 0.38 + 0.15 * Math.sin(f), 0.15 * Math.cos(f) - 0.04], a: [0.04, 0], l: [0.08, 0.6, 1] });
      const tg = { p: [0.21, 1.01, 0.36], s: [0.5, -0.8, -0.4], f: [-0.1, -0.35, 1], t: [0, -1, -0.2], j: 0.8 };
      susunDuduk({ kaku: 1, h: [0, 0.9, -0.2], hr: [0, 0.16, 0], d: [0, 0.28, 0], k: [0, -0.06, 0], kL: kaki(R.basikal), kR: kaki(R.basikal + Math.PI), L: tg, R: tg }, false, t);
      for (const h of tangan) kepal(h.s, 0.8);
    }
    const letak = (x, z, ry) => { R.x = x; R.z = z; R.ry = ry; }; kemas(0, 0);
    /** Warna kulit: tekstur asal didarab dengan nisbah warna pilihan (KULIT[1] ialah warna asal). */
    const kulit = (hex) => g.traverse((o) => { if (o.name !== 'body') return; const m = o.material; m.userData.asal ??= m.color.clone(); const p = new T.Color(hex), q = new T.Color(KULIT[1]); m.color.setRGB(...['r', 'g', 'b'].map((c) => m.userData.asal[c] * Math.min(1.3, p[c] / q[c]))); });
    Object.assign(h_, { objek: g, kemas, R, letak, tulang, klip, kulit, poseDiri: Object.keys(POSE_DIRI), TR, pensel }); return h_;
}
