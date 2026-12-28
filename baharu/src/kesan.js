// Kesan bunyi setiap tema lobi: rakaman dan sintesis dalam baharu/audio/kesan (sumber: LESEN-BUNYI.md).
// Bunyi mengikut benda yang benar-benar ada di sekeliling pengguna: jarak menentukan kelantangan, arah kamera menentukan kiri atau kanan.
// Kelantangan: bunyi paling kuat = 80% kelantangan muzik latar tema itu (20% lebih rendah). Butang bunyi tiga keadaan mengawal kedua-duanya.
import { bilaAudioSedia } from '../../src/bunyi.js';
import { KUAT as KUAT_LAGU } from './lagu.js';
import { isyarat } from './isyarat.js';
import { suasana } from './suasana.js';

export const NISBAH = 0.8;                 // 1 = sama kuat dengan muzik latar
const LUFS_KLIP = -16;                     // semua klip disamakan pada paras ini
const LUFS_LAGU = { atrium: -15.4, malam: -15.1, orbit: -14.5, semporna: -14.5, terumbu: -14.7 };      // diukur daripada MP3; ukur semula jika lagu ditukar
const HAD_SUARA = 9;                       // bunyi serentak paling banyak (tidak termasuk gelung)
/** Tempoh gelung (saat). Fail mempunyai sambungan 0.12 s di kedua-dua hujung supaya gelung tidak terputus. */
const GELUNG = { sungai: 23.5, rimba: 30.3, daun: 14, ombak: 24.6, kecipak: 13.1, anginLaut: 13, perahu: 9.9, wau: 11.5, cengkerik: 11.5, hujan: 14.3, payung: 11.1, anginMalam: 13.4, ribut: 13.4, salji: 13.4, bandar: 13.5, kelkatu: 8.5, basikal: 3.7, bawahLaut: 16, stesen: 16, dron: 4, ufo: 8.5, roket: 8.5 };
const TEPI = 0.06, rnd = (a, b) => a + Math.random() * (b - a), pilih = (a) => a[(Math.random() * a.length) | 0], had = (x) => Math.max(0, Math.min(1, x));

// ---------- Punca bunyi dalam dunia ----------
/** Setiap ahli kawanan yang sedang kelihatan. */
const kawan = (...K) => () => { const o = []; K.forEach((k, q) => { if (!k?.visible) return; const m = k.instanceMatrix.array; for (let i = 0; i < k.count; i++) { const e = i * 16; if (Math.abs(m[e]) + Math.abs(m[e + 1]) + Math.abs(m[e + 2]) > 0.02) o.push({ id: `${q}-${i}`, x: m[e + 12], z: m[e + 14] }); } }); return o; };
const benda = (...G) => () => G.flat().filter((g) => g?.visible).map((g) => ({ id: g.uuid, x: g.position.x, z: g.position.z }));

/** Peraturan setiap tema. v: kuat (1 = 80% muzik), d: jarak bunyi penuh (m), maks: jarak bunyi hilang (m), tunggu: selang rawak (s).
    alas: sentiasa berbunyi; gelung: melekat pada benda terdekat; acak: suara sekali-sekala; jalan: tapak kaki; acara: apabila acara bermula; isyarat: kejadian tepat. */
const TEMA = {
  atrium({ K, sungai }, saya) {
    const S = sungai || [];
    return {
      alas: { rimba: 0.3, daun: 0.16, sungai: () => { const p = saya(); let m = 1e9; for (const q of S) m = Math.min(m, Math.hypot(q.x - p.x, q.z - p.z)); return 0.5 * Math.min(1, 9 / Math.max(m, 1)) ** 0.8; } },
      acak: [
        { dari: kawan(K.gajah), klip: ['gajah1', 'gajah2', 'gajah3', 'gajah4'], tunggu: [9, 20], awal: [1, 4], v: 1, d: 16, maks: 48 },
        { dari: kawan(K.gajah), klip: ['gajahDengkur'], tunggu: [5, 11], v: 0.6, d: 11, maks: 26 },
        { dari: kawan(K.harimau), klip: ['harimau1', 'harimau2'], tunggu: [10, 22], awal: [1, 4], v: 0.95, d: 14, maks: 40 },
        { dari: kawan(K.harimau), klip: ['harimauDengkur'], tunggu: [4, 9], v: 0.55, d: 10, maks: 24 },
        { dari: kawan(K.merak), klip: ['merak'], tunggu: [9, 20], awal: [2, 5], v: 0.8, d: 13, maks: 38 },
        { dari: kawan(K.ular), klip: ['ular'], tunggu: [4, 9], awal: [0.5, 2], v: 0.55, d: 8, maks: 20 },
        { dari: kawan(K.bangau, K.bangauAir), klip: ['bangau'], tunggu: [14, 28], v: 0.5, d: 12, maks: 40 },
        { dari: kawan(K.bayan), klip: ['bayan'], tunggu: [3, 7], awal: [0.3, 2], v: 0.6, d: 13, maks: 36 },
        { dari: kawan(K.tiung), klip: ['tiung1', 'tiung2'], tunggu: [2.5, 6], awal: [0.3, 2], v: 0.55, d: 13, maks: 36 },
        { dari: kawan(K.helang), klip: ['helang'], tunggu: [9, 18], awal: [2, 6], v: 0.6, d: 17, maks: 50 },
        { klip: ['burung1', 'burung2', 'tiung1'], tunggu: [6, 15], v: 0.35 },
      ],
      jalan: [{ dari: kawan(K.gajah), klip: ['gajahLangkah'], langkah: 1.15, v: 0.6, d: 11, maks: 26 }, { dari: kawan(K.rusa, K.harimau), klip: ['rumput1', 'rumput2', 'rumput3'], langkah: 0.8, v: 0.3, d: 8, maks: 18 }, { dari: kawan(K.arnab), klip: ['rumput2', 'rumput3'], langkah: 1.0, v: 0.2, d: 7, maks: 15, laju: 1.3 }, { dari: kawan(K.merak, K.betina), klip: ['rumput1', 'rumput3'], langkah: 0.6, v: 0.16, d: 7, maks: 14 }],
      acara: { 'merak-kembang': { klip: ['kipas'], lewat: 8, ulang: 5, n: 5, dari: kawan(K.merak), v: 0.4, d: 11, maks: 24 } },
      isyarat: { kocak: { klip: ['cebur1', 'cebur2', 'cebur3'], v: 0.5, d: 14, maks: 45 }, sembur: { klip: ['semburAir'], v: 0.7, d: 16, maks: 40, rehat: 1.5 } },
    };
  },
  semporna({ K, obj }) {
    const L = [obj.lepa0, obj.lepa1, obj.lepa2], P = [obj.perahu0, obj.perahu1], S = [obj.sampan0, obj.sampan1, obj.sampan2];
    return {
      alas: { ombak: 0.36, kecipak: 0.2, anginLaut: 0.1 },
      gelung: [{ klip: 'perahu', dari: benda(L, P), v: 0.35, d: 15, maks: 48 }, { klip: 'wau', dari: benda(obj.wau), v: 0.16, d: 45, maks: 90 }],
      acak: [
        { dari: kawan(K.camar, K.datang), klip: ['camar1', 'camar2', 'camar3'], tunggu: [2.5, 6], awal: [0.3, 2], v: 0.75, d: 14, maks: 50 },
        { dari: kawan(K.hinggap), klip: ['camar2', 'camar3'], tunggu: [8, 18], v: 0.6, d: 8, maks: 22 },
        { dari: kawan(K.lumba), klip: ['lumba'], tunggu: [3, 6], awal: [0.1, 0.8], v: 0.7, d: 20, maks: 50 },
        { dari: kawan(K.lumba), klip: ['nafasLumba'], tunggu: [0.9, 2], v: 0.45, d: 18, maks: 45 },
        { dari: kawan(K.bangau), klip: ['paruh'], tunggu: [9, 20], v: 0.35, d: 40, maks: 80 },
        { dari: benda(L, P), klip: ['layar'], tunggu: [3, 7], v: 0.5, d: 16, maks: 48 },
        { dari: benda(L, P, S), klip: ['keriut1', 'keriut2', 'keriut3'], tunggu: [5, 12], v: 0.45, d: 14, maks: 40 },
        { dari: benda(S), klip: ['dayung'], tunggu: [2.2, 2.7], v: 0.5, d: 14, maks: 40 },
        { klip: ['keriut2', 'keriut3'], tunggu: [16, 34], v: 0.18 },
      ],
      isyarat: { kocak: { klip: ['cebur1', 'cebur2', 'cebur3'], v: 0.6, d: 15, maks: 50 } },
    };
  },
  malam({ K, cuaca, tiang, tutupSalji }, saya, { pelajar, berpayung }) {
    const C = () => cuaca || {}, cerah = () => (C().hujan || 0) < 0.12, putih = () => (tutupSalji?.value || 0) > 0.35, unit = (f) => () => (pelajar?.unit || []).filter((u) => f(u) && !u.ahli[0].sorok).map((u) => { const o = u.ahli[u.giliran] || u.ahli[0]; return { id: u, x: o.x, z: o.z }; });
    const lampu = (tiang || []).map(([x, z, a], i) => ({ id: i, x: x + Math.sin(a) * 0.66, z: z + Math.cos(a) * 0.66 })), kaki = () => (pelajar?.pejalan() || []).map((o) => ({ id: o, x: o.x, z: o.z })), diri = () => [{ id: 'saya', ...saya() }];
    return {
      alas: { bandar: 0.12, cengkerik: () => 0.24 * had(((C().cerah || 0) - 0.35) * 2) * (putih() ? 0.15 : 1), hujan: () => 0.5 * (C().hujan || 0) ** 0.8, anginMalam: () => 0.1 + 0.2 * had((C().angin || 0) * 1.2), ribut: () => 0.5 * had(((C().angin || 0) - 0.3) * 1.5), salji: () => 0.3 * (C().salji || 0) },
      gelung: [{ klip: 'payung', dari: () => (berpayung() ? diri() : []), v: 0.4, d: 5, maks: 9 }, { klip: 'kelkatu', dari: () => (cerah() && !(C().salji > 0.1) ? lampu : []), v: 0.22, d: 2.2, maks: 7 }, { klip: 'basikal', dari: unit((u) => u.jenis === 'b' && u.mod === 'jalan'), v: 0.45, d: 4, maks: 17, gerak: 2 }],
      acak: [
        { dari: () => (cerah() ? kawan(K.kucing, K.rayau)() : []), klip: ['kucing1', 'kucing2', 'kucing3', 'kucing4'], tunggu: [8, 20], awal: [2, 7], v: 0.65, d: 7, maks: 24 },
        { dari: () => (cerah() ? kawan(K.tidur)() : []), klip: ['dengkur'], tunggu: [5, 8], v: 0.45, d: 2.5, maks: 7 },
        { dari: unit((u) => u.ahli.length > 1), klip: ['borak1', 'borak2', 'borak3'], tunggu: [5, 9], awal: [0.5, 3], v: 0.5, d: 4.5, maks: 20 },
        { dari: unit((u) => u.ahli.length > 1 && u.mod !== 'jalan'), klip: ['gelak1', 'gelak2'], tunggu: [14, 34], v: 0.45, d: 5, maks: 20 },
        { dari: unit((u) => u.jenis === 'b' && u.mod === 'jalan'), klip: ['loceng'], tunggu: [9, 22], v: 0.5, d: 6, maks: 24 },
      ],
      jalan: [{ dari: kaki, klip: () => (putih() ? ['tapakSalji1', 'tapakSalji2', 'tapakSalji3'] : ['tapak1', 'tapak2', 'tapak3']), langkah: 0.72, v: 0.24, d: 3.5, maks: 13 }, { dari: () => (putih() ? diri() : []), klip: ['tapakSalji1', 'tapakSalji2', 'tapakSalji3'], langkah: 0.7, v: 0.4, d: 5, maks: 9 }],
      acara: { 'kapal-terbang': { klip: ['kapal'], lewat: 8.5, v: 0.5 } },
      isyarat: { api: { klip: ['bungaApi1', 'bungaApi2', 'bungaApi3'], v: 0.65, d: 80, maks: 200, lewat: 0.22 }, siul: { klip: ['siul'], v: 0.22, d: 80, maks: 200 }, guruh: { klip: ['guruh1', 'guruh2', 'guruh3'], v: 1, lewat: 0.9 } },
    };
  },
  terumbu({ K }) {
    return {
      alas: { bawahLaut: 0.36 },
      acak: [
        { dari: kawan(K.paus), klip: ['paus1', 'paus2', 'paus3'], tunggu: [9, 16], awal: [0.5, 3], v: 0.95, d: 26, maks: 75 },
        { dari: kawan(K.sirip), klip: ['pausSirip'], tunggu: [10, 16], awal: [0.5, 3], v: 0.95, d: 28, maks: 75 },
        { dari: kawan(K.jerung, K.tukul), klip: ['jerung'], tunggu: [4, 8], awal: [0.5, 2], v: 0.6, d: 14, maks: 32 },
        { dari: kawan(K.penyu, K.rehat, K.pari), klip: ['kayuh'], tunggu: [2.6, 5], v: 0.4, d: 11, maks: 24 },
        { dari: kawan(K.tuna, K.bola), klip: ['kawanIkan'], tunggu: [2, 4], v: 0.5, d: 14, maks: 30 },
        { dari: kawan(K.kakap, K.tongkol), klip: ['kawanIkan'], tunggu: [4, 8], v: 0.3, d: 12, maks: 26 },
        { dari: kawan(K.sotong), klip: ['jet'], tunggu: [1.6, 4], v: 0.4, d: 11, maks: 24 },
        { dari: kawan(K.kurita), klip: ['jet', 'gelembung2'], tunggu: [6, 13], v: 0.35, d: 9, maks: 20 },
        { dari: kawan(K.kecil, K.karangI, K.badut), klip: ['gigit'], tunggu: [5, 11], v: 0.3, d: 8, maks: 18 },
        { dari: kawan(K.ketam), klip: ['ketam'], tunggu: [5, 11], v: 0.35, d: 5, maks: 14 },
        { dari: kawan(K.obor), klip: ['obor'], tunggu: [10, 22], v: 0.25, d: 11, maks: 24 },
        { dari: kawan(K.selam), klip: ['selam'], tunggu: [5, 6.2], awal: [0.2, 1], v: 0.75, d: 11, maks: 28 },
        { klip: ['gelembung', 'gelembung2'], tunggu: [3, 8], v: 0.35 },
      ],
    };
  },
  orbit({ K, obj }) {
    return {
      alas: { stesen: 0.34 },
      gelung: [{ klip: 'dron', dari: benda(obj.dron || []), v: 0.26, d: 2.6, maks: 12 }, { klip: 'ufo', dari: benda(obj.pt), v: 0.6, d: 16, maks: 90 }, { klip: 'roket', dari: benda(obj.ua), v: 0.6, d: 74, maks: 170, gerak: 2.5 }],
      acak: [
        { klip: ['konsol1', 'konsol2', 'konsol3'], tunggu: [5, 13], v: 0.24 },
        { dari: benda(obj.dron || []), klip: ['imbas'], tunggu: [7, 15], v: 0.3, d: 4, maks: 13 },
        { dari: benda(obj.lengan), klip: ['servo'], tunggu: [5, 11], v: 0.45, d: 9, maks: 27 },
        { dari: benda(obj.ak), klip: ['radio'], tunggu: [7, 13], awal: [0.5, 2], v: 0.5, d: 17, maks: 60 },
        { dari: benda(obj.w1), klip: ['kimpal'], tunggu: [3.2, 3.8], awal: [9, 10], v: 0.45, d: 80, maks: 130 },
        { dari: benda(obj.st), klip: ['satelit'], tunggu: [5, 10], awal: [0.5, 2], v: 0.4, d: 38, maks: 90 },
      ],
      acara: { 'hujan-meteor': { klip: ['meteor'], ulang: 4.5, n: 3, v: 0.65 }, 'tahi-bintang': { klip: ['tahiBintang'], v: 0.6 }, galaksi: { klip: ['galaksi'], ulang: 18, n: 2, lewat: 2, v: 0.4 }, supernova: { klip: ['supernova'], v: 0.95 }, aurora: { klip: ['aurora'], ulang: 12, n: 3, lewat: 1, v: 0.35 }, asteroid: { klip: ['asteroid'], ulang: 8, n: 3, lewat: 6, v: 0.6 } },
    };
  },
};
const senaraiKlip = (p) => { const a = new Set(Object.keys(p.alas || {})), t = (k) => (typeof k === 'function' ? ['tapak1', 'tapak2', 'tapak3', 'tapakSalji1', 'tapakSalji2', 'tapakSalji3'] : [k].flat()).forEach((x) => a.add(x)); for (const q of [...(p.gelung || []), ...(p.acak || []), ...(p.jalan || []), ...Object.values(p.acara || {}), ...Object.values(p.isyarat || {})]) t(q.klip); return [...a]; };

/** saya: () => {x, z}; pandang: () => yaw kamera; pilihan: { pelajar, berpayung } */
export function kesan(gaya, alam, saya, pandang, pilihan = {}) {
  const A = { ...alam, K: alam?.K || {}, obj: alam?.obj || {} }, P = TEMA[gaya]?.(A, saya, { berpayung: () => false, ...pilihan }) || {}, buf = new Map(), alas = new Map(), acaraKini = {}, jejak = new Map(), bilang = {};
  const paras = NISBAH * KUAT_LAGU * 10 ** (((LUFS_LAGU[gaya] ?? -15) - LUFS_KLIP) / 20);
  const aktif = new Set(); let ctx = null, bas = null, keluar = null, hidup = true, suara = 0, tunda = 0, masa = 0, ganti = null, t2 = 0;
  const jarak = (q, p) => Math.hypot(q.x - p.x, q.z - p.z), lemah = (j, d, maks) => (j >= maks ? 0 : Math.min(1, d / Math.max(j, 0.1)) * had((maks - j) / (maks * 0.25)));
  const pan = (q, p) => { const y = pandang(), dx = q.x - p.x, dz = q.z - p.z, j = Math.hypot(dx, dz) || 1; return 0.75 * (dx * Math.cos(y) - dz * Math.sin(y)) / j * had(j / 2); };
  const dekat = (Q, p) => { let b = null, m = 1e9; for (const q of Q) { const j = jarak(q, p); if (j < m) { m = j; b = q; } } return b && [b, m]; };

  async function muat() {
    const n = senaraiKlip(P), utama = Object.keys(P.alas || {}); let gagal = 0;
    const satu = async (k) => { try { const r = await fetch(new URL(`../audio/kesan/${k}.mp3`, import.meta.url)); if (!r.ok) throw new Error(r.status); const b = await r.arrayBuffer(); buf.set(k, await new Promise((ya, x) => ctx.decodeAudioData(b, ya, x))); if (utama.includes(k)) mulaAlas(k); } catch { gagal++; } };
    const q = [...utama, ...n.filter((k) => !utama.includes(k))]; await Promise.all(Array.from({ length: 4 }, async () => { while (q.length && hidup) await satu(q.shift()); }));
    if (gagal && !buf.size && hidup && !ganti) ganti = suasana(gaya, () => alam?.cuaca);      // luar talian: bunyi sintesis asal
  }
  function sumber(k, gelung) { const s = ctx.createBufferSource(), b = buf.get(k); s.buffer = b; if (gelung) { s.loop = true; s.loopStart = TEPI; s.loopEnd = Math.min(b.duration, TEPI + GELUNG[k]); } return s; }
  function rangkai(s) { const g = ctx.createGain(); g.gain.value = 0; let n = s.connect(g), p = null; if (ctx.createStereoPanner) { p = ctx.createStereoPanner(); n = n.connect(p); } n.connect(bas); return { s, g, p }; }
  function mulaAlas(k) { const r = rangkai(sumber(k, true)); r.s.start(0, TEPI + Math.random() * GELUNG[k] * 0.9); alas.set(k, r); }
  /** Imbangan: semua klip sama kuat, jadi jumlah kuasa bunyi serentak = jumlah v². Apabila melebihi 1, semuanya direndahkan supaya campuran kekal di bawah 80% muzik. */
  function imbang(s = 0.12) {
    let j = 0; for (const r of alas.values()) j += (r.v || 0) ** 2; for (const r of P.gelung || []) if (r.nod) j += (r.v2 || 0) ** 2; for (const a of aktif) j += a.v ** 2;
    bas.gain.setTargetAtTime(1 / Math.sqrt(Math.max(1, j)), ctx.currentTime, s);
  }
  /** Main satu klip. q: punca dalam dunia (null = seluruh persekitaran). */
  function main(klip, { v = 1, d = 10, maks = 30, lewat = 0, langkah: kaki = 0 }, q = null) {
    const ada = (typeof klip === 'function' ? klip() : klip).filter((k) => buf.has(k)); if (!ada.length || !ctx || ctx.state !== 'running' || suara >= (kaki ? HAD_SUARA - 4 : HAD_SUARA)) return false;
    const p = saya(), a = q ? lemah(jarak(q, p), d, maks) : 1; if (v * a < 0.02) return false;
    const k = pilih(ada), r = rangkai(sumber(k)); r.s.playbackRate.value = rnd(0.95, 1.06); r.g.gain.value = v * a * rnd(0.88, 1); if (r.p) r.p.pan.value = q ? pan(q, p) : rnd(-0.6, 0.6);
    const tanda = { v: v * a }; aktif.add(tanda); imbang(0.02); suara++; bilang[k] = (bilang[k] || 0) + 1; r.s.onended = () => { suara--; aktif.delete(tanda); r.g.disconnect(); r.p?.disconnect(); }; r.s.start(ctx.currentTime + lewat); return true;
  }
  for (const r of P.acak || []) r.baki = rnd(...(r.awal || [r.tunggu[0] * 0.3, r.tunggu[1]]));

  function langkah(dt) {
    masa += dt; const p = saya(), t = ctx.currentTime;
    for (const [k, r] of alas) { const v = P.alas[k]; r.v = typeof v === 'function' ? v() : v; r.g.gain.setTargetAtTime(r.v, t, 0.8); }
    for (const r of P.gelung || []) {
      const c = dekat(r.dari(), p), a = c ? lemah(c[1], r.d, r.maks) : 0; let g = 1;
      if (r.gerak && c) { const l = r.akhir; r.laju = l && l.id === c[0].id ? (r.laju || 0) * 0.7 + 0.3 * jarak(c[0], l) / dt : 0; r.akhir = c[0]; g = had(r.laju / r.gerak); }
      const v = r.v2 = r.v * a * g;
      if (!r.nod && v > 0.01 && buf.has(r.klip)) { r.nod = rangkai(sumber(r.klip, true)); r.nod.s.start(0, TEPI + Math.random() * GELUNG[r.klip] * 0.9); bilang[r.klip] = (bilang[r.klip] || 0) + 1; }
      if (r.nod) { r.nod.g.gain.setTargetAtTime(v, t, 0.25); if (c && r.nod.p) r.nod.p.pan.setTargetAtTime(pan(c[0], p), t, 0.15); r.senyap = v > 0.005 ? 0 : (r.senyap || 0) + dt; if (r.senyap > 2) { const n = r.nod; r.nod = null; n.s.stop(); n.g.disconnect(); n.p?.disconnect(); } }
    }
    imbang();
    for (const r of P.acak || []) {
      const Q = r.dari ? r.dari().filter((q) => jarak(q, p) < r.maks) : null; if (Q && !Q.length) continue;      // masa menunggu berjalan hanya apabila puncanya ada
      if ((r.baki -= dt) > 0) continue; const q = Q ? (Math.random() < 0.6 ? dekat(Q, p)[0] : pilih(Q)) : null; r.baki = main(r.klip, r, q) ? rnd(...r.tunggu) : rnd(0.6, 1.4);
    }
    (P.jalan || []).forEach((r, i) => { for (const q of r.dari()) { if (jarak(q, p) > r.maks) continue; let J = jejak.get(i); if (!J) jejak.set(i, J = new Map()); const l = J.get(q.id); if (!l) { J.set(q.id, { x: q.x, z: q.z, m: rnd(0, r.langkah), t: masa }); continue; } const g = Math.hypot(q.x - l.x, q.z - l.z); l.x = q.x; l.z = q.z; const sah = masa - l.t < dt * 2.5; l.t = masa; if (!sah || g > 2 || g / dt < (r.laju || 0.15)) continue; if ((l.m += g) > r.langkah) { l.m = 0; main(r.klip, r, q); } } });
    if (P.acara && (t2 += dt) > 0.4) {
      t2 = 0; const S = {}; for (const [n, ada, k] of alam.senarai?.() || []) S[n] = ada ? k : null;
      for (const n in P.acara) { const r = P.acara[n], c = acaraKini[n], k = S[n]; if (k == null) { acaraKini[n] = null; continue; } const e = c || (acaraKini[n] = { n: 0, bila: r.lewat || 0 }); if (e.n < (r.n || 1) && k >= e.bila) { const D = r.dari && dekat(r.dari(), p); if (k > e.bila + 6 && !r.ulang) { e.n = 9; continue; } if (main(r.klip, { ...r, lewat: 0 }, D ? D[0] : null)) { e.n++; e.bila = k + (r.ulang || 99); } } }
    }
  }
  const rehat = {};
  const dengar = (nama, x, z, k) => { const r = P.isyarat?.[nama]; if (!r || !ctx || document.hidden || !hidup || (rehat[nama] || 0) > masa) return; if (main(r.klip, { ...r, v: r.v * k }, r.d ? { x, z } : null)) rehat[nama] = masa + (r.rehat ?? 0.2); };
  const kuat = (v, s) => keluar && keluar.gain.setTargetAtTime(v, ctx.currentTime, s);
  bilaAudioSedia((c, induk) => {
    ctx = c; bas = ctx.createGain(); keluar = ctx.createGain(); keluar.gain.value = 0.0001;
    // Penghad: beberapa bunyi serentak tidak melepasi paras yang ditetapkan. Gandaan automatik pemampat (0.6 x 5.7 dB) dibatalkan oleh b.
    const h = ctx.createDynamicsCompressor(), b = ctx.createGain(); h.threshold.value = -6; h.knee.value = 0; h.ratio.value = 20; h.attack.value = 0.002; h.release.value = 0.16; b.gain.value = 10 ** (-0.6 * 5.7 / 20);
    bas.connect(h).connect(b).connect(keluar).connect(induk); isyarat.dengar = dengar; if (hidup) kuat(paras, 1.2); muat();
  });
  document.addEventListener('visibilitychange', () => { if (hidup) kuat(document.hidden ? 0 : paras, 0.2); });
  const api = {
    kemas(dt) { if (!ctx || ctx.state !== 'running' || !hidup || document.hidden) return; tunda += Math.min(dt, 0.25); if (tunda < 0.1) return; const d = tunda; tunda = 0; langkah(d); },
    pudar() { hidup = false; ganti?.pudar(); kuat(0.0001, 0.3); }, sambung() { hidup = true; ganti?.sambung(); kuat(paras, 0.6); },
    /** Untuk ujian (tiada data peribadi). */
    keadaan: () => ({ klip: buf.size, jumlah: senaraiKlip(P).length, suara, paras: +paras.toFixed(3), bilang: { ...bilang }, alas: [...alas].map(([k, r]) => [k, +r.g.gain.value.toFixed(3)]), ganti: !!ganti }), nod: () => keluar, main: (k, o = {}, q = null) => main([k], o, q),
  };
  addEventListener('pageshow', (e) => { if (e.persisted) api.sambung(); });
  return api;
}
