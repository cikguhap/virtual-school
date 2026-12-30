// Variasi wajah: semua watak berkongsi satu model kepala, jadi bentuk muka diubah secara geometri.
// Satu medan anjakan licin dikenakan pada semua jejaring di kawasan kepala (kulit, mata, kening, bulu mata, gigi, rambut, tudung)
// supaya kesemuanya kekal sepadan. Ekspresi (morph) ialah anjakan relatif, jadi tidak terjejas.
import * as T from 'three';

// Wajah daripada gambar rujukan yang dibekalkan pemilik projek: kulit muka (mata, kening, hidung, bibir) ialah tampalan
// aset/muka-wajah-<L|P>-<n>.webp, dan hidung, mulut serta mata diubah sedikit mengikut nisbah dalam gambar yang sama.
// es saiz mata, et sendeng mata, nw lebar hidung, nl panjang hidung, mw lebar mulut, lf tebal bibir, mp kedudukan mulut, rh lebar rahang, dg panjang dagu
const UKURAN = {
  L: [
    { nw: 0.04348, nl: -0.00055, mw: 0.06198, lf: 0.03507, mp: 0.0001, et: 0.0002, es: 0.02015, rh: 0.05, dg: 0 },
    { nw: -0.07142, nl: 0.00022, mw: -0.03126, lf: -0.01085, mp: 4e-05, et: 1e-05, es: -0.00027, rh: -0.05, dg: 0.003 },
    { nw: 0.00982, nl: 0.00014, mw: -0.03882, lf: -0.01053, mp: 0.00017, et: -0.00019, es: -0.0124, rh: 0.02, dg: -0.002 },
    { nw: 0.00179, nl: 1e-05, mw: -0.00667, lf: -0.00505, mp: -0.00019, et: -0.00034, es: -0.00076, rh: -0.07, dg: -0.001 },
    { nw: -0.04045, nl: -0.00012, mw: -0.02347, lf: 0.02078, mp: -3e-05, et: 0.00011, es: -0.01117, rh: 0.0, dg: 0.004 },
    { nw: -0.02746, nl: 0.00055, mw: -0.01902, lf: -0.01977, mp: -0.00026, et: 5e-05, es: -0.01158, rh: 0.06, dg: 0.002 },
    { nw: 0.01604, nl: 0.00044, mw: 0.02057, lf: -0.01525, mp: -8e-05, et: 0.00028, es: 0.00019, rh: 0.03, dg: -0.003 },
    { nw: 0.04415, nl: 0.00023, mw: 0.01558, lf: -0.03735, mp: 3e-05, et: -0.0003, es: -0.00088, rh: 0.075, dg: 0.0 }],
  P: [
    { nw: -0.00162, nl: -0.00024, mw: 0.03103, lf: -0.08787, mp: 8e-05, et: 0.00016, es: 0.0061, rh: -0.03, dg: 0.003 },
    { nw: -0.04026, nl: -0.00026, mw: 0.03506, lf: -0.02106, mp: 0.00018, et: -6e-05, es: 0.00418, rh: 0.04, dg: 0 },
    { nw: -0.02062, nl: 0.00043, mw: -0.01882, lf: 0.03509, mp: -0.00019, et: -0.00035, es: -0.0047, rh: -0.05, dg: -0.002 },
    { nw: 0.08709, nl: 0.00027, mw: 0.01394, lf: 0.04676, mp: 0.00027, et: 0.00014, es: -0.01497, rh: 0.06, dg: -0.001 },
    { nw: -0.03436, nl: 4e-05, mw: -0.01445, lf: 0.00914, mp: -8e-05, et: -5e-05, es: 0.01796, rh: 0, dg: 0.003 },
    { nw: -0.02117, nl: -0.00026, mw: -0.03937, lf: 0.0078, mp: -0.0, et: 0.00012, es: 0.00168, rh: -0.06, dg: 0.001 },
    { nw: 0.03094, nl: 2e-05, mw: -0.00739, lf: 0.01014, mp: -0.00026, et: 4e-05, es: -0.01024, rh: 0.03, dg: 0.002 }].concat([null]),      // wajah terakhir: model asal tanpa tampalan
};
const KOTAK = { L: [0.774935, 0.409486, 0.207559], P: [0.78614, 0.422201, 0.18873] };
export const bilWajah = (k) => UKURAN[k].length;
export const sahWajah = (n, k) => Number.isInteger(n) && n >= 0 && n < UKURAN[k].length;
const giliran = { L: 0, P: 0 };
/** Wajah seterusnya bagi watak yang tidak menetapkan wajah, supaya watak di satu bilik tidak serupa. */
export const wajahBaharu = (k) => giliran[k]++ % UKURAN[k].length;
const MATA = { L: 1.591, P: 1.49 };      // aras mata dalam ruang ikat
const g = (a, b = 0, c = 0) => Math.exp(-(a * a + b * b + c * c)), licin = T.MathUtils.smoothstep;
function anjak(o, x, y, z, F, m) {
  const d = y - m, ax = Math.abs(x), s = Math.sign(x), depan = licin(z, 0.035, 0.09);
  let X = x, Y = y, Z = z;
  const lim = T.MathUtils.clamp;
  // mata: skala sekeliling pusat setiap mata (kelopak dan bulu mata ikut serta)
  const cx = 0.031 * s, r = Math.hypot(x - cx, d), mata = (1 - licin(r, 0.014, 0.03)) * licin(z, 0.07, 0.1);
  X += (x - cx) * F.es * mata; Y += d * F.es * mata; Z += (z - 0.125) * F.es * mata * 0.5;
  Y += F.et * lim((ax - 0.031) / 0.016, -1, 1) * g((ax - 0.031) / 0.022, d / 0.022) * depan;
  // hidung
  const hidung = g(x / 0.022, (d + 0.038) / 0.017) * depan; X += x * F.nw * 1.5 * hidung; Y -= F.nl * hidung;
  // mulut
  const mulut = g(x / 0.034, (d + 0.072) / 0.015) * depan; X += x * F.mw * mulut; Y += (d + 0.072) * F.lf * mulut - F.mp * mulut; Z += 0.006 * F.lf * mulut;
  // rahang dan dagu: garis luar muka berbeza sedikit; tudung dan rambut di kawasan sama ikut serta
  X += x * F.rh * Math.exp(-(((d + 0.078) / 0.042) ** 2)) * licin(z, 0.015, 0.075);
  Y -= F.dg * g(x / 0.04, (d + 0.108) / 0.02) * depan;
  return o.set(X, Y, Z);
}
const simpanan = new WeakMap(), E = 0.0007;
function bentuk(asas, n, k) {
  let m = simpanan.get(asas); if (!m) simpanan.set(asas, (m = new Map()));
  const kunci = `${n}|${k}`; if (m.has(kunci)) return m.get(kunci);
  const P = asas.attributes.position, N = asas.attributes.normal, p = P.array.slice(), q = new Float32Array(P.count * 3), F = UKURAN[k][n], mt = MATA[k], a = new T.Vector3(), b = new T.Vector3(), J = new T.Matrix3(), M = new T.Matrix3(), v = new T.Vector3();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i); v.fromBufferAttribute(N, i);
    if (y > mt - 0.16 && y < mt + 0.1 && Math.abs(x) < 0.15) {
      anjak(a, x, y, z, F, mt); p[i * 3] = a.x; p[i * 3 + 1] = a.y; p[i * 3 + 2] = a.z;
      const e = J.elements;      // Jacobian berangka, untuk membetulkan normal
      for (let c = 0; c < 3; c++) { anjak(b, x + (c === 0 ? E : 0), y + (c === 1 ? E : 0), z + (c === 2 ? E : 0), F, mt).sub(a).divideScalar(E); e[c * 3] = b.x; e[c * 3 + 1] = b.y; e[c * 3 + 2] = b.z; }
      v.applyMatrix3(M.copy(J).invert().transpose()).normalize();
    }
    v.toArray(q, i * 3);
  }
  const hasil = { position: new T.BufferAttribute(p, 3), normal: new T.BufferAttribute(q, 3) }; m.set(kunci, hasil); return hasil;
}
/** Kenakan wajah n pada satu jejaring avatar (geometri penuh dan ringan). */
export function pasangWajah(j, n, k) {
  const u = j.userData, B = u.asas; if (!B?.attributes.normal) return;
  const A = UKURAN[k][n] ? bentuk(B, n, k) : B.attributes;
  for (const G of [u.penuh, u.ringan]) if (G && G.attributes.position !== A.position) { G.setAttribute('position', A.position); G.setAttribute('normal', A.normal); }
}

// ---------- Tampalan kulit muka ----------
const peta = new Map(), pemuat = new T.TextureLoader();
export function muatMuka(n, k) {
  if (!UKURAN[k][n]) return Promise.resolve(null);
  const id = `muka-wajah-${k}-${n}`;
  if (!peta.has(id)) {
    const p = pemuat.loadAsync(new URL(`../aset/${id}.webp`, import.meta.url).href).then((t) => { const [x, y, s] = KOTAK[k]; t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(1 / s, 1 / s); t.offset.set(-x / s, -y / s); return t; });
    p.catch(() => peta.delete(id)); peta.set(id, p);
  }
  return peta.get(id);
}
/** Lapisan lut di atas kulit muka sahaja: berkongsi bucu, tulang dan ekspresi dengan badan. */
export function lapisMuka(badan, k) {
  const B = badan.userData.asas, U = B.attributes.uv, I = B.index.array, [x, y, s] = KOTAK[k], o = [];
  const dalam = (i) => { const a = U.getX(i), b = U.getY(i); return a > x && a < x + s && b > y && b < y + s; };
  for (let i = 0; i < I.length; i += 3) if (dalam(I[i]) || dalam(I[i + 1]) || dalam(I[i + 2])) o.push(I[i], I[i + 1], I[i + 2]);
  const G = new T.BufferGeometry(); for (const n in B.attributes) G.setAttribute(n, B.attributes[n]); G.setIndex(o);
  G.morphTargetsRelative = true; G.morphAttributes.position = B.morphAttributes.position;
  const M = new T.MeshStandardMaterial({ roughness: badan.material.roughness, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
  const j = new T.SkinnedMesh(G, M); j.name = 'muka'; j.frustumCulled = false; j.receiveShadow = true; j.renderOrder = 1;
  j.bind(badan.skeleton, badan.bindMatrix); j.morphTargetInfluences = badan.morphTargetInfluences; j.morphTargetDictionary = badan.morphTargetDictionary;
  j.userData.asas = B; j.userData.penuh = G;
  j.onBeforeRender = () => { M.color.copy(badan.material.color); };      // warna kulit pilihan mengikut badan
  return j;
}
