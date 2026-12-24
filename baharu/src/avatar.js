// Avatar modular Virtual School: badan, muka, gaya kepala dan pakaian berkongsi satu rangka.
import * as T from 'three';
import { aset, rawak } from './alat.js';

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
  'seragam-l-pengawas': { asas: 'l-formal', mat: { baju: { peta: 'seragam-pengawas.webp' }, tali: { w: '#1a2444' } } },
  'seragam-p-murid': KURUNG('#dcdde0', '#4fa3b5'),
  'seragam-p-pengawas': KURUNG('#a9c9ea', '#1c2747'),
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
/** Fail bahagian; uniform dan tudung putih ialah variasi bahan bagi fail sedia ada. */
function muatFail(id) {
  if (failBahagian.has(id)) return failBahagian.get(id);
  const u = SERAGAM[id], putih = id.endsWith('+putih'); let p;
  if (u) p = muatFail(u.asas).then((f) => ubah(f, u)); else if (putih) p = muatFail(id.slice(0, -6)).then((f) => ({ ...f, L: f.L.map((e) => (/^(tudung|rim)/.test(e.nama) ? { ...e, mat: { ...e.mat, ...KAIN('#dedfe2') } } : e)) }));
  else p = import(`../aset/b-${id}.js`).then((m) => m.default);
  p.catch(() => failBahagian.delete(id)); failBahagian.set(id, p); return p;
}
const muatPeta = (n, warna = true) => { if (!petaBahagian.has(n)) petaBahagian.set(n, pemuat.loadAsync(aset(n)).then((t) => { t.flipY = false; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (warna) t.colorSpace = T.SRGBColorSpace; return t; })); return petaBahagian.get(n); };
async function binaBahagian(e, rangka) {
  const p = ke(e.p, Uint16Array), P = new Float32Array(p.length); for (let i = 0; i < p.length; i++) P[i] = p[i] * e.s + e.a[i % 3];
  const u = ke(e.u, Int16Array), U = new Float32Array(u.length); for (let i = 0; i < u.length; i++) U[i] = u[i] * e.us;
  const G = new T.BufferGeometry(), at = (n, a, s, z = false) => G.setAttribute(n, new T.BufferAttribute(a, s, z));
  at('position', P, 3); at('normal', ke(e.n, Int8Array), 3, true); at('uv', U, 2); at('skinIndex', ke(e.j, Uint8Array), 4); at('skinWeight', ke(e.w, Uint8Array), 4, true); if (e.c) at('color', ke(e.c, Uint8Array), 4, true);
  G.setIndex(new T.BufferAttribute(ke(e.i, e.b ? Uint32Array : Uint16Array), 1));
  if (e.m) { G.morphTargetsRelative = true; G.morphAttributes.position = e.m.map((m) => { const k = ke(m.k, Uint16Array), d = ke(m.d, Int16Array), q = new Float32Array(P.length); for (let i = 0; i < k.length; i++) for (let c = 0; c < 3; c++) q[k[i] * 3 + c] = d[i * 3 + c] * m.s; return new T.BufferAttribute(q, 3); }); }
  const a = e.mat, M = new T.MeshStandardMaterial({ color: a.w || '#fff', roughness: a.r ?? 0.8, metalness: a.logam || 0, side: a.dua === 0 ? T.FrontSide : T.DoubleSide, alphaTest: a.alfa || 0, vertexColors: !!e.c });
  if (a.peta) { let t = await muatPeta(a.peta); if (a.ulang) { t = t.clone(); t.repeat.set(...a.ulang); t.needsUpdate = true; } M.map = t; }
  if (a.norm) M.normalMap = await muatPeta(a.norm, false);
  if (a.lut) { M.transparent = true; M.depthWrite = false; } if (a.alfa) M.alphaToCoverage = true;
  const j = new T.SkinnedMesh(G, M); j.name = e.nama; j.frustumCulled = false; j.castShadow = !a.lut; j.receiveShadow = !a.rambut && e.nama !== 'eyes'; if (a.lut) j.renderOrder = 2; j.bind(rangka, new T.Matrix4()); return j;
}
export async function avatarModular(k) {
  const [A, gm] = await Promise.all([muatFail('asas' + k), import('../aset/gerak.js')]), g = new T.Group(), tulang = {}, muka = [], tl = A.tulang.map((b) => { const o = new T.Bone(); o.name = b.n; o.position.fromArray(b.t); o.quaternion.fromArray(b.q); return (tulang[b.n] = o); });
  A.tulang.forEach((b, i) => (b.p ? tulang[b.p] : g).add(tl[i])); g.updateMatrixWorld(true); const rangka = new T.Skeleton(tl); let gigi = null, badan = null, penuh = null;
  for (const e of A.L) { const j = await binaBahagian(e, rangka); g.add(j); if (j.morphTargetInfluences) muka.push(j.morphTargetInfluences); if (e.nama === 'teeth') gigi = j.material; if (e.nama === 'body') { badan = j; penuh = j.geometry.index.array.slice(); } }
  const h = hidupkan(k === 'L' ? 'lelaki' : 'perempuan', gm.default[k === 'L' ? 'lelaki' : 'perempuan'], g, tulang, muka, gigi), dipakai = new Map(); let versi = 0;
  h.pakai = async (ids) => {
    if (ids.some((i) => i.startsWith('seragam-'))) ids = ids.map((i) => (i.startsWith('tudung-') ? i + '+putih' : i));
    const v = ++versi, F = await Promise.all(ids.map(muatFail)), J = await Promise.all(F.map((f, i) => dipakai.has(ids[i]) ? dipakai.get(ids[i]) : Promise.all(f.L.map((e) => binaBahagian(e, rangka))))); if (v !== versi) return false;
    for (const [id, l] of dipakai) if (!ids.includes(id)) { l.forEach((j) => { g.remove(j); j.geometry.dispose(); j.material.dispose(); }); dipakai.delete(id); }
    J.forEach((l, i) => { l.forEach((j) => g.add(j)); dipakai.set(ids[i], l); });
    const T_ = F.filter((f) => f.badan).map((f) => ke(f.badan, Uint8Array)), out = []; for (let f = 0; f < penuh.length / 3; f++) if (T_.every((b) => (b[f >> 3] >> (7 - (f & 7))) & 1)) out.push(penuh[f * 3], penuh[f * 3 + 1], penuh[f * 3 + 2]);
    badan.geometry.setIndex(out); return true;
  };
  return h;
}
function hidupkan(jenis, D, g, tulang, muka, gigi) {
    const h_ = {};
    g.updateMatrixWorld(true);
    // Arah tapak tangan pada pose asal, disimpan dalam ruang tulang tangan (ibu jari berada di sebelah tapak)
    const V = () => new T.Vector3(), di = (n) => tulang[n].getWorldPosition(V()), tangan = ['Left', 'Right'].map((s) => {
      const H = di(s + 'Hand'), lat = di(s + 'HandIndex1').sub(di(s + 'HandPinky1')), n = lat.cross(di(s + 'HandMiddle1').sub(H)).normalize();
      if (n.dot(di(s + 'HandThumb3').sub(di(s + 'HandIndex1').add(H).multiplyScalar(0.5))) < 0) n.negate();
      return { s, lain: s === 'Left' ? 'Right' : 'Left', tapak: n.applyQuaternion(tulang[s + 'Hand'].getWorldQuaternion(new T.Quaternion()).invert()) };
    });
    const tambah = new T.Quaternion(); for (const k in D.jari) tulang[k].quaternion.slerp(tambah.fromArray(D.jari[k]), 1.5).normalize();
    // Putar satu tulang dengan putaran dalam ruang dunia
    const qd = new T.Quaternion(), qp = new T.Quaternion(), putar = (b, r) => { b.parent.getWorldQuaternion(qp); b.quaternion.premultiply(qd.copy(qp).invert().multiply(r).multiply(qp)); b.updateWorldMatrix(false, true); };
    const halaKe = (b, hujung, sasar, w) => { const asal = hujung.getWorldPosition(V()).sub(b.getWorldPosition(V())).normalize(); putar(b, new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(asal, sasar.normalize()), w)); };
    /** Lengan santai: rapat ke badan, siku hampir lurus, tapak menghadap paha (menghadap riba semasa duduk). */
    function kemasLengan(santai, rehat) {
      g.updateWorldMatrix(true, true);
      for (const h of tangan) {
        const lengan = tulang[h.s + 'Arm'], depan = tulang[h.s + 'ForeArm'], tg = tulang[h.s + 'Hand'];
        const luar = di(h.s + 'Arm').sub(di(h.lain + 'Arm')).setY(0).normalize();
        if (santai > 0.001) {
          const a = di(h.s + 'ForeArm').sub(di(h.s + 'Arm')).normalize(); a.addScaledVector(luar, 0.13 - a.dot(luar)); halaKe(lengan, depan, a, santai);
          const atas = di(h.s + 'ForeArm').sub(di(h.s + 'Arm')).normalize(), bawah = di(h.s + 'Hand').sub(di(h.s + 'ForeArm')).normalize(); halaKe(depan, tg, bawah.lerp(atas, 0.68), santai);
        }
        const paksi = di(h.s + 'Hand').sub(di(h.s + 'ForeArm')).normalize(), n = V().copy(h.tapak).applyQuaternion(tg.getWorldQuaternion(new T.Quaternion()));
        const mahu = luar.clone().negate().lerp(V().set(0, -1, 0), rehat);
        n.addScaledVector(paksi, -n.dot(paksi)).normalize(); mahu.addScaledVector(paksi, -mahu.dot(paksi)).normalize();
        const sudut = Math.atan2(V().crossVectors(n, mahu).dot(paksi), n.dot(mahu));
        putar(depan, new T.Quaternion().setFromAxisAngle(paksi, sudut * 0.6)); putar(tg, new T.Quaternion().setFromAxisAngle(paksi, sudut * 0.4));
      }
    }
    const T0 = D.tulang.map((n) => tulang[n]), klip = {}; for (const k in D.klip) { const c = D.klip[k]; klip[k] = { ...c, q: ke(c.q, Int16Array), h: ke(c.h, Float32Array), masa: jenis === 'lelaki' && k === 'diam' ? c.n * 0.55 : 0, w: k === 'diam' ? 1 : 0 }; }
    const a = new T.Quaternion(), b = new T.Quaternion(), hasil = T0.map(() => new T.Quaternion()), pinggul = new T.Vector3(), N = T0.length, r = rawak(jenis === 'lelaki' ? 77 : 1234);
    const ambil = (c, i, f, n, q) => { q.fromArray(c.q, (f * N + i) * 4); b.fromArray(c.q, (((f + 1) % c.n) * N + i) * 4); q.x /= 32767; q.y /= 32767; q.z /= 32767; q.w /= 32767; b.x /= 32767; b.y /= 32767; b.z /= 32767; b.w /= 32767; return q.slerp(b, n).normalize(); };
    const R = { jenis, x: 0, z: 0, ry: 0, y: 0, aksi: null }, M = { kelip: 1.5 + r() * 2, kt: 9, px: 0, py: 0, tx: 0, ty: 0, pt: 0, mulut: 0, fasa: r() * 9, tumpu: 0, senyum: 0 };
    const e = new T.Euler(), dq = new T.Quaternion();
    // Isyarat dari luar: kelajuan sebenar (m/s), kadar pusingan badan dan aksi 'lompat' | 'duduk' | null.
    const KADAR = { lompat: 13, duduk: 5 }; let dulu = 'diam';
    /** Satu langkah masa. laju: m/s; belok: baki sudut pusingan (radian). bercakap: 0..1. */
    function kemas(dt, t, { laju = 0, belok = 0, bercakap = 0, pandang = 0 } = {}) {
      const jalan = laju > 0.12, d = belok, L = klip.lompat;
      const mahu = R.aksi || (laju > 2.3 ? 'lari' : jalan ? 'jalan' : 'diam'); let jum = 0;
      if (mahu !== dulu) { if (mahu === 'lompat') L.masa = 5; else if (mahu === 'lari' && dulu === 'jalan') klip.lari.masa = klip.jalan.masa / klip.jalan.n * klip.lari.n; else if (mahu === 'jalan' && dulu === 'lari') klip.jalan.masa = klip.lari.masa / klip.lari.n * klip.jalan.n; dulu = mahu; }
      for (const k in klip) { const c = klip[k]; c.w = lembut(c.w, k === mahu ? 1 : 0, KADAR[mahu] || 7, dt); if (c.w < 0.004) c.w = 0; jum += c.w;
        const m = c.masa + dt * c.fps * (c.laju ? T.MathUtils.clamp(laju / c.laju, 0.4, 1.6) : 1); c.masa = c === L ? Math.min(m, c.n - 1.001) : m % c.n; }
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
      if ((M.kelip -= dt) < 0) { M.kt = 0; M.kelip = r() < 0.15 ? 0.32 : 2 + r() * 3.6; } M.kt += dt; const kl = M.kt < 0.07 ? M.kt / 0.07 : M.kt < 0.1 ? 1 : Math.max(0, 1 - (M.kt - 0.1) / 0.15), kelip = Math.min(1, kl + Math.max(0, M.py) * 0.16);
      // Pertuturan: suku kata bertindih dengan jeda frasa
      M.cakap = lembut(M.cakap || 0, bercakap, 6, dt); const u = t * 1 + M.fasa, frasa = T.MathUtils.smoothstep(Math.sin(u * 0.9) + 0.5 * Math.sin(u * 2.1), -0.75, -0.2), s1 = Math.max(0, Math.sin(u * 14.5 + 2.1 * Math.sin(u * 3.1))), s2 = 0.5 + 0.5 * Math.sin(u * 5.3 + 1.7 * Math.sin(u * 2.3)), v = M.cakap * frasa;
      const senyum = 0.02 + 0.07 * T.MathUtils.smoothstep(Math.sin(t * 0.31 + M.fasa), 0.35, 0.9) + 0.05 * M.cakap, X = [kelip, kelip, v * s1 * (0.12 + 0.24 * s2) - 0.1 * (1 - v * s1), senyum * (1 - 0.5 * v * s1), v * (1 - s2) * 0.3 * s1, v * Math.max(0, 0.5 - s2) * 0.4, v * s2 * 0.12, 0.1 * Math.max(0, Math.sin(t * 0.47 + M.fasa)), v * 0.3 * Math.max(0, Math.sin(u * 1.3)) + 0.05, 0.04 + senyum * 0.35];
      if (gigi) gigi.color.setRGB(0.27, 0.11, 0.09).lerp(PUTIH, T.MathUtils.smoothstep(X[2], 0.03, 0.2));   // gigi terlindung bayang bibir apabila mulut tertutup
      for (const q of muka) if (q.length === 2) { q[0] = M.px; q[1] = -M.py; } else for (let i = 0; i < 10; i++) q[i] = X[i];
      g.position.set(R.x, R.y, R.z); g.rotation.y = R.ry;
      kemasLengan((klip.diam.w + klip.jalan.w) / jum, (klip.duduk?.w || 0) / jum);
    }
    const letak = (x, z, ry) => { R.x = x; R.z = z; R.ry = ry; }; kemas(0, 0);
    /** Warna kulit: tekstur asal didarab dengan nisbah warna pilihan (KULIT[1] ialah warna asal). */
    const kulit = (hex) => g.traverse((o) => { if (o.name !== 'body') return; const m = o.material; m.userData.asal ??= m.color.clone(); const p = new T.Color(hex), q = new T.Color(KULIT[1]); m.color.setRGB(...['r', 'g', 'b'].map((c) => m.userData.asal[c] * Math.min(1.3, p[c] / q[c]))); });
    Object.assign(h_, { objek: g, kemas, R, letak, tulang, klip, kulit }); return h_;
}
