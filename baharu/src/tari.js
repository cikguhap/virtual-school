// Koreografi tarian dan silat. Setiap fungsi memulangkan sasaran badan pada masa t (saat); avatar.js menyelesaikannya dengan
// kinematik songsang, jadi satu koreografi sesuai untuk lelaki dan perempuan dan tiada fail rakaman tambahan.
//   h  [x,y,z] anjakan pinggul (m)           hr, d, k [pusing, tunduk, senget] pinggul, dada, kepala (radian)
//   L,R tangan: p [luar, atas, hadapan] dari bahu (1 = lengan lurus), s arah siku, f arah jari, t arah tapak, j jari (-1 lentik, 0 lurus, 1 genggam)
//   kL,kR kaki: [luar, atas, hadapan, pusing keluar, tumit naik]      ry pusingan seluruh badan
// Sumazau: dua motif asas (langkah sisi, kemudian tangan terbuka seperti helang). Zapin: langkah asas Zapin Melayu Johor (silang, silang, buka, pusing 180°).
// Mengalai: lutut bengkok, tapak menggelongsor, tangan melimbai dengan jari lentik.
export const TARI = [['twist', 'Twist'], ['sumazau', 'Sumazau'], ['mengalai', 'Mengalai'], ['zapin', 'Zapin'], ['silat', 'Silat']];
export const LUCU = { l_ayam: 'Tarian Ayam', l_robot: 'Tarian Robot', l_heli: 'Kipas Helikopter', l_bintang: 'Lompat Bintang', l_goyang: 'Goyang Pinggul', l_floss: 'Tarian Floss', l_dab: 'Gaya Dab', l_tepuk: 'Tepuk Tangan', l_angguk: 'Angguk Rock', l_larian: 'Lari Setempat' };
/** Tempoh ulangan (saat): penari pada peranti berlainan bermula pada fasa rentak yang sama. */
export const RENTAK = { twist: 2 / 2.15, sumazau: 20.8, zapin: 2 / 1.95 };
export const sahTari = (id) => typeof id === 'string' && Object.hasOwn(GERAK, id);

const PI = Math.PI, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs;
const had = (v, a = 0, b = 1) => max(a, min(b, v)), halus = (u) => { u = had(u); return u * u * (3 - 2 * u); }, campur = (a, b, u) => a + (b - a) * u, vek = (a, b, u) => a.map((v, i) => campur(v, b[i], u));
const mod = (a, n) => ((a % n) + n) % n;
const campurTangan = (A, B, u) => ({ p: vek(A.p, B.p, u), s: vek(A.s, B.s, u), f: vek(A.f, B.f, u), t: vek(A.t, B.t, u), j: campur(A.j, B.j, u) });
const TEGAK = { h: [0, -0.015, 0], hr: [0, 0, 0], d: [0, 0, 0], k: [0, 0, 0], kL: [0.02, 0, 0, 0.15, 0], kR: [0.02, 0, 0, 0.15, 0], ry: 0 };
const SISI = { p: [0.2, -0.95, 0.06], s: [0.4, -0.2, -0.9], f: [0.05, -1, 0.1], t: [-1, 0, 0], j: 0 };
const PINGGANG = { p: [0.02, -0.72, 0.18], s: [1, 0, -0.35], f: [-0.75, -0.35, 0.5], t: [-0.6, 0, -0.8], j: 0.35 };       // tangan di pinggang
const DADA = { p: [-0.3, -0.42, 0.5], s: [0.7, -0.6, -0.2], f: [-0.95, 0.1, 0.25], t: [0, -0.4, -0.9], j: 0.9 };            // lengan dibengkok di hadapan

/** Langkah berkiraan: kunci[i] ialah kedudukan kaki [luar, hadapan, pusing] pada kiraan i; kaki yang berpindah diangkat. */
function tapak(kunci, b, naik = 0.07, tahan = 0.35) {
  const n = kunci.length, i = Math.floor(mod(b, n)), f = mod(b, 1), a = kunci[i], c = kunci[(i + 1) % n], u = halus((f - tahan) / (1 - tahan)), gerak = Math.hypot(a[0] - c[0], a[1] - c[1]) + abs((a[2] || 0) - (c[2] || 0)) * 0.1 + (c[3] ? 0.2 : 0), l = gerak > 0.02 ? sin(PI * u) : 0;
  return { q: [campur(a[0], c[0], u), l * naik, campur(a[1], c[1], u), campur(a[2] || 0, c[2] || 0, u) + 0.12, l * 0.35], bebas: l };
}
/** Pinggul di antara dua kaki, condong ke kaki yang menapak. */
const imbang = (l, r, y) => { const w = 0.5 + (r.bebas - l.bebas) * 0.3; return [l.q[0] * w - r.q[0] * (1 - w), y, l.q[2] * w + r.q[2] * (1 - w)]; };

const GERAK = {
  twist(t) {
    const b = t * 2.15 * PI, w = sin(b), rendah = 0.5 - 0.5 * cos(t * 0.75);
    return { h: [w * 0.02, -0.07 - rendah * 0.09 + abs(cos(b)) * 0.015, 0], hr: [w * 0.5, 0.05, w * 0.05], d: [-w * 0.42, 0.06 + rendah * 0.1, -w * 0.07], k: [-w * 0.1, -0.03, w * 0.1],
      kL: [0.05, 0, 0.02, 0.12 + w * 0.5, 0.3], kR: [0.05, 0, 0.02, 0.12 - w * 0.5, 0.3],
      L: { p: [0.2, -0.45 + w * 0.06, 0.5 - w * 0.2], s: [0.8, -0.6, -0.3], f: [-0.15, 0.25, 0.95], t: [-0.95, -0.2, 0], j: 0.75 }, R: { p: [0.2, -0.45 - w * 0.06, 0.5 + w * 0.2], s: [0.8, -0.6, -0.3], f: [-0.15, 0.25, 0.95], t: [-0.95, -0.2, 0], j: 0.75 } };
  },
  sumazau(t, P) {
    // Ikut rakaman langkah asas: 8 langkah sisi (1.3 s setiap satu, tangan berhayun serentak ke depan dan ke belakang), kemudian 12 enjut setempat dengan kepak
    const c = mod(t, 20.8), A = c < 10.4, v = A ? c / 1.3 % 1 : 0, n = A ? Math.floor(c / 1.3) : 0, d = n % 2 ? 1 : -1, S = P ? 0.3 : 0.38;     // d: arah langkah, 1 = kiri penari
    const u = A ? 0 : halus((c - 10.4) / 1.3) - halus((c - 19.7) / 1.1), xa = -d * S / 2, xb = -xa, u1 = halus(v / 0.24), u2 = halus((v - 0.36) / 0.3), hx = campur(xa, xb, halus((v - 0.04) / 0.56));
    const dulu = [campur(xa, xb, u1), sin(PI * had(v / 0.24)) * 0.04, -0.05 * (1 - u1), 0.5 * (1 - u1)], ikut = [campur(xa, xb, u2), sin(PI * had((v - 0.36) / 0.3)) * 0.035, -0.05 * u2, 0.5 * u2];
    const e = A ? 0 : (c - 10.4) / 1.3 * 1.5, bengkok = (0.5 - 0.5 * cos(2 * PI * e)) * u, lambai = 0.5 - 0.5 * cos(2 * PI * (e - 0.06)), kaki = (kiri) => {
      const q = (d > 0) === kiri ? dulu : ikut; return [q[0] * (kiri ? 1 : -1) - 0.012, q[1], campur(q[2], kiri ? 0.045 : -0.045, u), 0.14, campur(q[3], kiri ? 0.05 : 0.2, u) + bengkok * 0.46]; };
    const w = cos(2 * PI * (v - 0.27)), g = 0.2 + w * (P ? 0.42 : 0.5), depan = 0.5 + 0.5 * w, x = { p: [0.2, -cos(g) * 0.95, sin(g) * 0.95], s: [0.55, -0.3, -0.8], f: [0.04, -cos(g + 0.12), sin(g + 0.12)], t: vek([-1, 0, 0], [-0.6, -0.62, -0.5], depan), j: 0.12 };
    // Kepak: badan turun, pergelangan melentik ke atas; badan naik, jari jatuh lembut. Lelaki separas bahu, perempuan rendah sedikit
    const f = P ? vek([0.92, -0.26, 0.24], [0.66, 0.68, 0.24], lambai) : vek([0.82, -0.52, 0.2], [0.96, 0.2, 0.2], lambai);
    const y = { p: [0.93, P ? -0.27 + lambai * 0.13 : -0.07 + lambai * 0.06, 0.16], s: [0.05, P ? -0.95 : -0.75, -0.55], f, t: [f[1], -f[0], 0.05], j: P ? campur(0.08, -0.12, lambai) : campur(0.18, 0.04, lambai) };
    const tangan = campurTangan(x, y, u); tangan.p[0] += sin(PI * u) * 0.12;
    return { h: [hx, campur(-0.045 - 0.028 * cos(2 * PI * (v - 0.27)), -0.012, u) - bengkok * 0.062, bengkok * 0.012], hr: [0, 0.03, 0], d: [0, 0.02 - bengkok * 0.02, -d * 0.035 * sin(PI * v) * (1 - u)], k: [0, 0.02, 0], kL: kaki(true), kR: kaki(false), L: tangan, R: tangan };
  },
  mengalai(t, P) {
    const b = t * 0.62, a = sin(b * PI * 0.5), s = sin(t * 4.4), sl = max(0, s), sr = max(0, -s);
    const tangan = (d) => { const u = 0.5 + 0.5 * sin(b * PI * 0.5 * 1 + (d > 0 ? 0 : PI)), w = sin(b * PI + (d > 0 ? 0.4 : 0.4 + PI)), w2 = cos(b * PI + (d > 0 ? 0.4 : 0.4 + PI));     // u: satu tangan melimbai ke luar, satu di hadapan
      return { p: [campur(0.12, 0.72, u), campur(-0.38, P ? -0.12 : 0.06, u) + w * 0.07, campur(0.62, 0.38, u) + w2 * 0.05], s: [0.65, -0.75, -0.1], f: [campur(-0.25, 0.75, u) + w2 * 0.35, 0.55 + w * 0.45, campur(0.65, 0.2, u)], t: [campur(0.1, 0.55, u), -0.55 + w2 * 0.35, 0.65], j: -0.95 + 0.25 * abs(w) }; };
    return { h: [a * 0.045, -0.105 + abs(s) * 0.008, 0], hr: [a * 0.14, 0.05, -a * 0.04], d: [a * 0.12, -0.02, a * 0.08], k: [a * 0.22, 0.05, -a * 0.09],
      kL: [0.0, 0, sl * 0.035, 0.22, sl * 0.26], kR: [0.0, 0, sr * 0.035, 0.22, sr * 0.26], L: tangan(1), R: tangan(-1), ry: sin(t * 0.33) * 0.75 };
  },
  zapin(t) {
    // Lapan kiraan: 1 kiri silang, 2 kanan silang, 3 kiri buka, 4 rapat, 5-6 melangkah sambil berpusing 180°, 7-8 rapat dan lonjak kecil
    const b = t * 1.95, c = mod(b, 8), n = Math.floor(b / 8), KL = [[0.02, 0], [-0.15, 0.2, -0.25], [0.05, 0.06], [0.2, 0.0], [0.2, 0.0], [0.03, 0.2], [0.03, 0.02], [0.02, 0, 0, 1]], KR = [[0.02, 0], [0.02, 0], [-0.15, 0.24, -0.25], [0.0, 0.06], [0.0, 0.0], [0.0, 0.0], [0.03, 0.2], [0.02, 0, 0, 1]];
    const l = tapak(KL, c), r = tapak(KR, c), enjut = sin(PI * mod(b, 1)), a = cos(PI * b), g0 = halus((c - 7.1) / 0.9), g = n % 2 ? 1 - g0 : g0, lonjak = c > 7 ? sin(PI * (c - 7)) * 0.045 : 0;
    const ayun = { p: [0.24, -0.82, 0.12 + a * 0.38], s: [0.45, -0.35, -0.85], f: [0, -0.8, 0.45 + a * 0.35], t: [-1, 0, 0], j: 0.7 }, simpan = { ...DADA, p: [-0.28, -0.46 + enjut * 0.03, 0.5] };
    const h = imbang(l, r, -0.05 - (1 - enjut) * 0.02 + lonjak); l.q[1] += lonjak; r.q[1] += lonjak;
    return { h, hr: [a * 0.07, 0.07, 0], d: [-a * 0.12, 0.09, a * 0.02], k: [0, -0.04, -a * 0.05], kL: l.q, kR: r.q, L: campurTangan(simpan, ayun, g), R: campurTangan(ayun, simpan, g), ry: -PI * (n + halus((c - 4.2) / 2.3)) };
  },
  silat(t, P) {
    const c = mod(t, 15), s = P ? 0.62 : 1;            // perempuan: kuda-kuda dan tendangan lebih rendah
    let i = 0; while (i < SILAT.length - 2 && c >= SILAT[i + 1][0]) i++; const [t0, A] = SILAT[i], [t1, B, gaya] = SILAT[i + 1], u0 = had((c - t0) / (t1 - t0)), u = gaya === 'pantas' ? 1 - (1 - u0) ** 3 : halus(u0);
    const X = lengkap(A), Y = lengkap(B), o = {}; for (const k of ['h', 'hr', 'd', 'k', 'kL', 'kR']) o[k] = vek(X[k], Y[k], u); o.ry = campur(X.ry, Y.ry, u); o.tapakRata = 1;
    for (const k of ['L', 'R']) { o[k] = { j: campur(X[k].j, Y[k].j, u) }; for (const q of ['p', 's', 'f', 't']) o[k][q] = vek(X[k][q], Y[k][q], u); if (gaya === 'bunga') { const l = sin(PI * u0); o[k].p[1] += l * 0.18; o[k].p[0] += l * 0.16; o[k].f[1] += l * 0.8; } }
    const ang = (k) => { const pindah = Math.hypot(X[k][0] - Y[k][0], X[k][2] - Y[k][2]); if (pindah > 0.04 && X[k][1] + Y[k][1] < 0.05) o[k][1] += sin(PI * u) * 0.05; }; ang('kL'); ang('kR');
    for (const k of ['kL', 'kR']) { o[k][0] *= s; o[k][1] *= P ? 0.45 : 1; o[k][2] *= s; } o.h[1] = -0.015 + (o.h[1] + 0.015) * (P ? 0.7 : 1); o.h[0] *= s; o.h[2] *= s; o.h[1] += sin(t * 2.1) * 0.004; return o;
  },
  // ---------- Tarian rawak ----------
  l_ayam(t) { const f = sin(t * 11), p = sin(t * 5.5), q = max(0, sin(t * 2.75)); const s = { p: [0.02, -0.3, 0.2], s: [1, 0.1 + f * 0.75, -0.25], f: [-0.7, -0.6, 0.2], t: [-0.5, 0, -0.85], j: 0.5 };
    return { h: [p * 0.04, -0.12 + abs(p) * 0.03, -0.02], hr: [p * 0.15, 0.2, 0], d: [0, 0.12, p * 0.05], k: [p * 0.25, -0.25 + q * 0.45, 0], kL: [0.06, max(0, p) * 0.09, 0, 0.35, max(0, p) * 0.4], kR: [0.06, max(0, -p) * 0.09, 0, 0.35, max(0, -p) * 0.4], L: s, R: s }; },
  l_robot(t) { const b = t * 1.6, n = Math.floor(b), u = 1 - (1 - had(mod(b, 1) * 3.2)) ** 2, K = [[0.35, 1, 0], [-0.35, 0, 1], [0, 1, 1], [0.5, 0, 0]], a = K[mod(n - 1, 4)], c = K[mod(n, 4)], q = a.map((v, i) => campur(v, c[i], u)), g = max(0, 1 - mod(b, 1) * 4) * sin(t * 55) * 0.012;
    const s = (v) => ({ p: [0.3, campur(-0.86, -0.02, v), 0.48], s: [0.3, campur(-0.4, -1, v), -0.6], f: [0, campur(-0.05, 1, v), campur(1, 0.05, v)], t: [-1, 0, 0], j: 0 });
    return { h: [q[0] * 0.05, -0.02, 0], hr: [q[0] * 0.5, 0, 0], d: [q[0] * 0.5, g, 0], k: [q[0] * -1.1, 0, 0], kL: [0.04, 0, 0, 0.05, 0], kR: [0.04, 0, 0, 0.05, 0], L: s(q[1]), R: s(q[2]) }; },
  l_heli(t) { const b = t * 7, a = sin(b), s = { p: [0.97, 0.02, 0.05], s: [0, -0.8, -0.6], f: [1, 0, 0], t: [0, -1, 0], j: 0 }; return { h: [0, -0.06, 0], hr: [0, 0, a * 0.03], d: [0, 0.06, sin(t * 2) * 0.12], k: [0, -0.12, 0], kL: [0.05, max(0, a) * 0.06, 0, 0.2, max(0, a) * 0.4], kR: [0.05, max(0, -a) * 0.06, 0, 0.2, max(0, -a) * 0.4], L: s, R: s, ry: t * 3.6 }; },
  l_bintang(t) { const b = mod(t * 1.55, 1), u = b < 0.5 ? halus(b * 2) : 1 - halus(b * 2 - 1), l = abs(sin(b * 2 * PI)), y = l * 0.09, s = { p: [campur(0.2, 0.55, u), campur(-0.95, 0.78, u) , 0.08], s: [1, 0, -0.5], f: [campur(0.05, 0.35, u), campur(-1, 0.93, u), 0], t: [campur(-1, 0.3, u), campur(0, -0.3, u), 0.4 * u], j: 0 }; s.p[0] += sin(PI * u) * 0.45;
    return { h: [0, y - 0.05 * (1 - l), 0], hr: [0, 0, 0], d: [0, 0, 0], k: [0, -0.05, 0], kL: [u * 0.24, y, 0, 0.2, l * 0.5], kR: [u * 0.24, y, 0, 0.2, l * 0.5], L: s, R: s }; },
  l_goyang(t) { const b = t * 4.6; return { h: [sin(b) * 0.075, -0.05, cos(b) * 0.045], hr: [sin(b) * 0.12, cos(b) * 0.1, -sin(b) * 0.13], d: [-sin(b) * 0.1, -cos(b) * 0.08, sin(b) * 0.13], k: [sin(b * 0.5) * 0.15, 0, sin(b) * 0.05], kL: [0.07, 0, 0, 0.25, 0], kR: [0.07, 0, 0, 0.25, 0], L: PINGGANG, R: PINGGANG }; },
  l_floss(t) { const b = t * 1.75, a = -cos(PI * b), z = had(sin(PI * (b * 0.5 + 0.25)) * 3, -1, 1), s = (d) => ({ p: [a * d * 0.52 + 0.06, -0.8, 0.3 * z], s: [0.4, 0, -1], f: [a * d * 0.45, -0.9, 0.15 * z], t: [-0.4, 0, -0.9], j: 0.95 });
    return { h: [-a * 0.075, -0.05, 0], hr: [0, 0.03, a * 0.1], d: [0, 0.05, -a * 0.12], k: [0, 0, a * 0.04], kL: [0.06, 0, 0, 0.15, 0], kR: [0.06, 0, 0, 0.15, 0], L: s(1), R: s(-1) }; },
  l_dab(t, P) { const b = t * 0.95, n = Math.floor(b), v = mod(b, 1), u = halus(v * 4) - halus((v - 0.72) * 3.6), d = n % 2 ? 1 : -1, y = P ? 0.18 : 0.62;
    const lurus = { p: vek(SISI.p, [0.74, y, 0.1], u), s: vek(SISI.s, [0.3, -0.9, -0.3], u), f: vek(SISI.f, [0.8, y, 0.1], u), t: vek(SISI.t, [0, -1, 0.2], u), j: 0 }, bengkok = { p: vek(SISI.p, [-0.42, 0.12, 0.5], u), s: vek(SISI.s, [0.7, -0.1, 0.75], u), f: vek(SISI.f, [-0.85, P ? 0.2 : 0.5, 0.1], u), t: vek(SISI.t, [0, -0.4, -0.9], u), j: 0 };
    return { h: [d * u * 0.04, -0.03 - abs(sin(t * 6)) * 0.02 - u * 0.03, 0], hr: [0, 0, 0], d: [-d * u * 0.25, u * 0.12, d * u * 0.12], k: [-d * u * 0.45, u * 0.5, 0], kL: [0.07, 0, 0, 0.2, d < 0 ? u * 0.35 : 0], kR: [0.07, 0, 0, 0.2, d > 0 ? u * 0.35 : 0], L: d > 0 ? lurus : bengkok, R: d > 0 ? bengkok : lurus }; },
  l_tepuk(t, P) { const b = t * 2, a = abs(sin(PI * b)), s0 = sin(PI * b * 0.5), y = P ? -0.2 : 0.62, s = { p: [campur(-0.29, 0.02, a), y, P ? 0.6 : 0.42], s: [0.8, P ? -0.6 : -0.1, 0.1], f: [-0.1, 0.9, 0.35], t: [-1, 0, 0.1], j: 0 };
    return { h: [s0 * 0.06, -0.03 + a * 0.02, 0], hr: [s0 * 0.1, 0, 0], d: [0, -0.04, -s0 * 0.07], k: [s0 * 0.12, -0.12, s0 * 0.08], kL: [0.06, max(0, -s0) * 0.03, 0, 0.2, max(0, -s0) * 0.35], kR: [0.06, max(0, s0) * 0.03, 0, 0.2, max(0, s0) * 0.35], L: s, R: s }; },
  l_angguk(t) { const b = t * 2.1 * PI, a = 0.5 + 0.5 * sin(b), p = sin(b * 2);           // gitar olok-olok
    return { h: [0, -0.1 - a * 0.02, -0.03], hr: [0.35, 0.1, 0], d: [0.1, 0.08 + a * 0.16, 0], k: [-0.2, -0.12 + a * 0.6, 0], kL: [0.12, 0, 0.14, 0.2, 0], kR: [0.1, 0, -0.1, 0.35, a * 0.2], L: { p: [0.55, -0.28, 0.5], s: [0.5, -0.85, 0], f: [-0.2, 0.75, -0.3], t: [-0.5, 0.2, -0.8], j: 0.55 }, R: { p: [-0.12, -0.68 + p * 0.07, 0.34], s: [0.9, 0, -0.5], f: [-0.85, -0.45, 0.1], t: [0, 0.1, -1], j: 0.6 } }; },
  l_larian(t, P) { const b = t * 1.6 * 2 * PI, a = sin(b), l = max(0, a), r = max(0, -a), g = P ? 0.55 : 1, s = (v) => ({ p: [0.12, -0.55 + v * 0.12, 0.22 + v * 0.42], s: [0.35, -0.4, -1], f: [-0.1, 0.35 + v * 0.3, 0.9], t: [-1, 0, 0], j: 1 });
    return { h: [0, -0.03 + abs(cos(b)) * 0.035, 0], hr: [a * 0.1, 0.06, 0], d: [-a * 0.16, 0.05, 0], k: [0, -0.05, 0], kL: [0, l * 0.3 * g, l * 0.12, 0.05, l * 0.5], kR: [0, r * 0.3 * g, r * 0.12, 0.05, r * 0.5], L: s(-a), R: s(a) }; },
  // ---------- Gerakan bilik. atas: lengan sahaja digerakkan, jadi boleh digunakan semasa duduk atau berjalan ----------
  lambai(t, P) { const w = sin(t * 8); return { atas: 1, L: null, R: { p: [0.4 + w * 0.05, P ? 0.2 : 0.5, 0.32], s: [0.55, -0.85, -0.1], f: [w * 0.4, 1, 0.12], t: [0, -0.1, 1], j: -0.05 } }; },
  tepuk(t) { const a = abs(sin(t * 6.4)), s = { p: [campur(-0.3, -0.12, a), -0.3, 0.6], s: [0.7, -0.75, 0], f: [-0.08, 0.72, 0.62], t: [-1, 0, 0.05], j: 0 }; return { atas: 1, L: s, R: s }; },
  tekan(t) { const u = sin(PI * had(t / 0.9)); return { atas: 1, L: null, R: { p: [-0.12, -0.12 + u * 0.06, 0.62 + u * 0.32], s: [0.5, -0.85, 0], f: [-0.02, 0.22, 1], t: [-0.2, -1, 0.1], j: 0.12, b: 1 } }; },
  duduk_lantai(t) { const n = sin(t * 1.4) * 0.004, s = { p: [0.02, -0.62, 0.42], s: [0.8, -0.3, -0.45], f: [-0.35, -0.35, 0.85], t: [-0.1, -1, -0.1], j: 0.1 };
    return { lantai: 1, h: [0, 0.13 + n, -0.1], hr: [0, -0.1, 0], d: [0, 0.16, 0], k: [sin(t * 0.5) * 0.12, 0, 0], kL: [-0.24, 0.02, 0.2, 0.9, 0.1], kR: [-0.24, 0.02, 0.36, 0.9, 0.1], lutut: [1, 0.35, 0.35], L: s, R: s }; },
  tidur(t) { const n = sin(t * 1.5) * 0.006; return { lantai: 1, h: [0, 0.12 + n, 0], hr: [0, -PI / 2, 0], d: [0, 0.02, 0], k: [0.25, -PI / 2 + 0.12, 0], kL: [0.02, 0.05, 0.86, 0.35, -PI / 2 + 0.25], kR: [0.02, 0.05, 0.86, 0.35, -PI / 2 + 0.25], lutut: [0.25, 1, 0.1],
    L: { p: [0.3, -0.93, 0.02], s: [0.6, 0, -0.8], f: [0.05, -1, 0], t: [-0.5, 0, -0.85], j: 0.2 }, R: { p: [-0.18, -0.72, 0.3], s: [0.95, 0, -0.1], f: [-0.8, -0.45, 0.1], t: [0, 0, -1], j: 0.08 } }; },
  nyanyi(t) { const r = tempo(), C = sin(t * r * PI), q = sin(t * r * 2 * PI), h2 = 0.5 + 0.5 * sin(t * r * PI * 0.5), a = halus(h2);
    return { h: [C * 0.045, -0.035 + abs(q) * 0.014, 0], hr: [C * 0.1, 0.02, -C * 0.03], d: [-C * 0.05, -0.05, C * 0.04], k: [C * 0.1, -0.08 + q * 0.03, C * 0.05], kL: [0.05, max(0, C) * 0.02, 0.04, 0.22, max(0, C) * 0.3], kR: [0.05, max(0, -C) * 0.02, -0.02, 0.22, max(0, -C) * 0.3],
      R: { p: [-0.26, 0.1, 0.4], s: [0.62, -0.8, 0], f: [-0.75, 0.2, 0.4], t: [-0.45, -0.1, -0.9], j: 1 }, L: { p: [campur(0.34, 0.74, a), campur(-0.55, -0.02, a), 0.42], s: [0.3, -0.9, -0.3], f: [campur(0.2, 0.75, a), campur(-0.1, 0.35, a), 0.5], t: [campur(-0.8, 0.1, a), campur(0.2, 0.85, a), 0.3], j: 0 } }; },
  penonton(t, P) { const r = tempo(), C = sin(t * r * PI), n = abs(C) * 0.025; return { h: [C * 0.04, -0.04 + n, 0], hr: [0, 0, 0], d: [0, -0.04, -C * 0.05], k: [C * 0.08, -0.1, C * 0.05], kL: [0.04, 0, 0, 0.2, max(0, -C) * 0.3], kR: [0.04, 0, 0, 0.2, max(0, C) * 0.3],
    L: SISI, R: { p: [0.18 + C * 0.24, P ? 0.2 : 0.72, 0.3], s: [0.5, -0.8, -0.1], f: [0, 0.05, 1], t: [-1, 0, 0.05], j: 1 } }; },
  penonton2(t, P) { const r = tempo(), u = max(0, sin(t * r * 2 * PI)), y = (P ? 0.02 : 0.3) + u * (P ? 0.16 : 0.36), s = { p: [0.14, y, 0.42], s: [0.6, -0.8, 0], f: [0, 0.25, 1], t: [-1, 0, 0.05], j: 1 }; return { h: [0, -0.06 + u * 0.045, 0], hr: [0, 0, 0], d: [0, -0.03, 0], k: [0, -0.1, 0], kL: [0.05, 0, 0, 0.2, u * 0.25], kR: [0.05, 0, 0, 0.2, u * 0.25], L: s, R: s }; },
};
/** Pukulan sesaat lagu yang sedang dimainkan (Bilik Bahasa). */
const tempo = () => (globalThis.__bpmNy || 120) / 60;

// Bunga silat: hormat, buka langkah, kuda-kuda, tumbuk, tangkis, elak, tendang, pusing, tutup. [saat, pose, gaya peralihan]
const T_ = (p, s, f, t, j) => ({ p, s, f, t, j }), AMAN = { L: SISI, R: SISI };
const KAWAL = T_([-0.12, -0.42, 0.5], [0.6, -0.8, 0], [-0.35, 0.85, 0.35], [-0.7, 0, 0.7], 0), HADANG = T_([0.12, -0.12, 0.86], [0.4, -0.9, 0], [0, 0.75, 0.6], [-0.2, -0.4, 0.9], 0), PINGGUL = T_([0.08, -0.62, 0.02], [0.35, 0, -1], [-0.1, 0.1, 1], [0, 1, 0], 1), TUMBUK = T_([-0.12, -0.1, 0.96], [0.3, -0.9, 0], [-0.05, 0, 1], [-0.3, -0.95, 0], 1), LEBAR = T_([0.8, -0.18, 0.4], [0.1, -0.95, -0.2], [0.5, 0.7, 0.3], [0.5, -0.3, 0.8], -0.15), ATAS = T_([-0.02, 0.55, 0.5], [0.8, 0.1, 0.2], [-0.8, 0.5, 0.1], [0.1, 0.2, 0.95], 0.9), SEMBAH = T_([-0.3, -0.36, 0.5], [0.75, -0.6, -0.1], [-0.02, 0.95, 0.25], [-1, 0, 0.05], 0);
const KUDA = { kL: [0.24, 0, 0.06, 0.55, 0], kR: [0.24, 0, -0.06, 0.55, 0] }, DEPAN_L = { kL: [0.06, 0, 0.34, 0.1, 0], kR: [0.1, 0, -0.26, 0.6, 0] }, DEPAN_R = { kR: [0.06, 0, 0.34, 0.1, 0], kL: [0.1, 0, -0.26, 0.6, 0] };
const lengkap = (x) => ({ ...TEGAK, ...AMAN, ...x });
const SILAT = [
  [0, {}], [0.9, { L: SEMBAH, R: SEMBAH }], [1.5, { L: SEMBAH, R: SEMBAH, d: [0, 0.3, 0], k: [0, 0.3, 0] }], [2.1, { L: SEMBAH, R: SEMBAH }],
  [3.1, { h: [0, -0.16, 0], ...KUDA, L: LEBAR, R: KAWAL, k: [0.35, 0, 0], d: [0.2, 0.05, 0] }, 'bunga'],
  [4.2, { h: [0, -0.17, 0], ...KUDA, L: KAWAL, R: LEBAR, k: [-0.35, 0, 0], d: [-0.2, 0.05, 0] }, 'bunga'],
  [5.1, { h: [0.02, -0.15, 0.08], ...DEPAN_L, L: HADANG, R: PINGGUL, d: [-0.25, 0.05, 0], k: [0.05, 0, 0] }, 'bunga'],
  [5.4, { h: [0.02, -0.16, 0.12], ...DEPAN_L, L: PINGGUL, R: TUMBUK, d: [0.45, 0.08, 0], k: [0, 0, 0] }, 'pantas'], [5.75, { h: [0.02, -0.16, 0.12], ...DEPAN_L, L: PINGGUL, R: TUMBUK, d: [0.45, 0.08, 0] }],
  [6.05, { h: [0.02, -0.16, 0.12], ...DEPAN_L, L: TUMBUK, R: PINGGUL, d: [-0.4, 0.08, 0], k: [0, 0, 0] }, 'pantas'], [6.45, { h: [0.02, -0.16, 0.12], ...DEPAN_L, L: TUMBUK, R: PINGGUL, d: [-0.4, 0.08, 0] }],
  [6.85, { h: [0, -0.13, 0.02], ...DEPAN_L, L: ATAS, R: PINGGUL, d: [-0.15, -0.08, 0], k: [0, -0.12, 0] }, 'pantas'], [7.2, { h: [0, -0.13, 0.02], ...DEPAN_L, L: ATAS, R: PINGGUL, d: [-0.15, -0.08, 0], k: [0, -0.12, 0] }],
  [8.0, { h: [-0.14, -0.25, 0], kL: [0.34, 0, 0.05, 0.35, 0], kR: [0.2, 0, -0.02, 0.75, 0], L: HADANG, R: KAWAL, d: [0.2, 0.18, -0.22], k: [0.3, -0.1, 0.1] }],
  [8.9, { h: [0.08, -0.07, 0.02], kL: [0.0, 0, 0.02, 0.35, 0], kR: [0.02, 0.3, 0.12, 0, 0.3], L: HADANG, R: KAWAL, d: [0, -0.05, 0] }],
  [9.2, { h: [0.08, -0.04, 0.05], kL: [0.0, 0, 0.02, 0.45, 0], kR: [-0.02, 0.62, 0.72, 0, -0.5], L: KAWAL, R: { ...PINGGUL, p: [0.3, -0.6, -0.1] }, d: [0.1, -0.22, 0], k: [0, 0.12, 0] }, 'pantas'], [9.4, { h: [0.08, -0.04, 0.05], kL: [0.0, 0, 0.02, 0.45, 0], kR: [-0.02, 0.62, 0.72, 0, -0.5], L: KAWAL, R: { ...PINGGUL, p: [0.3, -0.6, -0.1] }, d: [0.1, -0.22, 0], k: [0, 0.12, 0] }],
  [9.8, { h: [0.05, -0.08, 0.03], kL: [0.0, 0, 0.02, 0.35, 0], kR: [0.02, 0.26, 0.1, 0, 0.3], L: HADANG, R: KAWAL }],
  [10.4, { h: [0, -0.15, 0.06], ...DEPAN_R, L: KAWAL, R: HADANG, d: [0.15, 0.05, 0] }],
  [11.5, { h: [0, -0.17, 0], ...KUDA, L: LEBAR, R: LEBAR, ry: 2 * PI }, 'bunga'],
  [12.1, { h: [0, -0.18, 0.06], ...DEPAN_R, L: PINGGUL, R: { ...HADANG, p: [-0.1, -0.1, 0.95] }, d: [0.4, 0.06, 0], ry: 2 * PI }, 'pantas'], [12.7, { h: [0, -0.18, 0.06], ...DEPAN_R, L: PINGGUL, R: { ...HADANG, p: [-0.1, -0.1, 0.95] }, d: [0.4, 0.06, 0], ry: 2 * PI }],
  [13.7, { L: SEMBAH, R: SEMBAH, ry: 2 * PI }], [14.1, { L: SEMBAH, R: SEMBAH, ry: 2 * PI, d: [0, 0.2, 0], k: [0, 0.2, 0] }], [15, { ry: 2 * PI }],
];

/** Sasaran badan bagi tarian id pada masa t. perempuan: tangan tidak melebihi paras bahu (tudung dan baju kurung kekal kemas). */
export function sasaranTari(id, t, perempuan) {
  const o = { ...TEGAK, ...AMAN, ...GERAK[id](t, perempuan) };
  if (perempuan) for (const k of ['L', 'R']) if (o[k] && o[k].p[1] > 0.22) o[k] = { ...o[k], p: [o[k].p[0] * (1 + 0.15 * had((o[k].p[1] - 0.22) * 3)), 0.22, o[k].p[2]] };
  return o;
}

/** Joging: fasa 0..1 (0 = kaki kiri mendarat), laju m/s. Kaki mendarat hampir di bawah badan, tumit terangkat di belakang,
 *  siku berlipat kira-kira 90 darjah dan lengan berayun bertentangan dengan kaki sebelah yang sama. */
export const TEMPOH_JOGING = (laju) => 0.72 - 0.035 * max(0, min(3, laju - 2.2));
export function sasaranJoging(fasa, laju, perempuan) {
  const a = had((laju - 2) / 3), PIJAK = 0.38, L = min(0.74, laju * PIJAK * TEMPOH_JOGING(laju)), zf = L * 0.4, zb = L * 0.6, angkat = 0.2 + 0.12 * a, gelek = 2 * PI * fasa;
  const kaki = (f) => {
    f = ((f % 1) + 1) % 1; if (f < PIJAK) { const u = f / PIJAK, t = had((u - 0.45) / 0.55); return [-0.025, 0, zf - L * u, 0.05, campur(-0.16, 0, had(u / 0.18)) + 0.95 * t * t]; }
    const u = (f - PIJAK) / (1 - PIJAK), z = -zb + (L + 0.07) * halus(had(u / 0.86)) - 0.07 * halus(had((u - 0.86) / 0.14)), y = angkat * sin(PI * Math.pow(u, 0.6)) + 0.015 * sin(PI * u);
    return [-0.02, y, z, 0.05, u < 0.3 ? campur(0.95, 1.2, halus(u / 0.3)) : campur(1.2, -0.16, halus((u - 0.3) / 0.6))];
  };
  const kiri = cos(gelek + 0.25), lengan = (d) => {        // d: +1 lengan ke hadapan
    const t = -0.2 + (0.42 + 0.14 * a) * d, b = 1.5 + 0.22 * d, U = 0.53, F = 0.47, luar = perempuan ? 0.2 : 0.12;
    return { p: [luar - 0.13 * had(d * 0.5 + 0.5), -U * cos(t) - F * cos(t + b), U * sin(t) + F * sin(t + b)], s: [0.3, -cos(t), sin(t)], f: [-0.22, -cos(t + b), sin(t + b)], t: [-1, -0.1, -0.1], j: 0.62 };
  };
  return { ...TEGAK, h: [0, -0.05 - 0.026 * cos(4 * PI * (fasa - 0.19)), 0], hr: [-0.1 * kiri, 0.05, 0.03 * sin(gelek)], d: [0.17 * kiri, 0.13 + 0.05 * a, -0.02 * sin(gelek)], k: [0, -0.07 - 0.03 * a, 0], kL: kaki(fasa), kR: kaki(fasa + 0.5), L: lengan(-kiri), R: lengan(kiri) };
}
