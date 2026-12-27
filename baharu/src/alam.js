// Alam di luar lobi: haiwan beranimasi, pokok, dan pelawat rawak. Ringan untuk telefon: satu lukisan bagi setiap jenis, animasi dikira oleh kad grafik.
// Model: 0 A.D. (Wildfire Games, CC BY-SA 3.0) dan akuarium WebGL Google (BSD 3 fasal). Lihat baharu/aset/LESEN-ALAM.md.
import * as T from 'three';
import { aset, tekstur, bahan } from './alat.js';
import { dunia } from './jasad.js';

const simpan = new Map(), O = new T.Object3D(), NOL = new T.Matrix4().makeScale(0, 0, 0), PI2 = Math.PI * 2;
export const rnd = (a, b) => a + Math.random() * (b - a), pilih = (a) => a[(Math.random() * a.length) | 0];
export const masa = { value: 0 };      // masa alam (saat), dikongsi oleh semua pelorek

// ---------- Pek model ----------
/** Pek binari: Map nama -> model {geo, vat, F, klip}. Setiap bingkai animasi disimpan sebagai kedudukan bucu dalam satu tekstur. */
export function pek(nama) {
  if (!simpan.has(nama)) simpan.set(nama, fetch(aset(`alam-${nama}.bin`)).then((r) => { if (!r.ok) throw new Error(`Pek alam ${nama}: ${r.status}`); return r.arrayBuffer(); }).then(async (b) => {
    const h = new DataView(b).getUint32(0, true), D = 4 + h, senarai = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, h))), M = new Map();
    await Promise.all([...new Set(senarai.map((k) => k.tex))].map((t) => tekstur(`a-${t}.webp`))); const peta = {}; for (const k of senarai) peta[k.tex] = await tekstur(`a-${k.tex}.webp`);
    for (const k of senarai) {
      const P = new Int16Array(b, D + k.p, k.k * 3 * k.b), N = new Int8Array(b, D + k.m, k.k * 3 * k.b), g = new T.BufferGeometry(), a = new Float32Array(k.k * 3), q = k.s / 32767;
      for (let i = 0; i < a.length; i++) a[i] = P[i] * q;
      g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('normal', new T.BufferAttribute(N.slice(0, k.k * 3), 3, true)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(b.slice(D + k.u, D + k.u + k.k * 8)), 2)); g.setIndex(new T.BufferAttribute(new Uint16Array(b.slice(D + k.i, D + k.i + k.t * 2)), 1));
      let vat = null;
      if (k.b > 1) {
        const L = 1024, n = k.k * k.b, H = Math.ceil(n / L), d = new Float32Array(L * H * 4);
        for (let i = 0; i < n; i++) {        // rgb: kedudukan, a: normal (oktahedron, dua nilai 8 bit)
          const x = N[i * 3], y = N[i * 3 + 1], z = N[i * 3 + 2], s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; let u = x / s, v = y / s; if (z < 0) { const t = u; u = (1 - Math.abs(v)) * (u < 0 ? -1 : 1); v = (1 - Math.abs(t)) * (v < 0 ? -1 : 1); }
          d[i * 4] = P[i * 3] * q; d[i * 4 + 1] = P[i * 3 + 1] * q; d[i * 4 + 2] = P[i * 3 + 2] * q; d[i * 4 + 3] = Math.round((u * 0.5 + 0.5) * 255) * 256 + Math.round((v * 0.5 + 0.5) * 255);
        }
        vat = new T.DataTexture(d, L, H, T.RGBAFormat, T.FloatType); vat.needsUpdate = true;
      }
      M.set(k.n, { nama: k.n, geo: g, vat, n: k.k, F: k.F, klip: k.klip, tex: peta[k.tex] });
    }
    return M;
  }));
  return simpan.get(nama);
}

/** Sambung satu lagi tampalan pelorek tanpa membuang yang sedia ada (contohnya kaustik). */
export function tampal(m, kunci, f) { const a = m.onBeforeCompile, k = m.customProgramCacheKey.bind(m); m.onBeforeCompile = (x, r) => { a?.call(m, x, r); f(x); }; const asal = k(); m.customProgramCacheKey = () => `${asal}|${kunci}`; return m; }
const kepala = (x, s) => { x.vertexShader = x.vertexShader.replace('#include <common>', `#include <common>\n${s}`); }, badan = (x, s) => { x.vertexShader = x.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${s}`); };

/** Sendi belalai gajah dalam koordinat model [y, z, sudut penuh], dari pangkal ke hujung. */
const SENDI = [[1.52, 1.92, 2.15], [1.12, 2.0, 0.65], [0.8, 1.97, 0.3]], HUJUNG = [0.6, 1.55];
const licin01 = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
/** Kedudukan hujung belalai [y, z] dalam koordinat model apabila diangkat v (0..1). */
export function hujungBelalai(v) {
  let [y, z] = HUJUNG; for (let i = SENDI.length - 1; i >= 0; i--) { const [py, pz, s] = SENDI[i], c = Math.cos(s * v), q = Math.sin(s * v), a = y - py, b = z - pz; y = py + a * c + b * q; z = pz - a * q + b * c; }
  return [y, z];
}
/** Berat setiap bucu terhadap tiga sendi (nol jika bukan belalai; gading dan mulut tidak disentuh). Diambil daripada bingkai diam pertama. */
function beratBelalai(model) {
  const n = model.n, d = model.vat.image.data, f = model.F, w = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const o = (f * n + i) * 4, x = d[o], y = d[o + 1], z = d[o + 2]; if (Math.abs(x) < 0.175 && y < 1.62 && z > (y > 1 ? 1.83 : 1.4)) SENDI.forEach(([py], k) => { w[i * 3 + k] = licin01((py + 0.16 - y) / 0.32); }); }
  return w;
}

/** Bucu ekor panjang merak: dua jalur di tepi atlas corak (u < 0.125 atau u > 0.875). */
export function bucuEkor(model) { const uv = model.geo.attributes.uv; return Float32Array.from({ length: uv.count }, (_, i) => (uv.getX(i) < 0.125 || uv.getX(i) > 0.875 ? 1 : 0)); }

/** Sekawan haiwan satu jenis (satu lukisan). glsl: gerakan tambahan bagi `transformed`, dengan `fasa` (radian). */
export function kawanan(model, n, { mat = null, glsl = '', warna = '#ffffff', kasar = 0.85, dua = false, tapis = 0, rebah = 0, pudar = false, belalai = false, ekor = false } = {}) {
  const g = new T.BufferGeometry(); for (const k in model.geo.attributes) g.setAttribute(k, model.geo.attributes[k]); g.setIndex(model.geo.index);
  const aB = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); aB.setUsage(T.DynamicDrawUsage); g.setAttribute('aB', aB);
  // rebah: tinggi perut; aR 0..1 melipat kaki sehingga haiwan berbaring
  const aR = rebah ? new T.InstancedBufferAttribute(new Float32Array(n), 1) : null; if (aR) g.setAttribute('aR', aR);
  // pudar: aP 0..1, haiwan muncul dan hilang beransur-ansur (bintik halus, tanpa lutsinar)
  const aP = pudar ? new T.InstancedBufferAttribute(new Float32Array(n).fill(1), 1) : null; if (aP) g.setAttribute('aP', aP);
  // belalai: aA 0..1 mengangkat belalai
  const aA = belalai ? new T.InstancedBufferAttribute(new Float32Array(n), 1) : null; if (aA) { g.setAttribute('aA', aA); g.setAttribute('aT', new T.BufferAttribute(beratBelalai(model), 3)); }
  // ekor: aE 0..1 melipat ekor panjang merak ke pangkalnya (digantikan oleh kipas)
  const aE = ekor ? new T.InstancedBufferAttribute(new Float32Array(n), 1) : null; if (aE) { g.setAttribute('aE', aE); g.setAttribute('aEk', new T.BufferAttribute(bucuEkor(model), 1)); }
  const lentur = (v, titik) => SENDI.map(([py, pz, s], k) => [py, pz, s, 'xyz'[k]]).reverse().map(([py, pz, s, p]) => `{float sa=${s.toFixed(3)}*aA*aT.${p},ca=cos(sa),qa=sin(sa);vec2 r=${v}.yz-${titik ? `vec2(${py.toFixed(3)},${pz.toFixed(3)})` : 'vec2(0.)'};${v}.yz=vec2(r.x*ca+r.y*qa,r.y*ca-r.x*qa)${titik ? `+vec2(${py.toFixed(3)},${pz.toFixed(3)})` : ''};}`).join('');
  const m = mat || bahan({ map: model.tex, color: warna, roughness: kasar, side: dua ? T.DoubleSide : T.FrontSide, alphaTest: tapis });
  tampal(m, `kawan${model.vat ? model.n : 0}${glsl}${rebah}${pudar}${belalai}${ekor}`, (x) => {
    kepala(x, 'attribute vec3 aB;' + (rebah ? 'attribute float aR;' : '') + (pudar ? 'attribute float aP;varying float vP;' : '') + (belalai ? 'attribute float aA;attribute vec3 aT;' : '') + (ekor ? 'attribute float aE,aEk;' : '') + (model.vat ? 'uniform highp sampler2D vat;vec4 ambilB(float f){int i=int(f+.5)*' + model.n + '+gl_VertexID;return texelFetch(vat,ivec2(i%1024,i/1024),0);}vec3 bukaN(float p){float a=floor(p/256.);vec2 e=vec2(a,p-a*256.)/255.*2.-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.);return normalize(n);}' : ''));
    if (model.vat) { x.uniforms.vat = { value: model.vat }; x.vertexShader = x.vertexShader.replace('#include <beginnormal_vertex>', 'vec4 bA=ambilB(aB.x),bB=ambilB(aB.y);vec3 objectNormal=normalize(mix(bukaN(bA.w),bukaN(bB.w),aB.z)+1e-5);' + (belalai ? lentur('objectNormal', false) : '')); }
    if (pudar) x.fragmentShader = x.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vP;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(vP<fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;');
    badan(x, (model.vat ? 'transformed=mix(bA.xyz,bB.xyz,aB.z);' : '') + (pudar ? 'vP=aP;' : '') + (belalai ? lentur('transformed', true) : '') + (ekor ? 'transformed=mix(transformed,vec3(0.,.62,-.18),aE*aEk);' : '') + (rebah ? `if(aR>0.){float hr=${rebah.toFixed(3)},yr=transformed.y;if(yr<hr){float qr=max(0.,yr)/hr;transformed.y=mix(yr,yr*.17,aR);transformed.z*=mix(1.,.62,aR*(1.-qr));transformed.x*=1.+aR*(1.-qr)*.9;}else transformed.y=yr-hr*.83*aR;}` : '') + (glsl ? `{float fasa=${model.vat ? 'aB.x' : 'aB.x'};${glsl}}` : ''));
  });
  const j = new T.InstancedMesh(g, m, n); j.frustumCulled = false; j.castShadow = j.receiveShadow = false; for (let i = 0; i < n; i++) j.setMatrixAt(i, NOL); j.instanceMatrix.setUsage(T.DynamicDrawUsage);
  if (warna.isColor || glsl === null) j.setColorAt(0, new T.Color());
  const F = model.F; let ada = 0, tampak = new Uint8Array(n);
  Object.assign(j, {
    model, pudar(i, v) { if (aP && aP.getX(i) !== v) { aP.setX(i, v); aP.needsUpdate = true; } },
    ekor(i, v) { if (aE && aE.getX(i) !== v) { aE.setX(i, v); aE.needsUpdate = true; } },
    angkat(i, v) { if (aA && aA.getX(i) !== v) { aA.setX(i, v); aA.needsUpdate = true; } },
    rebahkan(i, v) { if (aR && aR.getX(i) !== v) { aR.setX(i, v); aR.needsUpdate = true; } },
    /** fasa: kitaran animasi (1 = satu kitaran penuh), klip: nombor klip, campur: 0..1 ke klip kedua */
    taruh(i, x, y, z, ry = 0, s = 1, fasa = 0, klip = 0, rx = 0, rz = 0, klip2 = -1, w = 0) {
      O.position.set(x, y, z); O.rotation.set(rx, ry, rz, 'YXZ'); if (s.length) O.scale.set(...s); else O.scale.setScalar(s); O.updateMatrix(); j.setMatrixAt(i, O.matrix);
      if (model.vat) { const f = (fasa - Math.floor(fasa)) * F, a = Math.floor(f) % F; if (klip2 >= 0 && w > 0) aB.setXYZ(i, klip * F + Math.round(f) % F, klip2 * F + Math.round(f) % F, w); else aB.setXYZ(i, klip * F + a, klip * F + (a + 1) % F, f - Math.floor(f)); } else aB.setXYZ(i, fasa * PI2, 0, 0);
      if (!tampak[i]) { tampak[i] = 1; ada++; } if (j.jasad) j.jasad.baru[i] = 1; j.visible = true; j.instanceMatrix.needsUpdate = aB.needsUpdate = true;
    },
    sorok(i) { j.setMatrixAt(i, NOL); if (tampak[i]) { tampak[i] = 0; ada--; } j.visible = ada > 0; j.instanceMatrix.needsUpdate = true; },
  });
  j.visible = false; return j;
}
/** Model daripada geometri sendiri supaya boleh digunakan dalam kawanan(). */
export const modelSendiri = (geo, tex = null) => ({ geo, vat: null, n: geo.attributes.position.count, F: 1, klip: [], tex });

/** Tumbuhan statik (satu lukisan bagi setiap jenis). letak: [{p, ry, s, w}], paling dekat dahulu supaya tahap rendah membuang yang jauh. */
export function semai(model, letak, { goyang = 0, tapis = 0.4, kasar = 0.9, warna = '#ffffff', mat = null, tinggi = 8 } = {}) {
  const m = mat || bahan({ map: model.tex, color: warna, roughness: kasar, side: T.DoubleSide, alphaTest: tapis });
  if (goyang) tampal(m, `goyang${goyang}${tinggi}`, (x) => { x.uniforms.masaAlam = masa; x.uniforms.anginAlam = angin; kepala(x, 'uniform float masaAlam,anginAlam;'); badan(x, `{float gq=instanceMatrix[3].x*.7+instanceMatrix[3].z*.9,gh=clamp(transformed.y/${tinggi.toFixed(1)},0.,1.),gk=${goyang.toFixed(3)}*gh*gh*anginAlam;transformed.x+=gk*(sin(masaAlam*1.1+gq)+.35*sin(masaAlam*2.7+gq*2.+transformed.y))+gk*(anginAlam-1.)*.6;transformed.z+=gk*.7*cos(masaAlam*.9+gq*1.3);}`); });
  const j = new T.InstancedMesh(model.geo, m, letak.length); j.castShadow = j.receiveShadow = false;
  letak.forEach((l, i) => { O.position.set(...l.p); O.rotation.set(l.rx || 0, l.ry || 0, l.rz || 0, 'YXZ'); if (l.s?.length) O.scale.set(...l.s); else O.scale.setScalar(l.s || 1); O.updateMatrix(); j.setMatrixAt(i, O.matrix); if (l.w) j.setColorAt(i, l.w.isColor ? l.w : new T.Color(l.w)); });
  j.computeBoundingSphere(); j.userData.penuh = letak.length; return j;
}
export const angin = { value: 1 };

// ---------- Pelawat rawak ----------
/** Pengurus alam: pelawat datang dan pergi secara rawak. kemas dipanggil setiap bingkai melalui userData.gerak. */
export function buatAlam(s) {
  const j = new T.Object3D(), pelawat = [], terus = [], semaian = []; let akhir = null, tahapKini = 3; const jasad = dunia(); j.name = 'alam'; s.add(j);
  const A = {
    jasad,
    /** Daftar jasad: { nama: pilihan } bagi kawanan dalam K. */
    badan(K, senarai) { for (const n in senarai) if (K[n]) { jasad.daftar(K[n], senarai[n]); K[n].nama = n; } },
    /** nama, tunggu [min, maks] saat, mula() -> {lama, kemas(u, k, dt), tamat()}; tahap: paling rendah yang masih memaparkannya */
    pelawat(nama, tunggu, mula, { awal = null, tahap = 0 } = {}) { pelawat.push({ nama, tunggu, mula, baki: awal ?? rnd(0, tunggu[1]), acara: null, k: 0, tahap }); },
    terus(f) { terus.push(f); }, tambah(...m) { m.forEach((x) => { s.add(x); if (x.userData.penuh) semaian.push(x); }); return m[0]; },
    kemas(dt) {
      masa.value += dt; for (const f of terus) f(masa.value, dt);
      for (const p of pelawat) {
        if (!p.acara) { if (tahapKini < p.tahap) continue; p.baki -= dt; if (p.baki > 0) continue; p.acara = p.mula(); p.k = 0; if (!p.acara) { p.baki = rnd(3, 8); continue; } }
        p.k += dt; const u = p.k / p.acara.lama; if (u >= 1) { p.acara.tamat?.(); p.acara = null; p.baki = rnd(...p.tunggu); } else p.acara.kemas(u, p.k, dt);
      }
      jasad.kemas(dt);
    },
    /** Kurangkan tumbuhan jauh pada peranti perlahan. */
    tahap(t) { tahapKini = t; const k = [0.4, 0.62, 0.85, 1][t]; for (const m of semaian) m.count = Math.max(1, Math.round(m.userData.penuh * k)); },
    paksa(nama) { for (const p of pelawat) if (p.nama === nama) { p.acara?.tamat?.(); p.acara = null; p.baki = 0; } }, senarai: () => pelawat.map((p) => [p.nama, !!p.acara, +p.k.toFixed(1)]),
    /** Jalankan sebentar sebelum paparan pertama supaya dunia sudah hidup semasa pengguna masuk. */
    panas(saat = 20) { for (let i = 0; i < saat * 4; i++) A.kemas(0.25); },
  };
  j.userData.gerak = (t, dt = 0) => { if (akhir === t) return; akhir = t; A.kemas(Math.min(dt, 0.1)); };
  return A;
}

/** Laluan licin melalui titik [x, z] dengan panjang sebenar. */
export function laluan(titik, y = () => 0, bahagi = 80) {
  const c = new T.CatmullRomCurve3(titik.map((p) => new T.Vector3(p[0], p.length > 2 ? p[1] : 0, p.length > 2 ? p[2] : p[1])), false, 'centripetal'), v = new T.Vector3(), d = new T.Vector3(); c.arcLengthDivisions = bahagi;
  const L = c.getLength(); return { L, di(m, o) { const u = Math.min(1, Math.max(0, m / L)); c.getPointAt(u, v); c.getTangentAt(u, d); o.x = v.x; o.z = v.z; o.y = titik[0].length > 2 ? v.y : y(v.x, v.z); o.ry = Math.atan2(d.x, d.z); o.rx = -Math.asin(Math.max(-1, Math.min(1, d.y))); return o; } };
}
/** Haiwan darat melintas: berjalan, berhenti seketika (klip diam), kemudian sambung. langkah: meter bagi satu kitaran kaki. */
export function berjalan(k, i, L, { laju = 1, skala = 1, langkah = 1.4, henti = [], jalan = 0, diam = 1, ofset = 0, sisi = 0, kitarDiam = 3, lompat = 0, semasaHenti = null }) {
  const o = {}, H = henti.map(([u, t, rb]) => ({ m: (L.ke ? L.ke(u) : u) * L.L, t, rb })), tamat = (L.L + ofset) / laju + H.reduce((a, h) => a + h.t, 0); let m = -ofset, tahan = 0, n = 0, w = 0, f = Math.random(), rb = 0;
  let lewat = 0;
  const acara = { lama: tamat, tamat: () => { k.sorok(i); k.pudar?.(i, 1); k.angkat?.(i, 0); }, kemas(u, t, dt) {
    const elak = k.jasad?.B[i].tunggu > 0;          // memberi laluan kepada haiwan besar: kemajuan laluan ditahan
    if (elak) { lewat += dt; acara.lama = tamat + Math.min(lewat, 40); }
    else if (n < H.length && m >= H[n].m) { tahan += dt; if (tahan > H[n].t) { tahan = 0; n++; } } else m += laju * dt;
    const baring = tahan > 0 && H[n]?.rb; w = Math.max(0, Math.min(1, w + (tahan && !baring && !elak ? dt : -dt) * 2.5)); f += baring || rb > 0.05 ? Math.cos(t * 0.8) * 0.0012 : w > 0.5 ? dt / kitarDiam : laju * dt / (langkah * skala);
    if (m < 0) { k.sorok(i); return; } L.di(m, o); k.pudar?.(i, Math.max(0, Math.min(1, m / 6, (L.L - m) / 6))); const c = Math.cos(o.ry), q = Math.sin(o.ry); if (H.length) { const h = H[n], mahu = tahan > 0.6 && h?.rb && tahan < h.t - 2.6 ? 1 : 0; rb = Math.max(0, Math.min(1, rb + (mahu ? dt : -dt) * 0.45)); k.rebahkan?.(i, rb * rb * (3 - 2 * rb)); if (tahan && semasaHenti) semasaHenti(n, tahan, h?.t || 1, o, dt); } const lp = lompat && w < 0.5 ? Math.abs(Math.sin(f * PI2 / 2)) * lompat * skala : 0; k.taruh(i, o.x + c * sisi, o.y + lp, o.z - q * sisi, o.ry, skala, f, w >= 1 ? diam : jalan, 0, 0, w > 0 && w < 1 ? diam : -1, w);
  } };
  return acara;
}
/** Terbang atau berenang mengikut laluan 3D dengan condong semasa membelok. */
export function meluncur(k, i, L, { laju = 2, skala = 1, kitar = 1, ofset = 0, geser = [0, 0, 0], alun = 0.15, klip = 0, luncur = null }) {
  const o = {}, p = {}, f0 = Math.random(); let r = 0;
  return { lama: (L.L + ofset) / laju, tamat: () => k.sorok(i), kemas(u, t) {
    const m = t * laju - ofset; if (m < 0) { k.sorok(i); return; } L.di(m, o); L.di(m + 1.5, p); let b = p.ry - o.ry; b = Math.atan2(Math.sin(b), Math.cos(b)); r += (Math.max(-0.6, Math.min(0.6, -b * 1.4)) - r) * 0.06; const c = Math.cos(o.ry), q = Math.sin(o.ry);
    const hujung = Math.min(1, m / 2, (L.L - m) / 2 + 0.001), ff = f0 + (luncur ? luncur(t) : t / kitar);
    k.taruh(i, o.x + c * geser[0] + q * geser[2], o.y + geser[1] + Math.sin(t * 0.9 + f0 * 9) * alun, o.z - q * geser[0] + c * geser[2], o.ry, skala * Math.max(0.01, hujung), ff, klip, o.rx * 0.8, r);
  } };
}
/** Gabung beberapa acara menjadi satu (sekumpulan haiwan). */
export const serentak = (a) => ({ get lama() { return Math.max(...a.map((x) => x.lama)); }, kemas(u, k, dt) { for (const x of a) { if (x.siap) continue; if (k >= x.lama) { x.tamat(); x.siap = 1; } else x.kemas(k / x.lama, k, dt); } }, tamat() { for (const x of a) if (!x.siap) x.tamat(); } });

/** Kubah langit berawan; gambar silinder 0 hingga 90 darjah, bahagian bawah sama dengan warna kabus. */
export function kubah(peta, terang = 1.05) {
  peta.wrapT = T.ClampToEdgeWrapping; peta.needsUpdate = true;
  const g = new T.PlaneGeometry(1, 1, 64, 18), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const a = (u.getX(i) - 0.5) * Math.PI * 2, k = u.getY(i) ** 1.3, e = k * Math.PI / 2 * 1.04 - 0.06; p.setXYZ(i, Math.sin(a) * Math.cos(e) * 600, Math.sin(e) * 600, Math.cos(a) * Math.cos(e) * 600); u.setY(i, Math.max(0.004, Math.min(0.996, e / (Math.PI / 2)))); }
  const j = new T.Mesh(g, new T.MeshBasicMaterial({ map: peta, side: T.DoubleSide, fog: false, depthWrite: false, color: new T.Color(terang, terang, terang) })); j.renderOrder = 9; j.frustumCulled = false; return j;
}
