// Jasad haiwan: setiap haiwan ialah kapsul. Yang bergerak mengelak yang di hadapan, dan tiada dua badan boleh bertindih.
const PAKSI = ['x', 'y', 'z'], had = (v, a, b) => Math.max(a, Math.min(b, v));
/** Kotak badan sebenar merangkumi semua bingkai animasi (diambil setiap beberapa bingkai). */
function kotak(model) {
  const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], d = model.vat ? model.vat.image.data : model.geo.attributes.position.array, l = model.vat ? 4 : 3, n = model.n, F = model.vat ? Math.min(d.length / 4 / n | 0, model.F * Math.max(1, model.klip?.length || 1)) : 1;
  for (let f = 0; f < F; f += 5) for (let i = 0; i < n; i++) for (let k = 0; k < 3 && !model.tanpa?.[i]; k++) { const v = d[(f * n + i) * l + k]; if (v < a[k]) a[k] = v; if (v > b[k]) b[k] = v; }
  return [a, b];
}
/** Titik terdekat antara dua tembereng (pusat c, arah u, separuh panjang h). Hasil: vektor dari B ke A. */
const H = [0, 0, 0];
function rapat(A, B, datar) {
  const ay = datar ? 0 : A.uy, by = datar ? 0 : B.uy, rx = A.cx - B.cx, ry = datar ? 0 : A.cy - B.cy, rz = A.cz - B.cz, a = A.ux * A.ux + ay * ay + A.uz * A.uz, e = B.ux * B.ux + by * by + B.uz * B.uz, b = A.ux * B.ux + ay * by + A.uz * B.uz, c = A.ux * rx + ay * ry + A.uz * rz, f = B.ux * rx + by * ry + B.uz * rz, D = a * e - b * b;
  let s = D > 1e-5 ? had((b * f - c * e) / D, -A.h, A.h) : 0, t = e > 1e-6 ? had((b * s + f) / e, -B.h, B.h) : 0; s = a > 1e-6 ? had((b * t - c) / a, -A.h, A.h) : 0; t = e > 1e-6 ? had((b * s + f) / e, -B.h, B.h) : 0;
  H[0] = rx + A.ux * s - B.ux * t; H[1] = ry + ay * s - by * t; H[2] = rz + A.uz * s - B.uz * t; return Math.hypot(H[0], H[1], H[2]);
}
export function dunia() {
  const senarai = [], ikutan = [], tempah = [], pas = []; let jam = 0;
  const J = {
    tanah: null, pagar: null, orang: null, luas: null, senarai,
    /** darat: kekal di atas tanah; jisim: gandaan (besar = tidak berganjak); tetap: arah badan tidak diubah; r: gandaan jejari */
    daftar(k, o = {}) {
      const [a, b] = kotak(k.model), L = [0, 1, 2].map((i) => b[i] - a[i]), px = o.paksi ?? (o.darat ? (L[2] >= L[0] ? 2 : 0) : L.indexOf(Math.max(...L))), lain = [0, 1, 2].filter((i) => i !== px && !(o.darat && i === 1)), r = Math.max(...lain.map((i) => L[i])) / 2 * (o.r || 1);
      const n = k.instanceMatrix.count; k.jasad = { px, r, h: Math.max(0, L[px] / 2 - r), c: [0, 1, 2].map((i) => (a[i] + b[i]) / 2), o, baru: new Uint8Array(n), B: Array.from({ length: n }, (_, i) => ({ k, i, ox: 0, oy: 0, oz: 0, px: 0, py: 0, pz: 0, vx: 0, vy: 0, vz: 0, v: 0, d: 0, lekat: 0, balik: 0, hidup: 0, lebar: 0, sisi: 0, lari: null, tunggu: 0 })) }; senarai.push(k); return k;
    },
    /** Objek tambahan (contohnya kipas ekor) yang mesti bergerak bersama haiwannya. */
    ikut(j, k, i) { ikutan.push([j, k, i]); },
    /** Pilih tempat kosong: tiada haiwan dan tiada tempahan dalam lingkungan R. Null jika semua berisi. */
    lapang(pilihan, R, lama = 45) {
      const q = pilihan.map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); for (let i = tempah.length - 1; i >= 0; i--) if (tempah[i][3] < jam) tempah.splice(i, 1);
      for (const p of q) { if (tempah.some((t) => Math.hypot(t[0] - p[0], t[1] - p[1]) < R + t[2])) continue; if (senarai.some((k) => k.jasad.o.darat && k.jasad.B.some((b) => b.hidup && b.v < 0.1 && Math.hypot(b.cx - p[0], b.cz - p[1]) < R))) continue; tempah.push([p[0], p[1], R * 0.5, jam + lama]); return p; }
      return null;
    },
    /** Haiwan kecil yang terhalang haiwan besar beralih ke arah yang paling lapang (bukan ditolak ke dinding atau dibawa bersama). */
    beriLaluan(dt) {
      const darat = pas.filter((b) => b.darat && !(b.k && (b.k.jasad.o.rata || b.lebar)));
      const ruang = (S, x, z) => { let m = J.luas ? J.luas(x, z, S.r) : 9; for (const B of darat) if (B !== S) m = Math.min(m, Math.hypot(x - B.cx, z - B.cz) - B.R - S.r); return Math.min(m, 4); };
      for (const S of darat) {
        if (S.orang) continue; S.tunggu = Math.max(0, S.tunggu - dt); let O = null, dekat = 1e9;
        for (const B of darat) { if (B === S || B.orang || B.k === S.k || B.R < S.R * 1.3) continue; const x = S.cx - B.cx, z = S.cz - B.cz; if (Math.abs(x) > 9 || Math.abs(z) > 9) continue; const d = rapat(S, B, true) - S.r - B.r; if (d >= dekat || d > (S.lari ? 1.5 : 1.0)) continue; if (!S.lari && d > 0.3 && (B.vx - S.vx) * x + (B.vz - S.vz) * z <= 0.05) continue; O = B; dekat = d; }
        if (!O) { if (S.lari && (S.lari.baki -= dt) <= 0) S.lari = null; continue; }
        let L = S.lari; if (!L || (L.semak -= dt) <= 0) {
          const jx = S.cx - O.cx, jz = S.cz - O.cz, jl = Math.hypot(jx, jz) || 1, ov = Math.hypot(O.vx, O.vz); let skor = -1e9, a0 = 0;
          for (let n = 0; n < 16; n++) { const a = n * Math.PI / 8, x = Math.sin(a), z = Math.cos(a);
            let v = Math.min(ruang(S, S.cx + x * 1.2, S.cz + z * 1.2), 1.5) * 1.5 + ruang(S, S.cx + x * 3, S.cz + z * 3) * 0.6 + (x * jx + z * jz) / jl * 1.6; if (ov > 0.1) v -= (x * O.vx + z * O.vz) / ov * 1.3; if (L) v += (x * L.x + z * L.z) * 0.8;
            if (v > skor) { skor = v; a0 = a; } }
          L = S.lari = { x: Math.sin(a0), z: Math.cos(a0), semak: 0.5, baki: 0.4 };
        }
        L.baki = 0.4; S.tunggu = 0.3; const laju = Math.max(1.3, Math.hypot(O.vx, O.vz) * 1.25 + 0.4) * dt; if (Math.hypot(S.ox + L.x * laju, S.oz + L.z * laju) < 9) { S.ox += L.x * laju; S.oz += L.z * laju; S.cx += L.x * laju; S.cz += L.z * laju; }
        if (J.pagar) { J.pagar(S); S.cx = S.px + S.ox + S.gx; S.cz = S.pz + S.oz + S.gz; }
        S.w = 1 / ((S.k.jasad.o.jisim || 1) * (0.02 + S.r * S.r * (S.r + S.h))); S.sentuh = Math.max(S.sentuh, 1);
      }
    },
    kemas(dt) {
      jam += dt; pas.length = 0; if (!dt) dt = 1e-4;
      for (const k of senarai) { const q = k.jasad, m = k.instanceMatrix.array; if (!k.visible) { for (const b of q.B) b.hidup = b.lama = 0; continue; }
        for (const b of q.B) {
          const e = b.i * 16; if (!q.baru[b.i]) { b.hidup = b.lama = 0; continue; } q.baru[b.i] = 0; const s = Math.hypot(m[e + 8], m[e + 9], m[e + 10]); if (s < 0.02) { b.hidup = b.lama = 0; continue; }
          const x = m[e + 12], y = m[e + 13], z = m[e + 14]; if (!b.hidup || Math.hypot(x - b.px, z - b.pz) > 1.5 + dt * 12) { b.ox = b.oy = b.oz = b.vx = b.vy = b.vz = b.d = b.lama = b.tunggu = 0; b.lari = null; } else { b.vx = (x - b.px) / dt; b.vy = (y - b.py) / dt; b.vz = (z - b.pz) / dt; } b.v = Math.hypot(b.vx, q.o.darat ? 0 : b.vy, b.vz); b.hidup = 1; b.px = x; b.py = y; b.pz = z; b.s = s;
          const w = q.px * 4 + e; b.ux = m[w] / s; b.uy = m[w + 1] / s; b.uz = m[w + 2] / s; b.fx = m[e + 8] / s; b.fz = m[e + 10] / s; b.r = b.lebar || q.r * s; b.h = q.h * s; b.darat = !!q.o.darat; const c = q.c; for (const [i, g] of [[0, 'gx'], [1, 'gy'], [2, 'gz']]) b[g] = m[e + i] * c[0] + m[e + 4 + i] * c[1] + m[e + 8 + i] * c[2];
          b.w = (b.v < 0.06 ? 0.002 : 1) / ((q.o.jisim || 1) * (0.02 + b.r * b.r * (b.r + b.h))); b.sentuh = 0; b.lx = b.ox; b.ly = b.oy; b.lz = b.oz; b.R = b.r + b.h; pas.push(b);
        }
      }
      if (J.orang) for (const [, x, z] of J.orang()) pas.push({ orang: 1, darat: true, px: x, py: 0, pz: z, ox: 0, oy: 0, oz: 0, gx: 0, gy: 0.8, gz: 0, ux: 0, uy: 0, uz: 1, fx: 0, fz: 1, r: 0.3, h: 0, R: 0.3, v: 0, vx: 0, vy: 0, vz: 0, w: 0 });
      const pusat = (b) => { b.cx = b.px + b.ox + b.gx; b.cy = b.py + b.oy + b.gy; b.cz = b.pz + b.oz + b.gz; }; for (const b of pas) pusat(b);
      J.beriLaluan(dt);
      const P = J.P = []; for (let i = 0; i < pas.length; i++) { const A = pas[i]; for (let j = i + 1; j < pas.length; j++) { const B = pas[j], R = A.R + B.R + (A.k === B.k && !A.darat ? 0.12 : 0.3 + Math.min(4.8, Math.max(A.v, B.v) * 1.1 + (A.r + B.r) * 0.9)) + (A.r + B.r) * 0.3, x = A.cx - B.cx; if (x > R || x < -R) continue; const z = A.cz - B.cz; if (z > R || z < -R) continue; const y = A.cy - B.cy; if (!(A.darat && B.darat) && (y > R || y < -R)) continue; if (A.w + B.w > 0) P.push(A, B); } }
      const tolak = (b, x, y, z) => { b.ox += x; if (!b.darat) b.oy += y; b.oz += z; };
      for (let it = 0; it < 5; it++) {
        for (let p = 0; p < P.length; p += 2) {
          const A = P[p], B = P[p + 1], dd = A.darat && B.darat; let d = rapat(A, B, dd), nx = H[0], ny = H[1], nz = H[2]; const R = A.r + B.r, mg = 0.04 + R * 0.22; if (d > R + mg + 4.8) continue;
          if (d < 1e-3) { nx = A.fz || 1; ny = 0; nz = -A.fx; d = 1e-3; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; } else { nx /= d; ny /= d; nz /= d; }
          if ((A.darat || B.darat) && !dd) { const l = Math.hypot(nx, nz); if (l > 0.2) { const g = A.darat === B.darat ? 1 : 1; nx *= g; } }
          const W = A.w + B.w, a = A.w / W, b = B.w / W;
          if (it === 0) for (const [S, O, g, q] of [[A, B, -1, a], [B, A, 1, b]]) {     // mengelak ke sisi sebelum bersentuhan
            if (S.v < 0.12 || (!S.darat && (S.k === O.k || O.r < S.r * 1.4))) continue; const ix = S.vx / S.v, iz = S.vz / S.v, dpn = (nx * ix + nz * iz) * g, tutup = S.v - (O.vx * ix + O.vz * iz), jauh = R + mg + Math.min(4.8, S.v * 1.1 + R * 0.9); if (dpn < 0.3 || tutup < S.v * 0.12 || d > jauh) { continue; }
            const tx = iz, tz = -ix, sb = -(nx * tx + nz * tz) * g; if (!S.sisi) S.sisi = sb < -0.12 ? -1 : 1; if (-(S.ox * ix + S.oz * iz) > 1.6 + S.lekat && !S.balik) { S.sisi = -S.sisi; S.balik = 1; } S.lekat = S.lekat || 0; const l = S.sisi * Math.max(0.4, Math.min(1.3 + S.v * 0.35, S.v)) * dt * 1.25 * q * Math.min(1, (jauh - d) / (jauh - R) * 1.6); tolak(S, tx * l, 0, tz * l); S.sentuh ||= 1;
          }
          if (d < R + mg) { const keras = Math.max(0, R - d) * 1.02, u = keras + (it ? 0 : (R + mg - Math.max(d, R)) * Math.min(1, dt * 1.5)); if (u > 0) { if (A.w) { tolak(A, nx * u * a, ny * u * a, nz * u * a); A.sentuh = keras > 0 ? 2 : A.sentuh || 1; pusat(A); } if (B.w) { tolak(B, -nx * u * b, -ny * u * b, -nz * u * b); B.sentuh = keras > 0 ? 2 : B.sentuh || 1; pusat(B); } } }
        }
        if (J.pagar) for (const b of pas) if (b.sentuh) { J.pagar(b); pusat(b); }
      }
      for (const b of pas) {
        if (b.orang) continue; if (!b.sentuh) b.sisi = b.balik = 0; if (b.sentuh < (b.darat ? 1 : 2)) { const o = Math.hypot(b.ox, b.oy, b.oz); if (o > 0 && b.v > 0.02) { const f = Math.max(0, 1 - Math.min(0.8 * dt, Math.max(0.06, b.v * 0.6) * dt / o) ); b.ox *= f; b.oy *= f; b.oz *= f; if (o < 0.004) b.ox = b.oy = b.oz = 0; } }
        if (b.lama) { const x = b.ox - b.lx, y = b.oy - b.ly, z = b.oz - b.lz, l = Math.hypot(x, y, z), m = (4 + b.v * 2) * dt; if (l > m) { const f = m / l; b.ox = b.lx + x * f; b.oy = b.ly + y * f; b.oz = b.lz + z * f; } } b.lama = 1;
        const q = b.k.jasad; let mahu = 0; if (b.lari && b.tunggu > 0 && !q.o.tetap) { const a = Math.atan2(b.lari.x, b.lari.z) - Math.atan2(b.fx, b.fz); mahu = Math.atan2(Math.sin(a), Math.cos(a)); } else if (b.v > 0.15 && !q.o.tetap) { const x = b.vx + (b.ox - b.lx) / dt, z = b.vz + (b.oz - b.lz) / dt; if (Math.hypot(x, z) > 0.12) { let a = Math.atan2(x, z) - Math.atan2(b.vx, b.vz); a = Math.atan2(Math.sin(a), Math.cos(a)); mahu = Math.abs(a) > 2 ? 0 : had(a, -0.8, 0.8); } } b.d += (mahu - b.d) * Math.min(1, dt * 3);
        if (!b.ox && !b.oz && !b.oy && Math.abs(b.d) < 1e-3) continue;
        const m = b.k.instanceMatrix.array, e = b.i * 16; if (Math.abs(b.d) > 1e-3) { const c = Math.cos(b.d), n = Math.sin(b.d); for (let g = 0; g < 12; g += 4) { const x = m[e + g], z = m[e + g + 2]; m[e + g] = x * c + z * n; m[e + g + 2] = z * c - x * n; } }
        const T = b.darat && J.tanah && !q.o.rata; m[e + 12] = b.px + b.ox; m[e + 14] = b.pz + b.oz; m[e + 13] = b.py + (T ? J.tanah(b.px + b.ox, b.pz + b.oz) - J.tanah(b.px, b.pz) : b.oy); b.k.instanceMatrix.needsUpdate = true;
      }
      for (const [j, k, i] of ikutan) { const b = k.jasad.B[i]; if (b.hidup) { j.position.x += b.ox; j.position.z += b.oz; if (J.tanah) j.position.y += J.tanah(b.px + b.ox, b.pz + b.oz) - J.tanah(b.px, b.pz); } }
    },
    /** Semakan: pasangan yang badannya bertindih melebihi had (meter), dengan dan tanpa pengelakan. */
    semak(had_ = 0.03) { for (const b of pas) if (!b.orang) { b.cx = b.px + b.ox + b.gx; b.cy = b.py + b.oy + b.gy; b.cz = b.pz + b.oz + b.gz; } const h = [], n = pas.length; let asal = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const A = pas[i], B = pas[j], dd = A.darat && B.darat; if (A.orang && B.orang) continue; if (Math.hypot(A.px, A.pz) > 24) continue; const u = A.r + B.r - rapat(A, B, dd); if (u > had_) h.push([A.k?.nama || 'orang', B.k?.nama || 'orang', +u.toFixed(2)]); const C = { ...A, cx: A.cx - A.ox, cy: A.cy - A.oy, cz: A.cz - A.oz }, D = { ...B, cx: B.cx - B.ox, cy: B.cy - B.oy, cz: B.cz - B.oz }; if (A.r + B.r - rapat(C, D, dd) > had_) asal++; } return { bertindih: h, asal, n }; },
  };
  return J;
}
