// Flora hutan hujan: semua pokok, buluh, palma dan renek dibina oleh kod; daun diambil daripada atlas h-daun.webp (daun yang dimodelkan dan difoto).
// Setiap fungsi memulangkan geometri { daun, batang } dalam meter, tapak pada y = 0.
import * as T from 'three';
import { rawak } from './alat.js';
import { masa, angin } from './alam.js';

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const licin = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Sel atlas: [u0, v0, u1, v1]
const SEL = { rimbun: [0, 0.5, 0.25, 1], halus: [0.25, 0.5, 0.5, 1], ara: [0, 0, 0.25, 0.5], buluh: [0.25, 0, 0.5, 0.5], palma: [0.5, 0, 0.625, 1], paku: [0.625, 0, 0.75, 1], pisang: [0.75, 0, 0.875, 1], keladi: [0.875, 0, 1, 1] };
for (const k in SEL) { const e = 0.0015, s = SEL[k]; SEL[k] = [s[0] + e, s[1] + e, s[2] - e, s[3] - e]; }

export class Bina {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  bucu(p, n, u, v, c) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.u.push(u, v); if (c.length) this.c.push(c[0], c[1], c[2]); else this.c.push(c, c, c); return this.p.length / 3 - 1; }
  geo() { const g = new T.BufferGeometry(), f = (a, k) => new T.Float32BufferAttribute(a, k); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('uv', f(this.u, 2)); g.setAttribute('color', f(this.c, 3)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
  /** Batang atau dahan: titik lengkung, jejari(t, sudut), bahagian lilitan dan panjang. */
  tiub(titik, jejari, { lilit = 8, ruas = 10, uv = [1, 1.6], warna = () => 1, lurus = false } = {}) {
    const c = new T.CatmullRomCurve3(titik), L = c.getLength(), b = V(), t = V(), q = V(), x = V(1, 0, 0), y = V(), awal = this.p.length / 3, pusat = [];
    for (let i = 0; i <= ruas; i++) {
      const s = i / ruas; c.getPoint(s, b); c.getTangent(s, t); x.addScaledVector(t, -x.dot(t)).normalize(); y.crossVectors(t, x); pusat.push(b.clone());
      for (let j = 0; j <= lilit; j++) { const a = j / lilit * PI * 2, r = jejari(s, a), d = 0.02, dr = (jejari(s, a + d) - jejari(s, a - d)) / (2 * d); q.copy(x).multiplyScalar(Math.cos(a)).addScaledVector(y, Math.sin(a)); const n = q.clone().addScaledVector(x.clone().multiplyScalar(-Math.sin(a)).addScaledVector(y, Math.cos(a)), -dr / Math.max(r, 1e-3)).normalize(); this.bucu(q.clone().multiplyScalar(r).add(b), n, j / lilit * uv[0], lurus ? s * uv[1] : s * L / uv[1], warna(s, b, a, r)); }
    }
    const k = lilit + 1; for (let i = 0; i < ruas; i++) for (let j = 0; j < lilit; j++) { const a = awal + i * k + j; this.i.push(a, a + 1, a + k, a + 1, a + k + 1, a + k); } return c;
  }
  /** Kad rata (dua segi tiga) untuk telefon. */
  static ringan = false;
  /** Seranting daun: empat segi dengan pusat timbul. n: hadapan kad, atas: arah ranting, nl: normal pencahayaan. */
  kad(p, n, atas, s, sel, nl, c, timbul = 0.16) {
    const [a, b, d, e] = SEL[sel], y = atas.clone().addScaledVector(n, -atas.dot(n)).normalize(), x = V().crossVectors(y, n), B = (i, j, k) => this.bucu(p.clone().addScaledVector(x, i * s * 0.5).addScaledVector(y, j * s * 0.5).addScaledVector(n, k * s), nl.clone().addScaledVector(x, i * 0.22).addScaledVector(y, j * 0.22).normalize(), a + (d - a) * (i * 0.5 + 0.5), b + (e - b) * (j * 0.5 + 0.5), c);
    if (Bina.ringan) { const q = [B(-1, -1, 0), B(1, -1, timbul), B(1, 1, 0), B(-1, 1, timbul)]; this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); return; }
    const o = B(0, 0, timbul), k = [B(-1, -1, 0), B(1, -1, 0), B(1, 1, 0), B(-1, 1, 0)]; for (let i = 0; i < 4; i++) this.i.push(o, k[i], k[(i + 1) % 4]);
  }
  /** Pelepah: jalur melengkung berlipat V sepanjang lengkung. lebar(t). */
  jalur(titik, lebar, sel, { ruas = 7, lipat = 0.25, sisi = null, warna = () => 1, v0 = 0 } = {}) {
    if (Bina.ringan) ruas = Math.ceil(ruas * 0.6);
    const [a, b, d, e] = SEL[sel], c = new T.CatmullRomCurve3(titik), p = V(), t = V(), awal = this.p.length / 3, S = sisi || V().crossVectors(V(0, 1, 0), titik[titik.length - 1].clone().sub(titik[0])).normalize();
    for (let i = 0; i <= ruas; i++) { const s = i / ruas; c.getPoint(s, p); c.getTangent(s, t); const n = V().crossVectors(t, S).normalize(); for (const k of [-1, 0, 1]) this.bucu(p.clone().addScaledVector(S, k * lebar(s) * 0.5).addScaledVector(n, Math.abs(k) * lebar(s) * 0.5 * lipat), n.clone().addScaledVector(S, -k * lipat * 0.9).normalize(), a + (d - a) * (k * 0.5 + 0.5), b + (e - b) * (v0 + s * (1 - v0)), warna(s)); }
    for (let i = 0; i < ruas; i++) for (const k of [0, 1]) { const q = awal + i * 3 + k; this.i.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); }
  }
}

/** Rimbunan daun: kad pada kulit sebuah elipsoid. pusat dan jejari mahkota digunakan untuk teduhan dalam. */
export function rimbunan(D, r, c, R, n, saiz, sel, mahkota, RM, w) {
  if (Bina.ringan) { n = Math.round(n * 0.62); saiz *= 1.2; }
  for (let i = 0; i < n; i++) {
    const y = -0.45 + 1.45 * Math.sqrt(r()), a = r() * PI * 2, h = Math.sqrt(Math.max(0, 1 - y * y)), d = V(Math.cos(a) * h, y, Math.sin(a) * h), k = 0.62 + r() * 0.42, p = V(d.x * R.x, d.y * R.y, d.z * R.z).multiplyScalar(k).add(c);
    const luar = V((p.x - mahkota.x) / RM.x, (p.y - mahkota.y) / RM.y, (p.z - mahkota.z) / RM.z), t = luar.length(), n1 = d.clone().add(V(r() - 0.5, r() - 0.35, r() - 0.5).multiplyScalar(1.5)).normalize(), nl = d.clone().multiplyScalar(0.75).add(luar.clone().multiplyScalar(0.55)).add(V(0, 0.28, 0)).normalize();
    const teduh = (0.3 + 0.7 * licin(0.25, 1.0, t)) * (0.5 + 0.5 * licin(-0.5, 0.75, d.y)) * (0.68 + 0.32 * licin(-0.8, 0.7, luar.y)), b = 0.85 + r() * 0.35, kuning = r() * 0.16;
    D.kad(p, n1, V(d.x * 0.7 + r() - 0.5, r() * 0.9 - 0.25, d.z * 0.7 + r() - 0.5), saiz * (0.75 + r() * 0.55), sel, nl, [teduh * b * (w[0] + kuning), teduh * b * w[1], teduh * b * w[2]]);
  }
}
const kulitWarna = (gelap = 0.5, had = 1.6) => (s, p) => gelap + (1 - gelap) * licin(-0.2, had, p.y);

/** Pokok hutan. banir: kekuatan akar banir; mahkota mula pada y0 hingga t. */
export function pokokHutan({ benih = 1, t = 9, r0 = 0.24, y0 = 3.4, lebar = 3.2, rumpun = 16, kad = 24, saiz = 1.25, sel = 'rimbun', banir = 0, payung = 0, warna = [1, 1, 1], condong = 0.5 }) {
  const r = rawak(benih * 7919 + 11), D = new Bina(), B = new Bina(), ujung = t - lebar * 0.42, G = [V(0, -0.3, 0), V((r() - 0.5) * condong * 0.4, t * 0.22, (r() - 0.5) * condong * 0.4), V((r() - 0.5) * condong, t * 0.5, (r() - 0.5) * condong), V((r() - 0.5) * condong, ujung, (r() - 0.5) * condong)];
  const f = r() * 6, nb = 4 + (r() * 3 | 0), hb = banir * 2.1 / (ujung + 0.3);
  const batang = B.tiub(G, (s, a) => { const y = s, kb = banir ? Math.pow(Math.max(0, 1 - y / hb), 2.1) : 0, rusuk = Math.pow(0.5 + 0.5 * Math.cos(a * nb + f + Math.sin(a + f) * 0.7), 3.2); return r0 * (1 - 0.72 * s) * (1 + 0.05 * Math.sin(a * 3 + s * 9)) + r0 * 0.5 * Math.pow(Math.max(0, 1 - s * 9), 2) + banir * kb * rusuk * 1.15; }, { lilit: banir ? 28 : 10, ruas: banir ? 18 : 11, uv: [Math.max(1, Math.round(r0 * 5)), 2.2], warna: kulitWarna(0.42, 1.2) });
  const pusat = V(G[3].x, (y0 + t) / 2 + payung * 0.4, G[3].z), RM = V(lebar, (t - y0) / 2, lebar), titik = [];
  for (let i = 0; i < rumpun; i++) {           // pusat rumpun tersebar rata pada kulit mahkota (lingkaran emas)
    const k = (i + 0.5) / rumpun, y = payung ? 0.95 - k * 0.95 : 0.98 - k * 1.7, a = i * 2.39996 + r() * 0.5, h = Math.sqrt(Math.max(0, 1 - y * y)), q = 0.62 + r() * 0.24; titik.push(V(Math.cos(a) * h * RM.x * q, y * RM.y * q, Math.sin(a) * h * RM.z * q).add(pusat));
  }
  titik.forEach((c, i) => {
    const s0 = Math.min(0.97, Math.max(0.3, (c.y - 0.6 - lebar * 0.28 * (0.5 + r())) / ujung)), p = batang.getPoint(s0), tg = p.clone().lerp(c, 0.5); tg.y += (payung ? -0.1 : 0.06) * lebar * r(); const rb = r0 * (0.34 - 0.14 * s0) * (0.8 + r() * 0.4);
    B.tiub([p, tg, c.clone().add(V(0, -0.15, 0))], (s) => rb * (1 - 0.8 * s) + 0.012, { lilit: 5, ruas: 4, uv: [1, 1.4], warna: () => 0.5 });
    const R = lebar * (0.36 + r() * 0.14); rimbunan(D, r, c, V(R, R * (payung ? 0.55 : 0.72), R), kad, saiz, sel, pusat, RM, warna);
  });
  return { daun: D.geo(), batang: B.geo(), t: t + 0.8, l: lebar * 2.6 };
}

/** Pokok ara: batang berjalin, akar menjalar dan akar gantung hingga ke tanah. */
export function pokokAra({ benih = 3, t = 10.5, lebar = 5.4 }) {
  const r = rawak(benih * 7919 + 5), D = new Bina(), B = new Bina(), w = kulitWarna(0.4, 1.1), hb = t * 0.4;
  B.tiub([V(0, -0.3, 0), V(0.05, hb * 0.5, 0.04), V(0, hb, 0)], (s, a) => 0.42 - 0.08 * s + 0.09 * Math.sin(a * 5 + s * 4) + 0.35 * Math.pow(1 - Math.min(1, s * 2.2), 2), { lilit: 16, ruas: 8, uv: [3, 2], warna: () => 0.42 });
  for (let i = 0; i < 13; i++) {                // akar pencekik yang berpusing pada batang lalu menjalar keluar
    const a = i / 13 * PI * 2 + r() * 0.3, p = (r() - 0.5) * 1.3, R = 0.44, j = 1.0 + r() * 1.5, X = (q, d, y) => V(Math.cos(q) * d, y, Math.sin(q) * d), rr = 0.07 + r() * 0.09;
    B.tiub([X(a - p * 0.2, j, -0.12), X(a, j * 0.55, 0.1), X(a, R + 0.14, 0.55), X(a + p * 0.5, R + 0.02, hb * 0.5), X(a + p, R - 0.05, hb * 1.02)], (s) => rr * (0.45 + 0.75 * Math.sin(PI * Math.min(1, s * 0.8 + 0.18))), { lilit: 7, ruas: 13, uv: [1, 1.3], warna: w });
  }
  const pusat = V(0, t * 0.7, 0), RM = V(lebar, t * 0.3, lebar), N = 20;
  for (let i = 0; i < N; i++) {
    const k = (i + 0.5) / N, y = 0.95 - k * 1.25, a = i * 2.39996 + r() * 0.4, h = Math.sqrt(Math.max(0, 1 - y * y)), q = 0.66 + r() * 0.2, c = V(Math.cos(a) * h * RM.x * q, y * RM.y * q, Math.sin(a) * h * RM.z * q).add(pusat), rb = 0.09 + r() * 0.08, pg = V(c.x * 0.5, hb + (c.y - hb) * 0.62, c.z * 0.5);
    const d = B.tiub([V(Math.cos(a) * 0.25, hb * (0.8 + r() * 0.2), Math.sin(a) * 0.25), pg, c], (s) => rb * (1 - 0.75 * s) + 0.02, { lilit: 6, ruas: 6, uv: [1, 1.5], warna: () => 0.55 });
    const R = lebar * (0.3 + r() * 0.1); rimbunan(D, r, c, V(R, R * 0.66, R), 26, 1.4, 'ara', pusat, RM, [0.95, 1, 0.92]);
    if (i % 2) for (let m = 0; m < 2; m++) { const p = d.getPoint(0.4 + r() * 0.45), jk = r() * 0.35, tanah = r() < 0.6, bw = tanah ? -0.2 : p.y * (0.25 + r() * 0.4), ra = tanah ? 0.03 + r() * 0.035 : 0.012; B.tiub([p, V(p.x + (r() - 0.5) * 0.3, (p.y + bw) / 2, p.z + (r() - 0.5) * 0.3), V(p.x + jk, bw, p.z + (r() - 0.5) * 0.3)], (s) => ra * (0.7 + (tanah ? 0.9 * s * s : -0.4 * s)), { lilit: 5, ruas: 6, uv: [1, 1.2], warna: w }); }
  }
  return { daun: D.geo(), batang: B.geo(), t: t + 0.8, l: lebar * 2.5 };
}

/** Serumpun buluh: setiap batang beruas, melengkung keluar di hujung, ranting daun terkulai. */
export function rumpunBuluh({ benih = 5, n = 26, t = 9.5 }) {
  const r = rawak(benih * 7919 + 3), D = new Bina(), B = new Bina();
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, d = 0.95 * Math.sqrt((i + 0.4) / n), h = t * (0.72 + r() * 0.34), k = (0.5 + r() * 1.5) * (0.4 + d), q = a + (r() - 0.5) * 0.9, x = Math.cos(a) * d, z = Math.sin(a) * d, ra = 0.042 + r() * 0.024, tua = r(), w = tua > 0.8 ? [1.18, 1.0, 0.62] : [0.8 + r() * 0.3, 0.95 + r() * 0.12, 0.8];
    const c = B.tiub([V(x, -0.2, z), V(x + Math.cos(q) * k * 0.1, h * 0.35, z + Math.sin(q) * k * 0.1), V(x + Math.cos(q) * k * 0.42, h * 0.72, z + Math.sin(q) * k * 0.42), V(x + Math.cos(q) * k * 1.25, h, z + Math.sin(q) * k * 1.25)], (s) => ra * (1 - 0.8 * Math.pow(s, 1.7)), { lilit: 6, ruas: 9, uv: [1, 0.36], warna: (s, p) => { const g = (0.35 + 0.65 * licin(0, 1.6, p.y)) * (0.62 + 0.38 * d); return [w[0] * g, w[1] * g, w[2] * g]; } });
    for (let j = 0; j < 9; j++) { const s = 0.36 + 0.64 * Math.pow((j + r()) / 9, 0.85), p = c.getPoint(Math.min(1, s)), b = r() * PI * 2, u = V(Math.cos(b), 0, Math.sin(b)), sz = 1.15 + r() * 0.55, g = (0.55 + 0.45 * s) * (0.85 + r() * 0.3); D.kad(p.clone().addScaledVector(u, 0.32).add(V(0, -sz * 0.4, 0)), V(-u.z, 0.15, u.x).normalize(), V(-u.x * 0.35, 1, -u.z * 0.35), sz, 'buluh', u.clone().add(V(0, 0.75, 0)).normalize(), [g * 1.02, g, g * 0.9], 0.1); }
  }
  return { daun: D.geo(), batang: B.geo(), t: t * 1.08, l: 6.4 };
}

/** Palma hutan (nibung): batang halus bergelang dan mahkota pelepah melengkung. */
export function pokokPalma({ benih = 2, t = 6.4, n = 17 }) {
  const r = rawak(benih * 7919 + 9), D = new Bina(), B = new Bina(), cx = (r() - 0.5) * 0.9, cz = (r() - 0.5) * 0.9, atas = V(cx, t, cz);
  B.tiub([V(0, -0.2, 0), V(cx * 0.2, t * 0.35, cz * 0.2), V(cx * 0.8, t * 0.8, cz * 0.8), atas], (s) => 0.1 - 0.03 * s + 0.09 * Math.pow(Math.max(0, 1 - s * 12), 2), { lilit: 9, ruas: 12, uv: [1, 0.9], warna: (s, p) => { const g = 0.5 + 0.5 * licin(0, 1.5, p.y); return s > 0.91 ? [0.55, 0.85, 0.35] : [g, g, g * 0.95]; } });
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + r() * 0.3, k = i / n, L = 2.3 + r() * 0.6, naik = 1.25 - k * 1.75, u = V(Math.cos(a), 0, Math.sin(a)), P = (m, y) => atas.clone().addScaledVector(u, L * m).add(V(0, L * y, 0)), g = 1 - k * 0.32; D.jalur([P(0.02, 0), P(0.3, naik * 0.34), P(0.66, naik * 0.42 - 0.06), P(0.95 - 0.12 * k, naik * 0.22 - 0.42)], () => 0.98, 'palma', { ruas: 8, lipat: 0.5, sisi: V(-u.z, 0, u.x), v0: 0.08, warna: (s) => { const q = g * (0.5 + 0.5 * licin(0, 0.35, s)); return [q * (1 + k * 0.25), q, q * 0.9]; } }); }
  return { daun: D.geo(), batang: B.geo(), t: t + 1.6, l: 6 };
}

/** Kelapa pantai: batang condong bergelang, pelepah terkulai dan setandan buah. */
export function pokokKelapa({ benih = 1, t = 7.5, n = 24, condong = 2.2 }) {
  const r = rawak(benih * 7919 + 31), D = new Bina(), B = new Bina(), a0 = r() * 6.28, cx = Math.cos(a0) * condong, cz = Math.sin(a0) * condong, atas = V(cx, t, cz);
  B.tiub([V(0, -0.4, 0), V(cx * 0.3, t * 0.25, cz * 0.3), V(cx * 0.75, t * 0.65, cz * 0.75), atas], (s) => 0.13 - 0.045 * s + 0.12 * Math.pow(Math.max(0, 1 - s * 9), 2) + 0.006 * Math.sin(s * 170), { lilit: 9, ruas: 26, uv: [1, 0.8], warna: (s, p) => { const g = 0.75 + 0.25 * licin(0, 1.5, p.y); return [g, g * 0.95, g * 0.86]; } });
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + r() * 0.3, k = i / n, L = 2.7 + r() * 0.7, naik = 1.2 - k * 1.9, u = V(Math.cos(a), 0, Math.sin(a)), P = (m, y) => atas.clone().addScaledVector(u, L * m).add(V(0, L * y, 0)), tua = k > 0.86; D.jalur([P(0.02, 0.02), P(0.32, naik * 0.32), P(0.68, naik * 0.34 - 0.13), P(0.94 - 0.16 * k, naik * 0.1 - 0.58)], () => 0.95, 'palma', { ruas: 8, lipat: 0.62, sisi: V(-u.z, 0, u.x), v0: 0.08, warna: (s) => { const q = (1.05 - k * 0.34) * (0.55 + 0.45 * licin(0, 0.35, s)); return tua ? [q * 1.5, q * 1.05, q * 0.7] : [q * (1.02 + k * 0.2), q, q * 0.8]; } }); }
  for (let i = 0; i < 9; i++) { const a = i * 2.4, p = atas.clone().add(V(Math.cos(a) * 0.24, -0.2 - r() * 0.18, Math.sin(a) * 0.24)), w = [[0.75, 0.95, 0.4], [1.1, 0.85, 0.35], [0.6, 0.4, 0.22]][i % 3]; B.tiub([p.clone().add(V(0, 0.13, 0)), p.clone().add(V(0, 0.05, 0)), p.clone().add(V(0, -0.06, 0)), p.clone().add(V(0, -0.14, 0))], (s) => 0.012 + 0.105 * Math.sqrt(Math.max(0, Math.sin(PI * Math.min(0.99, s + 0.01)))), { lilit: 8, ruas: 6, uv: [0.2, 9], warna: () => w }); }
  return { daun: D.geo(), batang: B.geo(), t: t + 1.6, l: 7 };
}

/** Pokok pisang hutan. */
export function pokokPisang({ benih = 4, n = 8 }) {
  const r = rawak(benih * 7919 + 13), D = new Bina(), B = new Bina();
  B.tiub([V(0, -0.1, 0), V(0.02, 0.7, 0), V(0, 1.35, 0.02)], (s) => 0.11 - 0.05 * s, { lilit: 8, ruas: 4, uv: [1, 3], warna: (s) => [0.75 + s * 0.1, 0.95, 0.5] });
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + r() * 0.4, k = i / n, L = 1.7 + r() * 0.7, naik = 1.15 - k * 0.75, u = V(Math.cos(a), 0, Math.sin(a)), P = (m, y) => V(0, 1.15, 0).addScaledVector(u, L * m).add(V(0, L * y, 0)); D.jalur([P(0.01, 0), P(0.18, naik * 0.42), P(0.52, naik * 0.62), P(0.86, naik * 0.45 - 0.14 - r() * 0.2)], () => 0.6, 'pisang', { ruas: 9, lipat: 0.22, sisi: V(-u.z, 0, u.x), warna: (s) => { const q = (0.55 + 0.5 * licin(0, 0.4, s)) * (1 - k * 0.18); return [q * 0.95, q, q * 0.85]; } }); }
  return { daun: D.geo(), batang: B.geo(), t: 3.2, l: 4.6 };
}
/** Roset pelepah rendah: paku pakis atau keladi. */
export function roset({ benih = 1, sel = 'paku', n = 12, L = 0.95, lebar = 0.34, tegak = 0.75 }) {
  const r = rawak(benih * 7919 + 17), D = new Bina(), kel = sel === 'keladi';
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + r() * 0.5, k = i / n, l = L * (0.75 + r() * 0.45), y = tegak * (1.25 - k * 0.7), u = V(Math.cos(a), 0, Math.sin(a)), P = (m, q) => V().addScaledVector(u, l * m).add(V(0, l * q, 0)); D.jalur(kel ? [P(0.02, 0), P(0.13, y * 0.5), P(0.34, y * 0.86), P(0.8, y * 0.66)] : [P(0.02, 0), P(0.24, y * 0.5), P(0.62, y * 0.68), P(1, y * 0.36)], () => lebar, sel, { ruas: kel ? 8 : 6, lipat: kel ? 0.2 : 0.18, sisi: V(-u.z, 0, u.x), warna: (s) => { const q = 0.4 + 0.65 * licin(0, 0.6, s); return [q * 0.95, q, q * 0.88]; } }); }
  return { daun: D.geo(), t: L * 1.3, l: L * 2.4 };
}
/** Renek rendang. */
export function renek({ benih = 1, R = 0.62, n = 30, sel = 'rimbun' }) { const r = rawak(benih * 7919 + 23), D = new Bina(), c = V(0, R * 0.62, 0); rimbunan(D, r, c, V(R, R * 0.85, R), n, 0.62, sel, c, V(R, R, R), [1.05, 1.08, 0.95]); return { daun: D.geo(), t: R * 2, l: R * 3 }; }
/** Serumpun rumput: bilah sebenar yang meruncing dan melentur. */
export function rumput({ benih = 1, n = 20, t = 0.42, luas = 0.27 }) {
  const r = rawak(benih * 7919 + 29), D = new Bina(); if (Bina.ringan) n = Math.round(n * 0.7);
  for (let i = 0; i < n; i++) { const a = r() * PI * 2, d = Math.sqrt(r()) * luas, h = t * (0.5 + r() * 0.75), b = r() * PI * 2, k = h * (0.15 + r() * 0.6), w = 0.006 + r() * 0.006, x = Math.cos(a) * d, z = Math.sin(a) * d, sx = -Math.sin(b), sz = Math.cos(b), kr = r() < 0.16, hw = 0.72 + r() * 0.5, q = (y, m, s, g) => D.bucu(V(x + Math.cos(b) * k * m + sx * w * s, h * y, z + Math.sin(b) * k * m + sz * w * s), V(Math.cos(b) * 0.25, 1, Math.sin(b) * 0.25).normalize(), 0, 0, kr ? [g * 1.75, g * 1.2, g * 0.8] : [g * hw, g, g * 0.5]), i0 = D.p.length / 3; q(0, 0, -1, 0.3); q(0, 0, 1, 0.3); q(0.55, 0.3, -0.85, 0.72); q(0.55, 0.3, 0.85, 0.72); q(0.94, 1, 0, 1.08); D.i.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2, i0 + 2, i0 + 3, i0 + 4); }
  return { daun: D.geo(), t, l: 0.8 };
}

export const modRingan = (v) => { Bina.ringan = v; };

// ---------- Bahan ----------
/** Peta teduhan hutan (dilukis oleh alam-hutan.js): putih = cahaya matahari penuh. */
export const teduh = { peta: { value: null }, luas: { value: 1 } };
const putih = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); putih.needsUpdate = true; teduh.peta.value = putih;
const TV = 'uniform sampler2D petaTeduh;uniform float luasTeduh;varying float vTeduh;', TF = 'varying float vTeduh;';
export const TEDUH_AKHIR = '#include <lights_fragment_end>\nreflectedLight.directDiffuse*=vTeduh;reflectedLight.indirectDiffuse*=mix(.55,1.,vTeduh);';
const ANGIN = (g, t) => `#ifdef USE_INSTANCING\nfloat gq=instanceMatrix[3].x*.7+instanceMatrix[3].z*.9;\n#else\nfloat gq=0.;\n#endif\nfloat gh=clamp(transformed.y/${t.toFixed(2)},0.,1.),gk=${g.toFixed(3)}*gh*gh*anginAlam;transformed.x+=gk*(sin(masaAlam*1.1+gq)+.35*sin(masaAlam*2.7+gq*2.+transformed.y));transformed.z+=gk*.7*cos(masaAlam*.9+gq*1.3);`;
const TITIK = '#ifdef USE_INSTANCING\nvec4 pT=modelMatrix*instanceMatrix*vec4(transformed,1.);\n#else\nvec4 pT=modelMatrix*vec4(transformed,1.);\n#endif\nvTeduh=texture2D(petaTeduh,pT.xz/luasTeduh+.5).r;';
/** halus: dikira bagi setiap piksel (tanah), bukan setiap bucu. */
export function pasangTeduh(x, naik = 0, halus = false) { x.uniforms.petaTeduh = teduh.peta; x.uniforms.luasTeduh = teduh.luas; x.vertexShader = x.vertexShader.replace('#include <common>', `#include <common>\n${TV}`).replace('#include <project_vertex>', `${TITIK}${naik ? `vTeduh=mix(vTeduh,1.,clamp((pT.y-1.5)/${naik.toFixed(1)},0.,1.));` : ''}\n#include <project_vertex>`); x.fragmentShader = x.fragmentShader.replace('#include <common>', `#include <common>\n${TF}`).replace('#include <lights_fragment_end>', halus ? TEDUH_AKHIR.replace('\n', '\nfloat tdH=texture2D(petaTeduh,vMapUv/luasTeduh+.5).r;').replaceAll('vTeduh', 'tdH') : TEDUH_AKHIR); if (halus) x.fragmentShader = x.fragmentShader.replace(TF, `uniform sampler2D petaTeduh;uniform float luasTeduh;${TF}`); }

/** Daun: normal lembut (tidak terbalik di belakang kad), cahaya menembusi daun, dan tepi yang kekal penuh dari jauh. */
export function bahanDaun({ peta = null, alfa = null, goyang = 0.1, tinggi = 8, warna = '#ffffff', tembus = 0.9, naik = 4, piawai = false, tambah = '' }) {
  const m = new (piawai ? T.MeshStandardMaterial : T.MeshLambertMaterial)({ ...(piawai ? { roughness: 0.7 } : {}), map: peta, alphaMap: alfa, color: warna, vertexColors: true, side: T.DoubleSide, alphaTest: alfa ? 0.4 : 0, alphaToCoverage: !!alfa });
  m.onBeforeCompile = (x) => {
    x.uniforms.masaAlam = masa; x.uniforms.anginAlam = angin; pasangTeduh(x, naik);
    x.vertexShader = x.vertexShader.replace('#include <common>', '#include <common>\nuniform float masaAlam,anginAlam;').replace('#include <begin_vertex>', `#include <begin_vertex>\n{\n${ANGIN(goyang, tinggi)}}`);
    x.fragmentShader = x.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <alphatest_fragment>', (alfa ? 'vec2 tx=vAlphaMapUv*vec2(2048.,1024.);float ml=max(0.,.5*log2(max(dot(dFdx(tx),dFdx(tx)),dot(dFdy(tx),dFdy(tx)))));diffuseColor.a*=1.+ml*.24;\n' : '') + '#include <alphatest_fragment>')
      .replace(TEDUH_AKHIR, `#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\n{float tb=pow(max(0.,dot(-normalize(vViewPosition),directionalLights[0].direction)*.5+.5),3.);reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(1.05,1.1,.3)*tb*${tembus.toFixed(2)}*RECIPROCAL_PI;}\n#endif\n${TEDUH_AKHIR.split('\n')[1]}`);
  };
  m.customProgramCacheKey = () => `daun${goyang}${tinggi}${tembus}${naik}${!!alfa}${piawai}${tambah.length}`; return m;
}
export function bahanKulit(peta, normal = null, { warna = '#ffffff', skala = 1, naik = 5, piawai = false } = {}) {
  const m = new (piawai ? T.MeshStandardMaterial : T.MeshLambertMaterial)({ map: peta, normalMap: normal, normalScale: new T.Vector2(skala, skala), color: warna, vertexColors: true }); m.onBeforeCompile = (x) => pasangTeduh(x, naik); m.customProgramCacheKey = () => `kulit${naik}${piawai}`; return m;
}
