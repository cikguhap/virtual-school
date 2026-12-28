// Hutan hujan di luar Atrium Cahaya Siang: flora prosedural (flora.js), anak sungai, langit, dan haiwan yang keluar masuk secara rawak.
import * as T from 'three';
import { tekstur, bahan, rawak } from './alat.js';
import { pek, kawanan, hujungBelalai, bucuEkor, semai, buatAlam, laluan, berjalan, meluncur, serentak, modelSendiri, rnd, pilih, tampal, kubah } from './alam.js';
import { kipasMerak, bangau, PATUK, ikan, kawanWarna, riakAir, lompatan } from './fauna.js';
import { pokokHutan, pokokAra, rumpunBuluh, pokokPalma, pokokPisang, roset, renek, rumput, bahanDaun, bahanKulit, pasangTeduh, teduh, modRingan } from './flora.js';

const PI = Math.PI;
/** Arah matahari (sama dengan cahaya atrium) dan warna kaki langit: kabus, bukit dan langit bertemu pada warna ini. */
export const SURYA = new T.Vector3(-11, 15, 5).normalize(), UFUK = new T.Color('#dfe9ea').multiplyScalar(1.05);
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


// ---------- Langit dan cahaya persekitaran ----------
/** Peta persekitaran dikira terus: langit, barisan pokok dan tanah. Tiada titik warna luar biasa pada kaca atau rambut. */
export function persekitaran() {
  const L = 128, H = 64, d = new Uint16Array(L * H * 4), h = T.DataUtils.toHalfFloat, c = new T.Color(), v = new T.Vector3(), atas = new T.Color('#4f8dcf').multiplyScalar(1.5), ufuk = new T.Color('#e3edee').multiplyScalar(2.1), pokok = new T.Color('#4a6632').multiplyScalar(0.9), bumi = new T.Color('#8a8262').multiplyScalar(0.8);
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const e = ((y + 0.5) / H - 0.5) * PI, a = ((x + 0.5) / L - 0.5) * PI * 2; v.set(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); const t = 0.34 + 0.09 * Math.sin(a * 5) + 0.05 * Math.sin(a * 13 + 1);
    c.copy(ufuk).lerp(atas, licin(0.1, 0.9, v.y)); c.lerp(pokok, (1 - licin(t - 0.1, t + 0.05, v.y)) * 0.9); c.lerp(bumi, 1 - licin(-0.12, 0.02, v.y)); const s = Math.max(0, v.dot(SURYA)); c.r += 9 * s ** 300 + 0.9 * s ** 12; c.g += 8.2 * s ** 300 + 0.75 * s ** 12; c.b += 6.5 * s ** 300 + 0.5 * s ** 12;
    d.set([h(c.r), h(c.g), h(c.b), h(1)], (y * L + x) * 4);
  }
  const t = new T.DataTexture(d, L, H, T.RGBAFormat, T.HalfFloatType); t.colorSpace = T.LinearSRGBColorSpace; t.minFilter = t.magFilter = T.LinearFilter; t.mapping = T.EquirectangularReflectionMapping; t.needsUpdate = true; return t;
}

// ---------- Pokok jauh ----------
/** Foto setiap jenis pokok dari empat arah dengan cahaya matahari sebenar, disimpan dalam satu atlas. Pokok jauh hanya memerlukan dua segi tiga. */
function fotoPokok(R, senarai, sel) {
  const lajur = 4, baris = senarai.length, rt = new T.WebGLRenderTarget(sel * lajur, sel * baris, { samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, colorSpace: T.SRGBColorSpace }); rt.texture.anisotropy = 4;
  const s = new T.Scene(), m = new T.DirectionalLight('#ffe9c8', 4.4); m.position.copy(SURYA).multiplyScalar(30); s.add(m, new T.HemisphereLight('#fff6e8', '#b9b88a', 1.7));
  const lama = R.getRenderTarget(), wk = new T.Color(), ak = R.getClearAlpha(); R.getClearColor(wk); const bayang = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setClearColor('#2c3a1c', 0); R.setRenderTarget(rt); R.clear(); const auto = R.autoClear; R.autoClear = false; rt.scissorTest = true;
  senarai.forEach(({ isi, S }, b) => { s.add(isi); const k = new T.OrthographicCamera(-S / 2, S / 2, S * 0.985, -S * 0.015, 0.1, 80); for (let i = 0; i < 4; i++) { const a = i * PI / 2; k.position.set(Math.sin(a) * 40, 0, Math.cos(a) * 40); k.lookAt(0, 0, 0); k.position.y = 0; rt.viewport.set(i * sel, b * sel, sel, sel); rt.scissor.set(i * sel, b * sel, sel, sel); R.setRenderTarget(rt); R.render(s, k); } s.remove(isi); });
  rt.scissorTest = false; R.setRenderTarget(lama); R.autoClear = auto; R.shadowMap.autoUpdate = bayang; R.setClearColor(wk, ak); return rt.texture;
}

/** Model merak membina bulu dua muka dengan segi tiga bertindan tepat: lukis satu muka sahaja bagi setiap arah supaya ekor tidak berkelip.
    Muka atas ekor memakai corak bermata (u kecil), muka bawah memakai corak gelap (u besar). */
function satuMuka(model) {
  if (model.satu) return; model.satu = true; const p = model.geo.attributes.position, uv = model.geo.attributes.uv, I = model.geo.index.array, simpan = new Map(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (let t = 0; t < I.length; t += 3) {
    const tiga = [I[t], I[t + 1], I[t + 2]]; a.fromBufferAttribute(p, tiga[0]); b.fromBufferAttribute(p, tiga[1]); c.fromBufferAttribute(p, tiga[2]);
    const kunci = tiga.map((i) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 500)).join()).sort().join('|'), atas = b.sub(a).cross(c.sub(a)).normalize(), arah = Math.sign(Math.abs(atas.y) > 0.05 ? atas.y : atas.x), u = tiga.reduce((s, i) => s + uv.getX(i), 0), nilai = arah > 0 ? -u : u, k = `${kunci}/${arah}`;
    if (!simpan.has(k) || nilai > simpan.get(k).nilai) simpan.set(k, { tiga, nilai });
  }
  model.geo.setIndex(new T.BufferAttribute(new Uint16Array([...simpan.values()].flatMap((x) => x.tiga)), 1));
}

/** Merak betina: model yang sama tanpa ekor panjang, berbulu perang dengan leher hijau dan perut krim. */
function modelBetina(jantan) {
  const tanpa = bucuEkor(jantan), I = jantan.geo.index.array, id = [], g = new T.BufferGeometry();
  for (let t = 0; t < I.length; t += 3) if (!tanpa[I[t]]) id.push(I[t], I[t + 1], I[t + 2]);
  for (const k in jantan.geo.attributes) g.setAttribute(k, jantan.geo.attributes[k]); g.setIndex(id);
  return { ...jantan, geo: g, tanpa };
}
function bulubetina(m) {
  tampal(m, 'betina', (x) => {
    x.vertexShader = x.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAsal;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAsal=position;');
    x.fragmentShader = x.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAsal;').replace('#include <map_fragment>', `#include <map_fragment>
      if(vAsal.y>.3){float lm=dot(diffuseColor.rgb,vec3(.3,.59,.11));vec3 w=vec3(.2,.125,.062)*(.5+lm*1.7);
        w=mix(w,vec3(.55,.48,.36)*(.6+lm),(1.-smoothstep(.5,.62,vAsal.y))*smoothstep(-.2,.05,vAsal.z));
        w=mix(w,vec3(.035,.17,.09)*(.6+lm*3.),smoothstep(.6,.7,vAsal.y)*smoothstep(.2,.32,vAsal.z)*(1.-smoothstep(.86,.93,vAsal.y)));
        w=mix(w,vec3(.6,.55,.45),smoothstep(.86,.93,vAsal.y)*smoothstep(.45,.75,lm));
        diffuseColor.rgb=w;}`);
  });
}

export async function hutan(s, R, ringan = false) {
  const A = buatAlam(s), [M, daunP, daunA, kulitP, kulitN, buluhP, batuP, batuN, lantaiP, rumputP, langitP, air] = await Promise.all([pek('hutan').catch(() => null), tekstur('h-daun.webp'), tekstur('h-daun-a.webp', { warna: false }), tekstur('h-kulit.webp'), tekstur('h-kulit-n.webp', { warna: false }), tekstur('h-buluh.webp'), tekstur('h-batu.webp'), tekstur('h-batu-n.webp', { warna: false }), tekstur('h-lantai.webp'), tekstur('a-rumput-tanah.webp'), tekstur('h-langit.webp'), tekstur('air-n.webp', { warna: false })]);
  const r = rawak(17), kurang = ringan ? 0.55 : 1; s.add(kubah(langitP)); modRingan(ringan);

  // ---------- Jenis pokok dan bahan ----------
  const D = (goyang, tinggi, o = {}) => bahanDaun({ peta: daunP, alfa: daunA, goyang, tinggi, ...o }), kulit = bahanKulit(kulitP, kulitN, { warna: '#d8cdb8', skala: 1.1 }), pucat = bahanKulit(kulitP, kulitN, { warna: '#fff4dc', skala: 0.8 }), gelang = bahanKulit(kulitP, kulitN, { warna: '#cfc5b0', skala: 0.5 }), bb = bahanKulit(buluhP);
  const dRimbun = D(0.13, 8), dHalus = D(0.18, 14, { naik: 7 }), dAra = D(0.12, 10), dBuluh = D(0.42, 9.5, { tembus: 1.2 }), dPalma = D(0.24, 6.5, { tembus: 0.9, warna: '#cfd8b8' }), dPisang = D(0.1, 2.4, { tembus: 1.5, naik: 2 }), dBawah = D(0.05, 1, { tembus: 1.1, naik: 2 });
  const F = {
    meranti1: [pokokHutan({ benih: 1, t: 15.5, r0: 0.42, y0: 9.6, lebar: 4.3, rumpun: 19, kad: 24, saiz: 1.35, sel: 'halus', banir: 1, payung: 1, condong: 0.7, warna: [1.02, 1, 0.9] }), dHalus, pucat, 4.6],
    meranti2: [pokokHutan({ benih: 2, t: 13.2, r0: 0.34, y0: 7.4, lebar: 3.7, rumpun: 18, kad: 24, saiz: 1.3, sel: 'halus', banir: 0.8, payung: 1, condong: 1, warna: [0.96, 1, 0.85] }), dHalus, kulit, 4],
    rimbun1: [pokokHutan({ benih: 3, t: 8.4, r0: 0.2, y0: 2.9, lebar: 3.0, rumpun: 19, kad: 24, saiz: 1.2, sel: 'rimbun', condong: 0.8, warna: [1.02, 1.05, 0.95] }), dRimbun, kulit, 3],
    rimbun2: [pokokHutan({ benih: 4, t: 7.2, r0: 0.17, y0: 2.2, lebar: 2.7, rumpun: 17, kad: 24, saiz: 1.15, sel: 'rimbun', condong: 1.2, warna: [1.12, 1.08, 0.85] }), dRimbun, pucat, 2.8],
    ara: [pokokAra({}), dAra, kulit, 5.4], buluh: [rumpunBuluh({}), dBuluh, bb, 3], palma1: [pokokPalma({ benih: 2 }), dPalma, gelang, 2.2], palma2: [pokokPalma({ benih: 6, t: 4.6, n: 15 }), dPalma, gelang, 2.2], pisang: [pokokPisang({}), dPisang, bb, 1.6],
  };
  const satu = (g, m) => { const j = new T.InstancedMesh(g, m, 1); j.setMatrixAt(0, new T.Matrix4()); j.frustumCulled = false; return j; }, kump = (k) => { const g = new T.Group(); g.add(satu(F[k][0].daun, F[k][1]), satu(F[k][0].batang, F[k][2])); return g; };
  // Semak samun untuk baris paling jauh: menutup garis tanah
  const semak = new T.Group(); [['palma2', -2.4, 0.4, 0.8], ['rimbun2', 0.4, -0.6, 0.62], ['pisang', 2.3, 0.7, 1.15], ['rimbun1', 2.6, -1, 0.5], ['rimbun2', -1.4, 0, 0.5], ['pisang', -0.6, 1.2, 0.95]].forEach(([k, x, z, q], i) => { const g = kump(k); g.position.set(x, -0.35, z); g.rotation.y = i; g.scale.setScalar(q); semak.add(g); });
  const jauhS = [['meranti1', 0], ['meranti2', 0], ['rimbun1', 0], ['ara', 0], ['palma1', 0], ['semak', 7.6]].map(([k, S]) => ({ isi: k === 'semak' ? semak : kump(k), S: S || Math.max(F[k][0].t, F[k][0].l) * 1.03, k })), atlas = R ? fotoPokok(R, jauhS, ringan ? 256 : 448) : null;

  // ---------- Letak pokok ----------
  const luarAt = (x, z) => Math.max(Math.abs(x) - 8.7, z - 9, -14.5 - z), letak = {}, ada = [], urut = ['rimbun1', 'meranti1', 'palma1', 'rimbun2', 'ara', 'buluh', 'meranti2', 'palma2', 'rimbun1', 'pisang', 'meranti1', 'rimbun2']; for (const k in F) letak[k] = [];
  const taruh = (k, x, z, sk = 1, ry = null) => { ada.push([x, z, F[k][3]]); letak[k].push({ p: [x, tanah(x, z) - 0.04, z], ry: ry ?? (r() - 0.5) * 1.5, s: sk, w: new T.Color().setHSL(0.2 + r() * 0.1, 0.28, 0.8 + r() * 0.14) }); };
  // Beberapa pokok utama diletakkan dengan sengaja supaya setiap arah ada tumpuan; selebihnya rawak
  for (const [k, x, z, q] of [['ara', -13, 24.6, 1], ['buluh', 9.5, 24, 1], ['meranti1', 1.5, 25.5, 1], ['palma1', -5.4, 23.4, 1], ['pisang', 4.8, 22.4, 1], ['rimbun1', -21, 15.4, 1], ['meranti2', 23.4, 5.5, 1], ['palma1', 21.8, -1.4, 1.05], ['ara', 25.5, -13, 1], ['pisang', 21.6, 10.2, 1.1], ['meranti1', -18.4, -3.5, 1], ['buluh', -19.6, 5.6, 1], ['palma2', -15.6, 1.6, 1.1], ['pisang', -15.8, -9.4, 1], ['ara', -22, -14, 1], ['rimbun2', 14.4, -19.5, 1], ['meranti2', -5, -23.5, 1], ['palma1', 3.4, -21.6, 1], ['buluh', 8.6, -25, 0.95]]) taruh(k, x, z, q);
  for (let i = 0, c = 0; i < 3000 && c < 44; i++) {
    const a = r() * PI * 2, d = 15 + r() * 17, x = Math.sin(a) * d * 1.02, z = -2 + Math.cos(a) * d, L = luarAt(x, z), k = urut[c % urut.length], j = F[k][3]; if (L < (j > 2.5 ? 7.4 : 6.2) || jarakSungai(x, z) < (k === 'pisang' ? 2.7 : 3.4)) continue;
    if (ada.some((q) => Math.hypot(q[0] - x, q[1] - z) < (j + q[2]) * 0.62)) continue; taruh(k, x, z, 0.82 + r() * 0.36); c++;
  }
  const dekat = (a) => a.sort((p, q) => Math.hypot(p.p[0], p.p[2] + 1) - Math.hypot(q.p[0], q.p[2] + 1));
  for (const k in F) { dekat(letak[k]); if (!letak[k].length) continue; const [g, md, mb] = F[k]; A.tambah(semai({ geo: g.batang }, letak[k].map((q) => ({ ...q, w: null })), { mat: mb })); A.tambah(semai({ geo: g.daun }, letak[k], { mat: md })); }

  // ---------- Peta teduhan: bayang mahkota dan tompok cahaya matahari di lantai hutan ----------
  const LUAS = 84, N = ringan ? 768 : 1280, kv = document.createElement('canvas'); kv.width = kv.height = N; const x2 = kv.getContext('2d'), px = (v) => (v / LUAS + 0.5) * N, m2 = N / LUAS; x2.fillStyle = '#fff'; x2.fillRect(0, 0, N, N);
  const bintik = (x, z, q, w, a) => { const g = x2.createRadialGradient(px(x), px(z), 0, px(x), px(z), q * m2); g.addColorStop(0, `rgba(${w},${a})`); g.addColorStop(0.55, `rgba(${w},${a * 0.7})`); g.addColorStop(1, `rgba(${w},0)`); x2.fillStyle = g; x2.beginPath(); x2.arc(px(x), px(z), q * m2, 0, 7); x2.fill(); };
  for (let i = 0; i < 260; i++) { const a = r() * PI * 2, d = 31 + r() * 14; bintik(Math.sin(a) * d, Math.cos(a) * d, 3 + r() * 3, '30,40,30', 0.4); }
  for (const k in letak) for (const l of letak[k]) { const f = F[k], q = l.s, [x, , z] = l.p, t = f[0].t * q, R_ = f[3] * q; for (let i = 0; i < 26; i++) { const y = t * (k === 'pisang' ? 0.5 : 0.62) + (r() - 0.3) * t * 0.25, a = r() * 6.28, d = Math.sqrt(r()) * R_; bintik(x + Math.cos(a) * d - SURYA.x / SURYA.y * y, z + Math.sin(a) * d - SURYA.z / SURYA.y * y, R_ * (0.2 + r() * 0.2), '22,30,26', 0.5); } bintik(x, z, R_ * 0.55, '20,26,20', 0.55); bintik(x, z, 0.9 * q, '14,16,12', 0.7); }
  for (let i = 0; i < 5200; i++) { const a = r() * 6.28, d = 8 + Math.sqrt(r()) * 26; bintik(Math.sin(a) * d, Math.cos(a) * d - 2, 0.12 + r() ** 3 * 0.75, '255,255,250', 0.35 + r() * 0.6); }
  const pt = new T.CanvasTexture(kv); pt.flipY = false; pt.generateMipmaps = true; pt.anisotropy = 4;

  // ---------- Tanah ----------
  const n = 116, g = new T.PlaneGeometry(2, 2, n, n), p = g.attributes.position, uv = g.attributes.uv, w = new Float32Array(p.count * 3); // warna: r = basah/lumpur, g = rumput, b = kecerahan
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), x = Math.sign(a) * (Math.abs(a) * 24 + Math.abs(a) ** 3 * 56), z = -Math.sign(b) * (Math.abs(b) * 24 + Math.abs(b) ** 3 * 56), j = jarakSungai(x, z), L = luarAt(x, z); p.setXYZ(i, x, tanah(x, z), z); uv.setXY(i, x, z); w.set([1 - licin(LEBAR * 0.85, LEBAR * 1.7, j), (1 - licin(3.5, 10, L)) * 0.85 + 0.1, 0.86 + 0.14 * Math.sin(x * 0.5 + Math.sin(z * 0.31) * 2)], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(w, 3)); g.computeVertexNormals();
  const mt = new T.MeshLambertMaterial({ map: lantaiP, vertexColors: true }); mt.onBeforeCompile = (x) => { x.uniforms.petaRumput = { value: rumputP }; pasangTeduh(x, 0, true); x.fragmentShader = x.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D petaRumput;').replace('#include <color_fragment>', '').replace('#include <map_fragment>', `
    vec2 q=vMapUv;float bs=smoothstep(.17,.43,texture2D(petaRumput,q*.031).g);
    ${ringan ? 'vec3 l=texture2D(map,q*.26).rgb;' : 'vec3 l=mix(texture2D(map,q*.29).rgb,texture2D(map,vec2(q.y,-q.x)*.171+.37).rgb,smoothstep(.3,.7,bs));'}
    vec3 h=${ringan ? 'texture2D(petaRumput,q*.21).rgb' : 'mix(texture2D(petaRumput,q*.24).rgb,texture2D(petaRumput,q.yx*.137).rgb,.45)'}*vec3(.72,.87,.53);
    float kr=clamp(vColor.g+(bs-.5)*.7,0.,1.);kr=smoothstep(.25,.75,kr+(l.g-.12)*.9);vec3 c=mix(l*vec3(1.12,1.02,.92),h,kr*.85);
    vec3 lm=mix(l,vec3(dot(l,vec3(.35))),.35)*vec3(.62,.52,.4);c=mix(c,lm,vColor.r);diffuseColor.rgb*=c*vColor.b*1.18;`); }; mt.customProgramCacheKey = () => 'lantai-hutan';
  if (ringan) for (const x of [lantaiP, rumputP]) x.anisotropy = 2;
  const jt = new T.Mesh(g, mt); jt.receiveShadow = true; s.add(jt);

  // ---------- Anak sungai: dasar kelihatan di tepi, pantulan hutan dan langit, kilauan matahari dan buih halus ----------
  const Ns = 150, K_ = 8, sv = [], su = [], sd = [], si = [], T3 = new T.Vector3(); for (let i = 0; i <= Ns; i++) { const q = TITIK[i]; lengkung.getTangentAt(i / Ns, T3); for (let k = 0; k <= K_; k++) { const d = (k / K_ * 2 - 1) * LEBAR * 1.45, x = q.x - T3.z * d, z = q.z + T3.x * d; sv.push(x, -0.42, z); su.push(d * 0.3, i * 0.42); sd.push(Math.max(0, -0.42 - tanah(x, z)), T3.x, T3.z); } if (i < Ns) for (let k = 0; k < K_; k++) { const a = i * (K_ + 1) + k; si.push(a, a + 1, a + K_ + 1, a + 1, a + K_ + 2, a + K_ + 1); } }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sv, 3)); sg.setAttribute('uv', new T.Float32BufferAttribute(su, 2)); sg.setAttribute('d', new T.Float32BufferAttribute(sd, 3)); sg.setIndex(si);
  const ms = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: true, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), t: { value: 0 }, peta: { value: air }, petaTeduh: { value: pt }, luas: { value: LUAS }, surya: { value: SURYA } },
    vertexShader: '#include <common>\n#include <fog_pars_vertex>\nattribute vec3 d;varying vec2 u;varying vec3 e,w;void main(){u=uv;e=d;w=position;vec4 mvPosition=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <common>\n#include <fog_pars_fragment>\nuniform float t,luas;uniform sampler2D peta,petaTeduh;uniform vec3 surya;varying vec2 u;varying vec3 e,w;
      void main(){vec2 a=texture2D(peta,vec2(u.x*.9,u.y*.55-t*.16)).xy*2.-1.,b=texture2D(peta,vec2(u.x*1.7+.3,u.y*1.1-t*.27)).xy*2.-1.,c=texture2D(peta,w.xz*.7+t*.03).xy*2.-1.;vec2 q=(a+b*.7+c*.4)*.17;
      vec3 n=normalize(vec3(q.x,1.,q.y)),v=normalize(cameraPosition-w),r=reflect(-v,n);float f=.03+.97*pow(1.-max(dot(n,v),0.),4.2),td=texture2D(petaTeduh,w.xz/luas+.5).r,dl=smoothstep(.0,.42,e.x);
      float pk=smoothstep(.13,.52,r.y+a.x*.12+.07*sin(w.x*.9)+.05*sin(w.z*1.7));vec3 lt=mix(vec3(.85,.93,.95),vec3(.32,.55,.85),smoothstep(.3,.95,r.y))*1.15,hj=mix(vec3(.035,.06,.022),vec3(.13,.2,.07),smoothstep(.0,.35,r.y+b.y*.12)),pn=mix(hj,lt,pk);
      vec3 dasar=mix(vec3(.17,.145,.075),vec3(.045,.075,.045),dl)*mix(.45,1.25,td);float kl=pow(max(dot(r,surya),0.),420.)*9.*td;float bh=smoothstep(.62,.95,texture2D(peta,vec2(u.x*2.3,u.y*1.5-t*.3)).x+.32*(1.-smoothstep(.0,.13,e.x)))*(1.-smoothstep(.05,.3,e.x));
      vec3 o=mix(dasar,pn,clamp(f*1.15,0.,1.))+vec3(1.,.93,.8)*kl+vec3(.62,.66,.6)*bh*.45*mix(.5,1.,td);gl_FragColor=vec4(o,smoothstep(.0,.05,e.x)*mix(.5,.95,max(dl,f)));
      #include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}` });
  // Kabus dikira dalam ruang linear: letak sebelum pemetaan nada
  ms.fragmentShader = ms.fragmentShader.replace('#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>', '#include <fog_fragment>\n#include <tonemapping_fragment>\n#include <colorspace_fragment>');
  const sungai = new T.Mesh(sg, ms); sungai.renderOrder = -1; /* lutsinar: sentiasa selepas semua objek legap */ sungai.frustumCulled = false; s.add(sungai); A.terus((t) => { ms.uniforms.t.value = t; });

  // ---------- Batu berlumut ----------
  const batuGeo = (b) => { const q = new T.IcosahedronGeometry(1, ringan ? 2 : 3), a = q.attributes.position, rr = rawak(b * 991 + 7), f = Array.from({ length: 7 }, () => new T.Vector4(rr() - 0.5, rr() - 0.5, rr() - 0.5, 0.55 + rr() * 0.35).normalize()), v = new T.Vector3(), u = q.attributes.uv, c = new Float32Array(a.count * 3);
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); let k = 1; for (const h of f) { const l = Math.hypot(h.x, h.y, h.z), d = (v.x * h.x + v.y * h.y + v.z * h.z) / l; if (d > 0.72) k = Math.min(k, 0.72 / d + 0.06 * (d - 0.72)); } k *= 1 + 0.05 * Math.sin(v.x * 7 + v.y * 5 + b) * Math.cos(v.z * 6); u.setXY(i, v.x * 0.5 + v.y * 0.35, v.z * 0.5 + v.y * 0.3); const l = licin(0.35, 0.95, v.y + 0.25 * Math.sin(v.x * 5 + v.z * 4 + b)), g_ = 0.45 + 0.55 * licin(-0.45, 0.15, v.y); c.set([g_ * (1 - l * 0.62), g_ * (1 - l * 0.32), g_ * (1 - l * 0.82)], i * 3); a.setXYZ(i, v.x * k * 1.15, v.y * k * 0.72, v.z * k * 0.95); }
    q.setAttribute('color', new T.BufferAttribute(c, 3)); q.computeVertexNormals(); const nn = q.attributes.normal; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).normalize(); nn.setXYZ(i, nn.getX(i) * 0.6 + v.x * 0.4, nn.getY(i) * 0.6 + v.y * 0.4, nn.getZ(i) * 0.6 + v.z * 0.4); } return q; };
  const mBatu = bahanKulit(batuP, batuN, { skala: 0.8, naik: 9 });
  for (let b = 0; b < 2; b++) { const l = []; for (let i = 0; i < 52; i++) { const q = TITIK[(25 + r() * 95) | 0], a = r() * 6.28, d = LEBAR * (0.72 + r() * 0.75), x = q.x + Math.cos(a) * d, z = q.z + Math.sin(a) * d, k = 0.12 + r() ** 2.2 * 0.8; l.push({ p: [x, tanah(x, z) + k * 0.12, z], ry: r() * 6, rx: (r() - 0.5) * 0.4, s: k, w: pilih(['#b7b2a6', '#a5a294', '#c4bfb2']) }); } A.tambah(semai({ geo: batuGeo(b) }, dekat(l), { mat: mBatu })).layers.set(1); }

  // ---------- Tumbuhan bawah ----------
  const bawah = (kira, min, maks, sk, { sungaiMin = 2.5, lorong = 0.75, dekatSungai = false, teg = 1, buka = 0 } = {}) => { const l = []; kira *= kurang; for (let i = 0; i < kira * 9 && l.length < kira; i++) { let x, z; if (dekatSungai) { const q = TITIK[(20 + r() * 100) | 0], a = r() * 6.28, d = sungaiMin + r() * 1.6; x = q.x + Math.cos(a) * d; z = q.z + Math.sin(a) * d; } else { const a = r() * PI * 2, d = min + Math.pow(r(), 1.25) * (maks - min); x = Math.sin(a) * d; z = -2 + Math.cos(a) * d; } const L = luarAt(x, z); const js = jarakSungai(x, z); if (L < 0.45 || js < sungaiMin || (js < 7 && buka && r() < buka && jarakSungai(x * 1.1, z * 1.1) < js) || (L > 1.4 && L < 5.6 && r() < lorong)) continue; const q = sk * (0.62 + r() * 0.75); l.push({ p: [x, tanah(x, z) - 0.02, z], ry: r() * 6.28, s: [q, q * teg * (0.85 + r() * 0.3), q], w: new T.Color().setHSL(0.19 + r() * 0.12, 0.3, 0.76 + r() * 0.18) }); } return dekat(l); };
  const S_ = (g, l, m = dBawah) => A.tambah(semai({ geo: g.daun }, l, { mat: m })).layers.set(1);      // lapisan 1: tidak dilukis semula dalam pantulan lantai
  S_(roset({ benih: 1 }), bawah(120, 10, 30, 1.0)); S_(roset({ benih: 2, n: 15, L: 1.5, lebar: 0.5, tegak: 0.8 }), bawah(40, 15, 30, 1, { lorong: 1, buka: 0.8 })); S_(roset({ benih: 3, sel: 'keladi', n: 9, L: 0.95, lebar: 0.5, tegak: 0.95 }), [...bawah(44, 0, 0, 1, { dekatSungai: true, sungaiMin: 2.2, buka: 0.7 }), ...bawah(40, 14, 28, 1, { lorong: 1 })]);
  S_(renek({ benih: 1 }), bawah(100, 15, 32, 1.35, { lorong: 1, buka: 1 })); S_(renek({ benih: 2, sel: 'halus', n: 26 }), bawah(60, 13, 30, 0.95, { lorong: 1, buka: 1 }));
  const mRumput = bahanDaun({ goyang: 0.05, tinggi: 0.42, warna: '#56702f', tembus: 0.9, naik: 0 });
  S_(rumput({ benih: 1 }), bawah(2500, 9.2, 23, 1, { lorong: 0.3 }), mRumput); S_(rumput({ benih: 2, n: 13, t: 0.62 }), bawah(700, 10, 27, 1, { lorong: 0.88 }), mRumput); S_(rumput({ benih: 3, n: 16, t: 0.85 }), bawah(260, 0, 0, 1, { dekatSungai: true, sungaiMin: 2.0, lorong: 0, buka: 0.6 }), mRumput);
  teduh.peta.value = pt; teduh.luas.value = LUAS;

  // ---------- Hutan jauh berlapis ----------
  if (atlas) {
    const l = [], jenis = [0, 1, 2, 4, 3, 4, 0, 1]; for (let i = 0; i < 230; i++) l.push([jenis[(r() * 8) | 0], r() * PI * 2, 32 + Math.pow(r(), 0.9) * 42, 0.85 + r() * 0.4]); for (let i = 0; i < 168; i++) l.push([5, (i + r() * 0.8) / 56 * PI * 2, 29 + r() * 7 + ((i / 56) | 0) * 12, 0.8 + r() * 0.6]);
    const data = l.map(([k, a, d, q]) => { const x = Math.sin(a) * d, z = -2 + Math.cos(a) * d; return { k, x, z, d, q }; }).filter((q) => jarakSungai(q.x, q.z) > (q.k === 5 ? 3.2 : 4) && !ada.some((o) => Math.hypot(o[0] - q.x, o[1] - q.z) < 2.2)).sort((a, b) => a.d - b.d);
    const pg = new T.PlaneGeometry(1, 1, 1, 3); pg.translate(0, 0.485, 0); const aS = new Float32Array(data.length * 2), O = new T.Object3D(), mf = new T.MeshBasicMaterial({ map: atlas, alphaTest: 0.45, alphaToCoverage: true });
    mf.onBeforeCompile = (x) => { x.uniforms.masaAlam = { value: 0 }; x.vertexShader = x.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aS;').replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv=(aS+vec2(uv.x*.98+.01,uv.y*.98+.01))/vec2(4.,${jauhS.length.toFixed(1)});`); }; mf.customProgramCacheKey = () => 'pokok-jauh';
    const j = new T.InstancedMesh(pg, mf, data.length); data.forEach((q, i) => { const S = jauhS[q.k].S * q.q, a = Math.atan2(-q.x, -2 - q.z); O.position.set(q.x, tanah(q.x, q.z) - 0.15, q.z); O.rotation.set(0, a, 0); O.scale.set(S * (i % 2 ? 1 : 1.06), S, 1); O.updateMatrix(); j.setMatrixAt(i, O.matrix); aS.set([((Math.round(a / (PI / 2)) % 4) + 4) % 4, q.k], i * 2); const b = 0.72 + r() * 0.4; j.setColorAt(i, new T.Color(b * (0.95 + r() * 0.12), b, b * 0.95)); });
    pg.setAttribute('aS', new T.InstancedBufferAttribute(aS, 2)); j.frustumCulled = false; j.renderOrder = 5; s.add(j);
  }
  // Pancaran cahaya pagi di celah pokok
  const sr = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { t: { value: 0 } }, vertexShader: 'attribute float f;varying vec2 u;varying float g;void main(){u=uv;g=f;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t;varying vec2 u;varying float g;void main(){float a=smoothstep(0.,.5,u.x)*smoothstep(1.,.5,u.x)*smoothstep(0.,.35,u.y)*smoothstep(1.,.55,u.y);gl_FragColor=vec4(vec3(1.,.93,.74)*a*a*.13*(.7+.3*sin(t*.25+g*9.)),1.);}' }), rp = [], ru = [], rf = [], ri = [], q1 = new T.Vector3();
  [[-14, 20], [-9, 25], [3, 23], [14, 23], [22, 14], [24, 2], [22, -9], [-16, 8], [-19, -1], [-17, -13], [-4, -21], [10, -21]].forEach(([x, z], i) => { const L = 13, wd = 1.1 + r() * 1.6, sis = q1.set(-z, 0, x).normalize(); for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { rp.push(x + sis.x * a * wd * (1 - b * 0.35) + SURYA.x * b * L, -0.6 + SURYA.y * b * L, z + sis.z * a * wd * (1 - b * 0.35) + SURYA.z * b * L); ru.push(a * 0.5 + 0.5, b); rf.push(i * 0.37); } ri.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(rp, 3)); rg.setAttribute('uv', new T.Float32BufferAttribute(ru, 2)); rg.setAttribute('f', new T.Float32BufferAttribute(rf, 1)); rg.setIndex(ri); const pancar = new T.Mesh(rg, sr); pancar.renderOrder = 4; s.add(pancar); A.terus((t) => { sr.uniforms.t.value = t; });
  // Susunan lukisan: atrium dahulu, kemudian pokok dekat, tumbuhan rendah, tanah, hutan jauh dan akhir sekali langit (bahagian yang terlindung tidak dilorek)
  s.traverse((o) => { if (o.userData.penuh) o.renderOrder = o.layers.mask === 2 ? 3 : 2; }); jt.renderOrder = 4;
  if (!M) return A;

  // ---------- Haiwan ----------
  const K = {}; const buat = (nama, n, o) => A.tambah(K[nama] = kawanan(M.get(nama), n, o));
  if (M.get('merak')) satuMuka(M.get('merak'));
  buat('gajah', 4, { pudar: true, belalai: true }); buat('rusa', 9, { rebah: 0.78, pudar: true }); buat('harimau', 2, { tapis: 0.4, dua: true, rebah: 0.5, pudar: true }); buat('arnab', 9, { rebah: 0.08, pudar: true }); buat('merak', 4, { tapis: 0.4, pudar: true, ekor: true });
  if (M.get('merak')) { M.set('merak-betina', modelBetina(M.get('merak'))); buat('merak-betina', 2, { tapis: 0.4, pudar: true }); K.betina = K['merak-betina']; delete K['merak-betina']; bulubetina(K.betina.material); } buat('helang', 2, { tapis: 0.3, dua: true, warna: '#d8b48c' });
  A.tambah(K.bangau = kawanan(M.get('helang'), 9, { mat: bahan({ map: M.get('helang').tex, color: new T.Color(1.5, 2.8, 5.6), roughness: 0.9, side: T.DoubleSide, alphaTest: 0.3 }) }), K.bayan = kawanan(M.get('helang'), 7, { mat: bahan({ map: M.get('helang').tex, color: new T.Color(0.2, 1.9, 0.9), roughness: 0.8, side: T.DoubleSide, alphaTest: 0.3 }) }), K.tiung = kawanan(M.get('helang'), 6, { mat: bahan({ map: M.get('helang').tex, color: new T.Color(0.05, 0.14, 0.5), roughness: 0.6, side: T.DoubleSide, alphaTest: 0.3 }) }));
  A.tambah(K.ular = kawanan(ular(), 2, { kasar: 0.45, glsl: 'float uq=transformed.z*4.6-fasa;transformed.x+=sin(uq)*.15*smoothstep(1.35,.7,transformed.z+.0)+sin(uq)*.03;' }));
  A.tambah(K.rama = kawanan(rama(), 14, { dua: true, tapis: 0.4, mat: bahan({ map: rama().tex, side: T.DoubleSide, alphaTest: 0.4, roughness: 0.8 }), glsl: 'float rk=.25+1.05*abs(sin(fasa));transformed.y+=abs(transformed.x)*sin(rk);transformed.x*=cos(rk);' }));
  const warnaRama = ['#ff9a3c', '#7fc4ff', '#fff2b0', '#ffd24a', '#f5f5ff', '#8fe0c0']; for (let i = 0; i < 14; i++) K.rama.setColorAt(i, new T.Color(warnaRama[i % 6]));
  /** Laluan yang bermula dan berakhir jauh di dalam hutan, supaya haiwan tidak muncul atau lenyap di depan mata. ke(u): pecahan laluan asal kepada pecahan laluan panjang. */
  const jauh = (t) => {
    const luar = ([x, z]) => { const dx = x, dz = z + 2, r = Math.hypot(dx, dz) || 1, m = Math.max(8, 40 - r); return [x + dx / r * m, z + dz / r * m]; };
    const awal = luar(t[0]), L = laluan([awal, ...t, luar(t[t.length - 1])], tanah, 200), asal = laluan(t, tanah), e = Math.hypot(t[0][0] - awal[0], t[0][1] - awal[1]);
    L.ke = (u) => (e + u * asal.L) / L.L; return L;
  };
  /** Laluan darat pada satu sisi: keluar dari pokok, melintas berhampiran kaca, kemudian masuk semula. d: jarak dari dinding. */
  const lintas = (d, sisi = pilih(['barat', 'timur', 'selatan', 'barat', 'timur'])) => {
    const a = rnd(-9, -4), b = rnd(2.5, 7), balik = Math.random() < 0.5; let t;
    if (sisi === 'selatan') t = [[-26, 17 + d], [-9, 10 + d], [-2, 9.6 + d * 0.8], [5, 9.8 + d * 0.8], [11.5, 6 + d], [12, -4], [13.5, -24]];
    else { const q = sisi === 'barat' ? -1 : 1, D = 8.7 + (q > 0 ? Math.min(d, 3.6) : d); t = [[q * (q > 0 ? 14 : 27), a - 19], [q * (D + 1.6), a - 5], [q * D, a], [q * (D + 0.3), (a + b) / 2], [q * D, b], q > 0 ? [9, 13.2] : [q * (D + 7), b + 6], q > 0 ? [-14, 15] : [q * 28, b + 13]]; }
    return jauh(balik ? t.reverse() : t);
  };
  A.pelawat('gajah', [22, 50], () => { const L = lintas(rnd(4, 4.8)), h = rnd(0.35, 0.6); return serentak([[1, 0, 0], [0.92, 4.4, 0.3], [0.5, 7.0, -0.3]].map(([k, o, q], i) => berjalan(K.gajah, i, L, { laju: 0.95, skala: k, langkah: 2.3, henti: [[h - i * 0.02, 5 + i]], ofset: o + i * 0.8, sisi: q, kitarDiam: 4 }))); }, { awal: 6 });
  let sembur = 0;
  A.pelawat('gajah-minum', [60, 120], () => { const t = jauh([[33, 6], [24, 5], [20.6, 3.4], [21, -2], [30, -9]]); return berjalan(K.gajah, 3, t, { laju: 0.8, skala: 1.05, langkah: 2.3, henti: [[0.4, 18]], kitarDiam: 4, semasaHenti(n, t, had, o, dt) {
    const c = t % 6, v = t < had - 0.3 ? licin(0, 1.5, c) * (1 - licin(4.2, 5.7, c)) : 0; K.gajah.angkat(3, v); if (v < 0.92) { sembur = 0; return; }
    const [hy, hz] = hujungBelalai(v), b = K.gajah.jasad.B[3], sx = Math.sin(o.ry), cz = Math.cos(o.ry), x = o.x + b.ox + sx * hz * 1.05, z = o.z + b.oz + cz * hz * 1.05;
    for (sembur += dt * 110; sembur >= 1; sembur--) riak.semprot(x, o.y + hy * 1.05, z, -sx * 1.5, 2.3, -cz * 1.5); } }); });
  A.pelawat('rusa', [9, 26], () => { const L = lintas(rnd(1.6, 3)); return serentak([0, 1, 2].map((i) => berjalan(K.rusa, i, L, { laju: 1.15, skala: [1, 0.94, 0.72][i], langkah: 1.5, henti: [[0.38 + i * 0.05, 5 + i], [0.6, 4]], ofset: i * 2, sisi: [0, 0.8, -0.6][i], kitarDiam: 2.6 }))); }, { awal: 0 });
  A.pelawat('rusa-lari', [26, 60], () => { if (A.senarai().some(([n, ada]) => ada && /^gajah$/.test(n))) return null; const L = lintas(rnd(3, 4.4)); return serentak([3, 4].map((i, n) => berjalan(K.rusa, i, L, { laju: 6.2, langkah: 3.4, jalan: 2, ofset: n * 3, sisi: n * 0.9 }))); });
  A.pelawat('harimau', [30, 75], () => berjalan(K.harimau, 0, lintas(rnd(2.6, 4)), { laju: 1.05, langkah: 1.35, henti: [[rnd(0.4, 0.55), 15, true]], kitarDiam: 4 }), { awal: 26 });
  A.pelawat('arnab', [6, 18], () => { const L = lintas(rnd(1.1, 1.8)); return serentak([0, 1, 2].map((i) => berjalan(K.arnab, i, L, { lompat: 0.13, laju: 2.1, skala: 0.9 + i * 0.12, langkah: 1.0, henti: [[0.36 + i * 0.03, 4], [0.5, 3 + i], [0.62, 3]], ofset: i * 1.3, sisi: (i - 1) * 0.7, kitarDiam: 1.6 }))); }, { awal: 2 });
  A.pelawat('merak', [20, 44], () => { const L = lintas(rnd(1.4, 2.2)); return serentak([[K.merak, 0], [K.betina, 1]].map(([k, i]) => berjalan(k, i, L, { laju: 0.8, langkah: 0.6, henti: [[0.42, 7], [0.55, 4]], ofset: i * 2.2, sisi: i * 0.7, kitarDiam: 2 }))); }, { awal: 10 });
  A.pelawat('ular', [24, 60], () => { const L = lintas(rnd(0.9, 1.5), pilih(['barat', 'timur'])), o = {}; return { lama: L.L / 0.8, tamat: () => K.ular.sorok(0), kemas(u, k) { const m = k * 0.8; L.di(m, o); K.ular.taruh(0, o.x, o.y + 0.01, o.z, o.ry, 1, m * 0.73); } }; }, { awal: 14 });
  // ---------- Tingkah laku: berehat, meragut, mengawan dan mandi (bukan sekadar melintas) ----------
  const riak = riakAir(s, 8, -0.42); A.terus((t, dt) => riak.kemas(dt));
  /** Tempat berehat yang kelihatan dari atrium: masuk dari pokok, singgah di titik p, kemudian keluar. */
  const singgah = (p, arah) => { const [x, z] = p, a = arah ?? Math.atan2(x, z), c = Math.cos(a), q = Math.sin(a); return jauh([[x + q * 16 + c * 9, z + c * 16 - q * 9], [x + q * 6 + c * 4, z + c * 6 - q * 4], [x + c * 0.6, z - q * 0.6], [x - c * 0.6, z + q * 0.6], [x + q * 6 - c * 4, z + c * 6 + q * 4], [x + q * 16 - c * 9, z + c * 16 + q * 9]]); };
  const REHAT = [[-4.6, 13.4], [4.2, 12.6], [-13.4, 3.4], [-13, -6.8], [12.6, -7.4], [-8.6, 14.2]];
  A.pelawat('rusa-rehat', [18, 44], () => { const p = A.jasad.lapang(REHAT, 3.2); if (!p) return null; const L = singgah(p); return serentak([5, 6, 7].map((i, n) => berjalan(K.rusa, i, L, { laju: 1.0, skala: [1, 0.9, 0.66][n], langkah: 1.5, henti: [[0.5, 30 + n * 2, n !== 0 || Math.random() < 0.6]], ofset: n * 0.5, sisi: [0, 1.7, -1.5][n], kitarDiam: 3.4 }))); }, { awal: 0 });
  A.pelawat('harimau-rehat', [40, 90], () => { const p = A.jasad.lapang([[-14.6, -4.4], [13.8, -9.4], [-11.5, 13.6]], 3); return p && berjalan(K.harimau, 1, singgah(p), { laju: 0.95, langkah: 1.35, henti: [[0.5, 34, true]], kitarDiam: 5 }); }, { awal: 34 });
  A.pelawat('arnab-meragut', [10, 26], () => { const pt = A.jasad.lapang([[-2.6, 11.6], [3.2, 11.2], [-11.4, 0.6], [-11.2, -4.6], [11.4, -4.2]], 2.6); if (!pt) return null; const [x, z] = pt, S = [5, 6, 7, 8].map((i) => ({ i, a: rnd(0, 6.28), x: x + rnd(-1, 1), z: z + rnd(-1, 1), t: rnd(0, 2), g: 0, f: Math.random() })); return { lama: 38, tamat: () => S.forEach((q) => { K.arnab.rebahkan(q.i, 0); K.arnab.pudar(q.i, 1); K.arnab.sorok(q.i); }), kemas(u, k, dt) { for (const q of S) { q.t -= dt; if (q.t < 0) { if (q.g) { q.g = 0; q.t = rnd(1.5, 5); } else { q.g = 1; q.t = rnd(0.5, 1.1); const kb = Math.atan2(x - q.x, z - q.z); q.a = Math.hypot(x - q.x, z - q.z) > 1.5 ? kb + rnd(-0.5, 0.5) : q.a + rnd(-1.4, 1.4); } } if (q.g) { q.x += Math.sin(q.a) * 1.5 * dt; q.z += Math.cos(q.a) * 1.5 * dt; q.f += dt * 2.1; } else q.f += dt / 1.6; const sk = 0.95 * Math.min(1, k, 38 - k); K.arnab.rebahkan(q.i, q.g ? 0 : 0.6); K.arnab.pudar(q.i, Math.min(1, k / 3, (38 - k) / 3)); K.arnab.taruh(q.i, q.x, tanah(q.x, q.z) + (q.g ? Math.abs(Math.sin(q.f * PI)) * 0.14 : 0), q.z, q.a, Math.max(0.01, sk), q.f, q.g ? 0 : 1); } } }; }, { awal: 0 });
  A.jasad.tanah = tanah; A.jasad.luas = (x, z, r) => (z < -14.4 ? 9 : Math.max(Math.abs(x) - 8.35, z - 9.1) - r); A.jasad.pagar = (b) => { const L = 8.35 + b.r, S = 9.1 + b.r, x = b.px + b.ox, z = b.pz + b.oz; if (Math.abs(x) >= L || z >= S || z < -14.4 || (Math.abs(b.px) < L && b.pz < S)) return; if (L - Math.abs(x) < S - z) b.ox = Math.sign(x || 1) * L - b.px; else b.oz = S - b.pz; };
  // Merak jantan mengembangkan ekor, berpusing perlahan sambil menggetarkan bulu; betina memerhati
  const kipas = kipasMerak(); s.add(kipas.j);
  A.pelawat('merak-kembang', [14, 36], () => { const pt = A.jasad.lapang([[-2.8, 12.4], [3.4, 12.2], [-12.2, 1.4], [-12, -5]], 3); if (!pt) return null; const [x, z] = pt, a0 = Math.atan2(-x, -2 - z), y = tanah(x, z), x2 = x + Math.cos(a0) * 1.9, z2 = z - Math.sin(a0) * 1.9, L = 36, o = {}, M1 = laluan([[x + Math.cos(a0) * -9 - Math.sin(a0) * 9, z + Math.sin(a0) * 9 - Math.cos(a0) * 9], [x - Math.cos(a0) * 2.5 - Math.sin(a0) * 1.5, z + Math.sin(a0) * 2.5 - Math.cos(a0) * 1.5], [x, z]], tanah), T1 = M1.L / 1.3;
    return { lama: T1 + L + 24, tamat() { K.merak.jasad.B[2].lebar = 0; K.merak.ekor(2, 0); K.merak.sorok(2); K.betina.sorok(0); kipas.set(0, 0); }, kemas(u, k) { const t = k - T1, buka = licin(1.6, 4.4, t) * (1 - licin(L - 5, L - 2, t)); let ry, px = x, pz = z, py = y, f, kl = 1; if (t < 0) { M1.di(k * 1.3, o); px = o.x; pz = o.z; py = o.y; ry = o.ry; f = k * 1.3 / 0.6; kl = 0; } else if (t < L) { M1.di(M1.L - 0.02, o); const putar = licin(0, 1.6, t); ry = o.ry + Math.atan2(Math.sin(a0 - o.ry), Math.cos(a0 - o.ry)) * putar + Math.sin(Math.max(0, t - 3) * 0.28) * 0.75 * buka; f = t / 2.4; } else { const q = t - L; ry = a0 + PI * 0.75 * licin(0, 1.4, q); px = x + Math.sin(a0 + PI * 0.75) * 1.3 * Math.max(0, q - 0.8); pz = z + Math.cos(a0 + PI * 0.75) * 1.3 * Math.max(0, q - 0.8); py = tanah(px, pz); f = q * 1.3 / 0.6; kl = 0; }
      const hujung = Math.max(0, Math.min(1, k / 4, (T1 + L + 24 - k) / 6)), sk = 1; K.merak.pudar(2, hujung); K.betina.pudar(0, Math.max(0, Math.min(1, (t + 4) / 3, (L + 2 - t) / 3))); K.merak.taruh(2, px, py, pz, ry, 1.05 * Math.max(0.01, sk), f, kl); K.merak.jasad.B[2].lebar = buka > 0.02 ? Math.max(0.3, 1.15 * buka) : 0; kipas.set(buka, k); kipas.j.position.set(px - Math.sin(ry) * 0.16, py + 0.52, pz - Math.cos(ry) * 0.16); kipas.j.rotation.y = ry; K.merak.ekor(2, licin(0, 0.3, buka)); if (t > -4 && t < L + 2) K.betina.taruh(0, x2 - Math.sin(a0) * -0.6, tanah(x2, z2), z2 - Math.cos(a0) * -0.6, Math.atan2(x - x2, z - z2) + Math.sin(k * 0.3) * 0.5, 0.88, k / 2.1, 1); else K.betina.sorok(0); } }; }, { awal: 4 });
  // Bangau di air cetek: melangkah perlahan dan mematuk ikan
  A.tambah(K.bangauAir = kawanWarna(bangau(), 3, PATUK, { roughness: 0.8 })); tampal(K.bangauAir.material, 'teduh', (x) => pasangTeduh(x));
  for (let i = 0; i < 3; i++) { const b = [62, 74, 88][i], f = i * 2.3; let lepas = 0; A.terus((t) => { const u = (b + Math.sin(t * 0.05 + f) * 3.5) / 150, q = lengkung.getPointAt(Math.min(1, Math.max(0, u))), n = lengkung.getTangentAt(u), sis = [1.25, -1.2, 1.3][i], x = q.x - n.z * sis, z = q.z + n.x * sis, fs = t * 0.55 + f; K.bangauAir.taruh(i, x, tanah(x, z), z, Math.atan2(n.x, n.z) + (i % 2 ? 0.6 : -0.7) + Math.sin(t * 0.13 + f) * 0.5, 1.15, fs / (PI * 2)); const pt = Math.sin(fs) > 0.985; if (pt && !lepas) riak.kocak(x + 0.3 * Math.sin(f), z + 0.3, 0.5, 4, 0.9); lepas = pt; }); }
  A.tambah(K.ikan = kawanWarna(ikan('#cfd3c0', '#5d6a3c'), 2, '', { roughness: 0.3, metalness: 0.3 }));
  A.pelawat('ikan-lompat', [3, 9], () => { const q = TITIK[(56 + Math.random() * 44) | 0]; return lompatan(K.ikan, 0, riak, { x: q.x + rnd(-0.5, 0.5), z: q.z + rnd(-0.5, 0.5), ry: rnd(0, 6.28), jauh: rnd(0.6, 1.1), tinggi: rnd(0.45, 0.8), lama: 0.85, y: -0.42 }, 1.15); }, { awal: 1 });
  const udara = (y0, y1, R) => { const a = rnd(0, 6.28), b = a + PI + rnd(-0.7, 0.7); return laluan([[Math.sin(a) * 60, y1 + 4, Math.cos(a) * 60], [Math.sin(a + 0.5) * R, y1, Math.cos(a + 0.5) * R], [Math.sin(a + 1.3) * R * 0.8, y0, Math.cos(a + 1.3) * R * 0.8], [Math.sin(a + 2.1) * R, y1, Math.cos(a + 2.1) * R], [Math.sin(b) * 60, y1 + 5, Math.cos(b) * 60]]); };
  const kawan = (k, n, y0, y1, R, laju, sk, kitar, jr) => serentak(Array.from({ length: n }, (_, i) => { const q = i ? Math.ceil(i / 2) * (i % 2 ? 1 : -1) : 0; return meluncur(k, i, L0, { laju, skala: sk * rnd(0.9, 1.1), kitar: kitar * rnd(0.9, 1.1), ofset: Math.abs(q) * jr, geser: [q * jr, rnd(-0.4, 0.4), 0], alun: 0.2 }); })); let L0;
  A.pelawat('bangau', [16, 36], () => { L0 = udara(5.5, 9, 17); return kawan(K.bangau, 7, 0, 0, 0, 5, 0.9, 1.1, 1.3); }, { awal: 3 });
  A.pelawat('bayan', [10, 28], () => { L0 = udara(2.6, 6, 14); return kawan(K.bayan, 6, 0, 0, 0, 7, 0.36, 0.42, 0.8); }, { awal: 7 });
  A.pelawat('tiung', [12, 30], () => { L0 = udara(3, 7, 15); return kawan(K.tiung, 5, 0, 0, 0, 6, 0.34, 0.5, 0.9); });
  A.pelawat('helang', [14, 40], () => { const c = [rnd(-16, 16), rnd(-22, -4)], R = rnd(12, 17), y = rnd(12, 16), f = rnd(0, 6); return { lama: 34, tamat: () => K.helang.sorok(0), kemas(u, k) { const a = f + k * 0.42; K.helang.taruh(0, c[0] + Math.sin(a) * R, y + Math.sin(k * 0.3), c[1] + Math.cos(a) * R, a + PI / 2, 1.5 * Math.min(1, k, 34 - k), k % 9 < 2.4 ? k * 0.9 : 0.02, 0, 0, -0.35); } }; }, { awal: 1 });
  for (let i = 0; i < 14; i++) { const q = i % 3 === 2 ? [rnd(-7, 7), rnd(10, 12.5)] : [(i % 2 ? 1 : -1) * rnd(9.4, 11.4), rnd(-9, 7)], f = rnd(0, 9), v = rnd(0.25, 0.5); A.terus((t) => { const a = t * v + f, x = q[0] + Math.sin(a) * 1.1 + Math.sin(a * 2.7) * 0.4, z = q[1] + Math.cos(a * 0.8) * 1.6; K.rama.taruh(i, x, 0.9 + Math.sin(a * 1.9 + f) * 0.55 + Math.sin(t * 7 + f) * 0.04, z, Math.atan2(Math.cos(a), -Math.sin(a * 0.8)), 1.1, t * 1.3 + f); }); }
  // Haiwan darat turut berada dalam teduhan pokok
  for (const k of ['gajah', 'rusa', 'harimau', 'arnab', 'merak', 'betina', 'ular']) tampal(K[k].material, 'teduh', (x) => pasangTeduh(x));
  A.badan(K, { gajah: { darat: 1 }, rusa: { darat: 1 }, harimau: { darat: 1 }, arnab: { darat: 1 }, merak: { darat: 1 }, betina: { darat: 1 }, ular: { darat: 1 }, bangauAir: { darat: 1, rata: 1 }, bangau: { r: 0.7 }, bayan: { r: 0.7 }, tiung: { r: 0.7 }, helang: { r: 0.7 }, ikan: {} }); A.jasad.ikut(kipas.j, K.merak, 2);
  A.K = K; A.M = M; A.sungai = TITIK; A.panas(24); return A;
}
export { tanah };
