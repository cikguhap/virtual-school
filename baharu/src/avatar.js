// Avatar modular Virtual School: badan, muka, gaya kepala dan pakaian berkongsi satu rangka.
import { sasaranTari, sasaranJoging, TEMPOH_JOGING, RENTAK } from './tari.js';
import * as T from 'three';
import { aset, rawak } from './alat.js';

/** Kelajuan (m/s): berjalan pantas, berlari, dan had kelajuan sebelum gerakan bertukar kepada lari. */
export const LAJU_JALAN = 2.5, LAJU_LARI = 4.4, HAD_JALAN = 3.1;
export const KULIT = ['#f3cfae', '#e0b089', '#c68e62', '#9a6844', '#6b4630'];
export const KEPALA = {
  tudung: [['tudung-bawal', 'Bawal'], ['tudung-labuh', 'Labuh'], ['tudung-sarung', 'Sarung'], ['tudung-shawl', 'Shawl'], ['tudung-turban', 'Turban']],
  rambut: [['rambut-panjang', 'Panjang'], ['rambut-bob', 'Pendek'], ['rambut-ekor', 'Ekor kuda'], ['rambut-sanggul', 'Sanggul'], ['rambut-tocang', 'Tocang dua']],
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
  'seragam-l-murid': { asas: 'l-formal', buang: ['tali'], mat: { baju: { w: '#dedfe2', peta: 'seragam-murid.webp' } } },
  'seragam-l-pengawas': { asas: 'seragam-l-kemas', mat: { baju: { peta: 'seragam-pengawas.webp' }, tali: { w: '#6b1222' } } },
  'seragam-p-murid': KURUNG('#dcdde0', '#4fa3b5'),
  'seragam-p-pengawas': { ...KURUNG('#86b4e4', '#17181b'), tudung: '#86b4e4' },
};
export const UNIFORM = { murid: { L: [['seragam-l-murid', 'Uniform murid']], P: [['seragam-p-murid', 'Uniform murid']] }, pengawas: { L: [['seragam-l-pengawas', 'Uniform pengawas']], P: [['seragam-p-pengawas', 'Uniform pengawas']] } };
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
  if (u) p = muatFail(u.asas).then((f) => ubah(f, u)); else if (warna) p = muatFail(asal).then((f) => ({ ...f, L: f.L.map((e) => (/^(tudung|rim)/.test(e.nama) ? { ...e, mat: { ...e.mat, ...KAIN(warna) } } : e)) }));
  else p = import(`../aset/b-${id}.js`).then((m) => m.default);
  p.catch(() => failBahagian.delete(id)); failBahagian.set(id, p); return p;
}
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
const buangJejaring = (j) => { buangGeo(j.userData.penuh); if (j.userData.ringan) buangGeo(j.userData.ringan); j.material.dispose(); };
const TERSOROK = new Set(['teeth', 'tongue', 'eyelashes']);      // tidak kelihatan dari jauh
/** Tukar satu jejaring antara butiran penuh dan ringan. */
function tahapButiran(j, ringan) {
  const u = j.userData; if (ringan && !u.ringan) {
    const G = (u.ringan = salinGeo(u.asas, false)); if (j.name === 'body') { G.setIndex(indeksRingan(u.asas, u.e, u.penuh.index.array)); G.userData.indeksSendiri = true; } else G.setIndex((u.asas.userData.ringan ??= new T.BufferAttribute(new Uint32Array(indeksRingan(u.asas, u.e)), 1)));
  }
  j.geometry = ringan ? u.ringan : u.penuh; j.visible = !(ringan && TERSOROK.has(j.name)); j.castShadow = !ringan && !u.e.mat.lut;
}
async function binaBahagian(e, rangka) {
  let B = geoAsas.get(e); if (!B) geoAsas.set(e, (B = nyahkod(e)));
  const j = new T.SkinnedMesh(salinGeo(B, true), await binaBahan(e)), a = e.mat; j.userData.asas = B; j.userData.e = e; j.userData.penuh = j.geometry;
  j.name = e.nama; j.frustumCulled = false; j.castShadow = !a.lut; j.receiveShadow = !a.rambut && e.nama !== 'eyes'; if (a.lut) j.renderOrder = 2; j.bind(rangka, new T.Matrix4()); if (!a.lut) for (const m of [j.material].flat()) { m.userData.tempat = rangka.tempat; m.onBeforeCompile = sediaDuduk; } return j;
}
/** Permukaan tempat duduk (0.42 m di semua ruang): kain dan badan di atas kerusi tidak turun melepasi permukaan ini. */
const TEMPAT = 0.42, sediaDuduk = function (S) {
  S.uniforms.tempat = this.userData.tempat;
  S.vertexShader = S.vertexShader.replace('#include <common>', '#include <common>\nuniform float tempat;').replace('#include <skinning_vertex>', `#include <skinning_vertex>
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
  A.tulang.forEach((b, i) => (b.p ? tulang[b.p] : g).add(tl[i])); g.updateMatrixWorld(true); const rangka = new T.Skeleton(tl); rangka.tempat = { value: -9 }; g.userData.tempat = rangka.tempat; let gigi = null, badan = null, penuh = null;
  for (const e of A.L) { const j = await binaBahagian(e, rangka); g.add(j); if (j.morphTargetInfluences) muka.push(j.morphTargetInfluences); if (e.nama === 'teeth') gigi = j.material; if (e.nama === 'body') { badan = j; penuh = j.geometry.index.array.slice(); } }
  const h = hidupkan(k === 'L' ? 'lelaki' : 'perempuan', gm.default[k === 'L' ? 'lelaki' : 'perempuan'], g, tulang, muka, gigi), dipakai = new Map(); let versi = 0, jauh = false;
  h.pakai = async (ids) => {
    const u = ids.find((i) => SERAGAM[i]); if (u) ids = ids.map((i) => (i.startsWith('tudung-') ? `${i}+${SERAGAM[u].tudung || '#dedfe2'}` : i));
    const v = ++versi, F = await Promise.all(ids.map(muatFail)), J = await Promise.all(F.map((f, i) => dipakai.has(ids[i]) ? dipakai.get(ids[i]) : Promise.all(f.L.map((e) => binaBahagian(e, rangka))))); if (v !== versi) return false;
    for (const [id, l] of dipakai) if (!ids.includes(id)) { l.forEach((j) => { g.remove(j); buangJejaring(j); }); dipakai.delete(id); }
    J.forEach((l, i) => { l.forEach((j) => g.add(j)); dipakai.set(ids[i], l); });
    const T_ = F.filter((f) => f.badan).map((f) => ke(f.badan, Uint8Array)), out = []; for (let f = 0; f < penuh.length / 3; f++) if (T_.every((b) => (b[f >> 3] >> (7 - (f & 7))) & 1)) out.push(penuh[f * 3], penuh[f * 3 + 1], penuh[f * 3 + 2]);
    const u_ = badan.userData; u_.penuh.setIndex(out); u_.penuh.userData.indeksSendiri = true; if (u_.ringan) { badan.geometry = u_.penuh; buangGeo(u_.ringan); u_.ringan = null; }
    h.R.larang = ids.some((i) => i.startsWith('tudung-labuh')) ? 'belakang' : null;   // tudung labuh menutup bahagian belakang
    h.ringan(jauh); return true;
  };
  /** Butiran ringan untuk avatar rakan yang jauh. */
  h.ringan = (ya) => { jauh = ya; g.children.forEach((j) => { if (j.isSkinnedMesh) tahapButiran(j, ya); }); };
  h.buang = () => { versi++; g.removeFromParent(); g.children.forEach((j) => { if (j.isSkinnedMesh) buangJejaring(j); }); dipakai.clear(); rangka.dispose(); };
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
    const POSE = { lurus: { jari: [[7, 11, 7], [9, 13, 8], [11, 15, 9], [13, 17, 10]], ibu: [[0.80, 0.42, 0.42], [0.97, 0.02, 0.24], [0.98, -0.08, 0.16]] }, genggam: { jari: [[74, 98, 62], [78, 100, 62], [80, 100, 62], [82, 98, 60]], ibu: [[0.72, 0.30, 0.62], [0.55, -0.38, 0.74], [0.12, -0.96, 0.25]] }, lentik: { jari: [[-8, -9, -7], [-12, -11, -8], [-16, -13, -9], [-20, -15, -10]], ibu: [[0.62, 0.60, 0.5], [0.85, 0.35, 0.3], [0.9, 0.3, 0.05]] } };
    const jari = [];
    for (const { s } of tangan) {
      const H = di(s + 'Hand'), F = di(s + 'HandMiddle1').sub(H).normalize(), L = di(s + 'HandIndex1').sub(di(s + 'HandPinky1')), P = V().crossVectors(L, F).normalize();
      if (P.dot(di(s + 'HandThumb3').sub(di(s + 'HandIndex1').add(H).multiplyScalar(0.5))) < 0) P.negate(); L.addScaledVector(F, -L.dot(F)).normalize();
      const paksi = V().crossVectors(F, P), dunia = (n) => tulang[n].getWorldQuaternion(new T.Quaternion()), qH = dunia(s + 'Hand');
      const hala = (n, i) => di(n + Math.min(i + 1, 3)).sub(di(n + Math.min(i, 2))).normalize();
      const sudut = {}; for (const m in POSE) sudut[m] = {};
      ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'].forEach((nj, x) => { const n = s + 'Hand' + nj; for (const m in POSE) { let ibu = qH, jum = 0; for (let i = 1; i <= 3; i++) {
        const d = hala(n, i), q = new T.Quaternion(); if (nj === 'Thumb') { const [a, b, c] = POSE[m].ibu[i - 1]; q.setFromUnitVectors(d, V().addScaledVector(F, a).addScaledVector(L, b).addScaledVector(P, c).normalize()); }
        else { jum += POSE[m].jari[x][i - 1] * Math.PI / 180; const sebar = (1.5 - x) * (m === 'lurus' ? -0.02 : 0.02); q.setFromAxisAngle(paksi, jum).multiply(new T.Quaternion().setFromUnitVectors(d, V().copy(F).addScaledVector(L, sebar).normalize())); }
        const w = q.multiply(dunia(n + i)); sudut[m][n + i] = ibu.clone().invert().multiply(w); ibu = w; } } });
      for (const n in sudut.lurus) jari.push({ s, b: tulang[n], a: sudut.lurus[n], z: sudut.genggam[n], l: sudut.lentik[n] });
    }
    const genggam = { Left: -9, Right: -9 }, kepal = (s, w) => { if (Math.abs(w - genggam[s]) < 0.004) return; genggam[s] = w; for (const q of jari) if (q.s === s) q.b.quaternion.copy(q.a).slerp(w < 0 ? q.l : q.z, Math.abs(w)); }; kepal('Left', 0); kepal('Right', 0);
    // Putar satu tulang dengan putaran dalam ruang dunia
    const qd = new T.Quaternion(), qp = new T.Quaternion(), putar = (b, r) => { b.parent.getWorldQuaternion(qp); b.quaternion.premultiply(qd.copy(qp).invert().multiply(r).multiply(qp)); b.updateWorldMatrix(false, true); };
    const halaKe = (b, hujung, sasar, w) => { const asal = hujung.getWorldPosition(V()).sub(b.getWorldPosition(V())).normalize(); putar(b, new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(asal, sasar.normalize()), w)); };
    /** Lengan santai: rapat ke badan, siku hampir lurus, tapak menghadap paha (menghadap riba semasa duduk). */
    function kemasLengan(santai, rehat, hayun) {
      g.updateWorldMatrix(true, true); const hadapan = V().set(Math.sin(R.ry), 0, Math.cos(R.ry)).applyQuaternion(g.parent ? g.parent.getWorldQuaternion(new T.Quaternion()) : new T.Quaternion());
      for (const h of tangan) {
        const lengan = tulang[h.s + 'Arm'], depan = tulang[h.s + 'ForeArm'], tg = tulang[h.s + 'Hand'];
        const luar = di(h.s + 'Arm').sub(di(h.lain + 'Arm')).setY(0).normalize();
        if (santai > 0.001) {
          const a = di(h.s + 'ForeArm').sub(di(h.s + 'Arm')).normalize(); a.addScaledVector(luar, (jenis === 'lelaki' ? 0.13 : 0.26) - a.dot(luar));   // perempuan: ruang untuk baju kurung yang kembang
          // Hayunan: lengan bergerak bertentangan dengan paha sebelah yang sama, iaitu seiring dengan paha sebelah lagi
          const ayun = di(h.lutut).sub(di(h.paha)).normalize().dot(hadapan) - 0.18; if (hayun > 0.001) a.addScaledVector(hadapan, hayun * (ayun * 0.72 + 0.02 - a.dot(hadapan)));
          halaKe(lengan, depan, a, santai);
          const atas = di(h.s + 'ForeArm').sub(di(h.s + 'Arm')).normalize(), bawah = di(h.s + 'Hand').sub(di(h.s + 'ForeArm')).normalize(); halaKe(depan, tg, bawah.lerp(atas, 0.68).addScaledVector(hadapan, hayun * (0.02 + Math.max(0, ayun) * 0.35)), santai);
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
        C.quaternion.copy(B.getWorldQuaternion(new T.Quaternion()).invert().multiply(asasTangan(F, P)).multiply(h.songsang)); kepal(n, genggam[n] + (m.j - genggam[n]) * w);
      }
      if (w < 0.999) { RANTAI.forEach((n, i) => { const b = tulang[n]; b.quaternion.copy(a.copy(b.quaternion).slerp(dulu[i], 1 - w)); }); tulang.Hips.position.lerp(hd, 1 - w); g.updateWorldMatrix(false, true); }
    }
    /** Capaian ke titik sebenar dalam dunia (menekan skrin, mengambil buku), di atas apa-apa gerakan lain.
     *  R.capai = { w, condong, pandang: Vector3, Right|Left: { w, p, f, t, j, telunjuk } }: pergelangan p, arah jari f, arah tapak t, genggaman j (0..1);
     *  lurus: 0 = siku berlipat di hadapan dada, 1 = sampai ke p. */
    let sedangCapai = false;
    function capai() {
      const K = R.capai; if (!K || K.w < 0.002) { if (sedangCapai) { sedangCapai = false; genggam.Left = genggam.Right = -9; } return; } sedangCapai = true; g.updateWorldMatrix(true, true);
      const Qb = g.getWorldQuaternion(new T.Quaternion()), kanan = V().set(1, 0, 0).applyQuaternion(Qb), condong = new T.Quaternion().setFromAxisAngle(kanan, (K.condong || 0) * K.w / 2); putar(tulang.Spine, condong); putar(tulang.Spine1, condong);
      if (K.tegak != null) {      // duduk tegak: lengkung tulang belakang kembali ke asal, kemudian leher diletakkan di atas pinggul
        for (const x of ['Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder']) if (tulang[x] && ikatT[x]) tulang[x].quaternion.slerp(ikatT[x], K.w); tulang.Spine.updateWorldMatrix(false, true);
        const u = V().set(0, Math.cos(K.tegak), Math.sin(K.tegak)).applyQuaternion(Qb), d = di('Neck').sub(di('Hips')).normalize(); putar(tulang.Spine, new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(d, u), K.w)); putar(tulang.Spine, new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(di('Neck').sub(di('Hips')).normalize(), u), K.w));
      }
      if (K.pandang) { const q = new T.Quaternion().setFromUnitVectors(V().set(0, 0, 1).applyQuaternion(Qb), K.pandang.clone().sub(di('Head')).normalize()); putar(tulang.Neck, new T.Quaternion().slerp(q, 0.3 * K.w * (K.tunduk ?? 1))); putar(tulang.Head, new T.Quaternion().slerp(q, 0.4 * K.w * (K.tunduk ?? 1))); }
      for (const h of tangan) {
        const n = h.s, m = K[n], w = m ? K.w * m.w : 0; if (w < 0.002) continue; const T3 = ['Arm', 'ForeArm', 'Hand'].map((x) => tulang[n + x]), dulu = T3.map((b) => b.quaternion.clone()), [A, B, C] = T3, [l1, l2] = panjang[n];
        const bahu = di(n + 'Arm'), lipat = V().set(0.05 * h.arah, -0.1, 0.25).applyQuaternion(Qb).add(bahu), sasar = lipat.lerp(m.p, m.lurus ?? 1), jr = sasar.clone().sub(bahu), mak = (l1 + l2) * 0.965; if (jr.length() > mak) sasar.copy(bahu).addScaledVector(jr.normalize(), mak);      // sendi siku tidak pernah lurus sepenuhnya
        duaTulang(A, B, C, bahu, sasar, l1, l2, V().set(0.55 * h.arah, -1, -0.15).applyQuaternion(Qb));
        const paksi = di(n + 'Hand').sub(di(n + 'ForeArm')).normalize(), nn = V().copy(h.tapak).applyQuaternion(C.getWorldQuaternion(new T.Quaternion())), mm = m.t.clone(); nn.addScaledVector(paksi, -nn.dot(paksi)).normalize(); mm.addScaledVector(paksi, -mm.dot(paksi)).normalize(); putar(B, new T.Quaternion().setFromAxisAngle(paksi, Math.atan2(V().crossVectors(nn, mm).dot(paksi), nn.dot(mm)) * 0.6));
        C.quaternion.copy(B.getWorldQuaternion(new T.Quaternion()).invert().multiply(asasTangan(m.f, m.t)).multiply(h.songsang)); T3.forEach((b, i) => { b.quaternion.copy(dulu[i].slerp(b.quaternion, w)); }); A.updateWorldMatrix(false, true);
        kepal(n, genggam[n] + (m.j - genggam[n]) * w); if (m.telunjuk) for (const q of jari) if (q.s === n && /Index/.test(q.b.name)) q.b.quaternion.slerp(q.a, w);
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
    const KADAR = { lompat: 13, duduk: 5 }; let dulu = 'diam';
    /** Satu langkah masa. laju: m/s; belok: baki sudut pusingan (radian). bercakap: 0..1. */
    function kemas(dt, t, { laju = 0, belok = 0, bercakap = 0, pandang = 0 } = {}) {
      const jalan = laju > 0.12, d = belok, L = klip.lompat;
      const mahu = R.aksi || (R.tari ? 'diam' : laju > HAD_JALAN ? 'lari' : jalan ? 'jalan' : 'diam'); let jum = 0;
      if (mahu !== dulu) { if (mahu === 'lompat') L.masa = 5; else if (mahu === 'lari' && dulu === 'jalan') klip.lari.masa = klip.jalan.masa / klip.jalan.n * klip.lari.n; else if (mahu === 'jalan' && dulu === 'lari') klip.jalan.masa = klip.lari.masa / klip.lari.n * klip.jalan.n; dulu = mahu; }
      for (const k in klip) { const c = klip[k]; c.w = lembut(c.w, k === mahu ? 1 : 0, KADAR[mahu] || 7, dt); if (c.w < 0.004) c.w = 0; jum += c.w;
        const m = c.masa + dt * c.fps * (c.laju ? T.MathUtils.clamp(laju / c.laju, 0.4, 1.72) : 1); c.masa = c === L ? Math.min(m, c.n - 1.001) : m % c.n; }
      if (R.aksi === 'lompat' && L.masa > L.n - 9) R.aksi = null;
      let kira = 0; pinggul.set(0, 0, 0);
      for (const k in klip) { const c = klip[k]; if (!c.w) continue; const f = Math.floor(c.masa), n = c.masa - f, w = c.w / jum; kira += w; const f2 = (f + 1) % c.n;
        for (let i = 0; i < N; i++) { ambil(c, i, f, n, a); if (kira === w) hasil[i].copy(a); else hasil[i].slerp(a, w / kira); }
        pinggul.x += w * (c.h[f * 3] * (1 - n) + c.h[f2 * 3] * n); pinggul.y += w * (c.h[f * 3 + 1] * (1 - n) + c.h[f2 * 3 + 1] * n); pinggul.z += w * (c.h[f * 3 + 2] * (1 - n) + c.h[f2 * 3 + 2] * n); }
      for (let i = 0; i < N; i++) T0[i].quaternion.copy(hasil[i]); tulang.Hips.position.copy(pinggul);
      // Kepala dan mata: beralih fokus secara tidak sekata, mata mendahului kepala
      if ((M.pt -= dt) < 0) { M.pt = 0.7 + r() * 2.6; const lari = r() < (bercakap ? 0.45 : 0.22); M.tx = lari ? (r() - 0.5) * 0.7 : (r() - 0.5) * 0.08; M.ty = lari ? (r() - 0.45) * 0.3 : (r() - 0.5) * 0.05; if (r() < 0.3) M.kelip = Math.min(M.kelip, 0.02); }
      const sasar = jalan ? T.MathUtils.clamp(d, -0.4, 0.4) : pandang + M.tx; M.hx = lembut(M.hx || 0, sasar * 0.75, 2.6, dt); M.hy = lembut(M.hy || 0, M.ty * 0.6, 2.4, dt); M.px = lembut(M.px, T.MathUtils.clamp((sasar - M.hx) / 0.21, -1.3, 1.3), 22, dt); M.py = lembut(M.py, T.MathUtils.clamp((M.ty - M.hy) / 0.14, -1, 1), 22, dt);
      const nafas = Math.sin(t * 1.45 + M.fasa), angguk = bercakap ? 0.022 * Math.sin(t * 2.7 + M.fasa) + 0.018 * Math.sin(t * 4.3) : 0;
      tulang.Neck.quaternion.multiply(dq.setFromEuler(e.set(M.hy * 0.35 + angguk * 0.5, M.hx * 0.4, 0))); tulang.Head.quaternion.multiply(dq.setFromEuler(e.set(M.hy * 0.65 + angguk, M.hx * 0.6, M.hx * 0.08 + 0.012 * Math.sin(t * 0.5 + M.fasa)))); tulang.Spine2.quaternion.multiply(dq.setFromEuler(e.set(-0.009 * nafas, 0, 0)));
      // Kerdipan: tutup pantas, buka lebih perlahan, kadangkala berganda
      if ((M.kelip -= dt) < 0) { M.kt = 0; M.kelip = r() < 0.15 ? 0.32 : 2 + r() * 3.6; } M.kt += dt; const kl = M.kt < 0.07 ? M.kt / 0.07 : M.kt < 0.1 ? 1 : Math.max(0, 1 - (M.kt - 0.1) / 0.15), kelip = Math.min(1, Math.max(kl, R.kuyu ?? (jenis === 'lelaki' ? 0.14 : 0.2)) + Math.max(0, M.py) * 0.16);          // kuyu: kelopak sedikit turun supaya mata lebih kecil
      // Pertuturan: suku kata bertindih dengan jeda frasa
      M.cakap = lembut(M.cakap || 0, bercakap, 6, dt); const u = t * 1 + M.fasa, frasa = T.MathUtils.smoothstep(Math.sin(u * 0.9) + 0.5 * Math.sin(u * 2.1), -0.75, -0.2), s1 = Math.max(0, Math.sin(u * 14.5 + 2.1 * Math.sin(u * 3.1))), s2 = 0.5 + 0.5 * Math.sin(u * 5.3 + 1.7 * Math.sin(u * 2.3)), v = M.cakap * frasa;
      const senyum = 0.02 + 0.07 * T.MathUtils.smoothstep(Math.sin(t * 0.31 + M.fasa), 0.35, 0.9) + 0.05 * M.cakap, X = [kelip, kelip, v * s1 * (0.12 + 0.24 * s2) - 0.1 * (1 - v * s1), senyum * (1 - 0.5 * v * s1), v * (1 - s2) * 0.3 * s1, v * Math.max(0, 0.5 - s2) * 0.4, v * s2 * 0.12, 0.1 * Math.max(0, Math.sin(t * 0.47 + M.fasa)), v * 0.3 * Math.max(0, Math.sin(u * 1.3)) + 0.05, 0.04 + senyum * 0.35];
      if (gigi) gigi.color.setRGB(0.27, 0.11, 0.09).lerp(PUTIH, T.MathUtils.smoothstep(X[2], 0.03, 0.2));   // gigi terlindung bayang bibir apabila mulut tertutup
      for (const q of muka) if (q.length === 2) { q[0] = M.px; q[1] = -M.py; } else for (let i = 0; i < 10; i++) q[i] = X[i];
      const wd = (klip.duduk?.w || 0) / jum; g.position.set(R.x, R.y + wd * (jenis === 'lelaki' ? 0.03 : 0.06), R.z); g.rotation.y = R.ry; if (g.userData.tempat) g.userData.tempat.value = wd > 0.02 ? TEMPAT * wd : -9;
      langkahLuas(laju, klip.jalan.w / jum); kemasLengan((klip.diam.w + klip.jalan.w) / jum, (klip.duduk?.w || 0) / jum, klip.jalan.w / jum);
      pilihPose(dt, mahu === 'diam' && !R.tari && !TR.w && klip.diam.w / jum > 0.85);
      tanganBerpose(Math.min(1, ((klip.lari?.w || 0) * 1.02 + klip.jalan.w * 0.9) / jum + (klip.duduk?.w || 0) / jum * 0.22 + (klip.lompat?.w || 0) / jum * 0.3));
      joging(dt, laju, (klip.lari?.w || 0) / jum); menari(dt); capai();
    }
    const letak = (x, z, ry) => { R.x = x; R.z = z; R.ry = ry; }; kemas(0, 0);
    /** Warna kulit: tekstur asal didarab dengan nisbah warna pilihan (KULIT[1] ialah warna asal). */
    const kulit = (hex) => g.traverse((o) => { if (o.name !== 'body') return; const m = o.material; m.userData.asal ??= m.color.clone(); const p = new T.Color(hex), q = new T.Color(KULIT[1]); m.color.setRGB(...['r', 'g', 'b'].map((c) => m.userData.asal[c] * Math.min(1.3, p[c] / q[c]))); });
    Object.assign(h_, { objek: g, kemas, R, letak, tulang, klip, kulit, poseDiri: Object.keys(POSE_DIRI), TR }); return h_;
}
