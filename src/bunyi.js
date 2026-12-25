// Kesan bunyi lobi (disintesis dengan Web Audio, tiada fail audio dimuat turun), gaya enjin bunyi Bilik e-RPH.
// Pelayar hanya membenarkan bunyi selepas interaksi pertama (ketik / kekunci); sebelum itu semuanya senyap.
// Tiga keadaan, dikongsi dengan semua bilik melalui localStorage 'sekolah-maya-bunyi': 0 senyap, 1 perlahan, 2 hidup.
// Bunyi tidak bergantung pada kualiti grafik (berfungsi dalam mod kualiti rendah).
const KUNCI = 'sekolah-maya-bunyi';
const KUAT = [0, 0.2, 0.5];
export const NAMA_MOD = ['Bunyi: senyap', 'Bunyi: perlahan', 'Bunyi: hidup'];
export const IKON_MOD = ['🔇', '🔉', '🔊'];

function bacaMod() {
  let v = null;
  try { v = localStorage.getItem(KUNCI); } catch { /* storan disekat */ }
  if (v === 'mati') return 0;            // nilai lama (lobi 2.1)
  if (v === 'hidup' || v === null) return 2;
  const n = parseInt(v, 10);
  return n === 0 || n === 1 || n === 2 ? n : 2;
}
let mod = bacaMod();
let ctx = null, induk = null, dengung = null, hingarBuf = null;
// Pendengar yang menunggu audio dibuka (muzik latar): dipanggil sekali apabila AudioContext berjalan
const pendengar = [];
function maklum() { if (ctx && ctx.state === 'running') for (const f of pendengar.splice(0)) f(ctx, induk); }
export function bilaAudioSedia(f) { pendengar.push(f); maklum(); }

function sedia() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    induk = ctx.createGain(); induk.gain.value = KUAT[mod]; induk.connect(ctx.destination);
    ctx.addEventListener?.('statechange', maklum);
  }
  if (ctx.state === 'suspended') ctx.resume().then(maklum, () => {}); else maklum();
  return ctx;
}
for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, sedia, { capture: true, passive: true });
const sedang = () => ctx && ctx.state === 'running' && mod > 0;

/** Satu nada dengan sampul serangan/lepas; frekuensi meluncur dari f0 ke f1. */
function nada(f0, f1, ms, { jenis = 'sine', vol = 0.25, lewat = 0 } = {}) {
  if (!sedang()) return;
  const t = ctx.currentTime + lewat / 1000, d = ms / 1000;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = jenis; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, d / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(induk); o.start(t); o.stop(t + d + 0.02);
}

/** Hingar ditapis (desiran) dengan frekuensi penapis meluncur. */
function desir(f0, f1, ms, { vol = 0.2, lewat = 0, q = 1.2, jenis = 'bandpass', serang = 0.3 } = {}) {
  if (!sedang()) return;
  if (!hingarBuf) {
    hingarBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = hingarBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ctx.currentTime + lewat / 1000, d = ms / 1000;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = hingarBuf; s.loop = true;
  f.type = jenis; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.max(0.003, d * serang)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f).connect(g).connect(induk); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02);
}
export const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);

export const bunyi = {
  // ---------- Portal dan jam ----------
  /** Masuk ke bulatan portal: kilauan naik */
  zon() { desir(400, 3200, 500, { vol: 0.18 }); [523, 659, 784, 1047].forEach((f, i) => nada(f, f * 1.01, 260, { vol: 0.09, lewat: i * 55, jenis: 'triangle' })); },
  /** Jam diangkat / dibuka */
  jam() { desir(250, 1400, 380, { vol: 0.14, q: 0.8 }); nada(220, 440, 300, { vol: 0.08, jenis: 'triangle' }); },
  /** Muka jam dizum / paparan portal muncul */
  zum() { nada(660, 1320, 160, { vol: 0.12 }); nada(1320, 1320, 140, { vol: 0.08, lewat: 120 }); },
  /** Jam diturunkan / ditutup */
  jamTutup() { desir(1400, 260, 340, { vol: 0.11, q: 0.8 }); nada(440, 220, 260, { vol: 0.07, jenis: 'triangle' }); },
  /** Tuding atau fokus pada butang */
  tik() { nada(1800, 1500, 45, { vol: 0.05, jenis: 'square' }); },
  /** Tekan butang biasa (gaya klik e-RPH) */
  klik() { nada(1500, 900, 60, { vol: 0.09 }); },
  /** Pilih satu item (bilik dalam jam, tingkatan, pilihan watak) */
  pilih() { nada(hz(84), hz(84), 70, { vol: 0.08, jenis: 'triangle' }); nada(hz(91), hz(91), 110, { vol: 0.07, jenis: 'triangle', lewat: 60 }); },
  /** Masuk bilik: ding sahkan + warp */
  masuk() {
    nada(784, 784, 120, { vol: 0.12, jenis: 'triangle' }); nada(1175, 1175, 220, { vol: 0.12, jenis: 'triangle', lewat: 90 });
    desir(200, 4000, 1100, { vol: 0.22, lewat: 150, q: 0.7 }); nada(110, 880, 1100, { vol: 0.1, jenis: 'sawtooth', lewat: 150 });
  },
  /** Batal: dua nada menurun + desiran turun */
  batal() { nada(660, 640, 110, { vol: 0.1, jenis: 'triangle' }); nada(440, 420, 160, { vol: 0.1, jenis: 'triangle', lewat: 100 }); desir(1400, 300, 380, { vol: 0.08, lewat: 60 }); },
  /** Gerbang berkunci / tiada akses: klak logam + dua dengung rendah */
  kunci() {
    desir(2600, 1800, 60, { vol: 0.14, q: 3, serang: 0.05 });
    nada(196, 185, 150, { vol: 0.09, jenis: 'square', lewat: 40 }); nada(147, 139, 260, { vol: 0.1, jenis: 'square', lewat: 210 });
  },
  /** Kesan lenyap hologram: kilauan menurun + desiran larut */
  lenyap() {
    [96, 91, 88, 84, 79, 76].forEach((n, i) => nada(hz(n), hz(n) * 0.98, 180, { vol: 0.06, jenis: 'triangle', lewat: i * 70 }));
    desir(5200, 500, 900, { vol: 0.16, q: 0.9, serang: 0.15 }); nada(880, 110, 900, { vol: 0.06, jenis: 'sawtooth' });
  },

  // ---------- Panel, butang, lobi ----------
  /** Panel / dialog dibuka */
  buka() { nada(hz(76), hz(76), 120, { vol: 0.07 }); nada(hz(83), hz(83), 200, { vol: 0.07, lewat: 80 }); desir(900, 2600, 180, { vol: 0.05 }); },
  /** Panel / dialog ditutup */
  tutup() { nada(hz(83), hz(83), 100, { vol: 0.06 }); nada(hz(76), hz(76), 160, { vol: 0.06, lewat: 70 }); desir(2600, 800, 160, { vol: 0.04 }); },
  /** Simpan (watak, tetapan) */
  simpan() { [72, 76, 79].forEach((n, i) => nada(hz(n), hz(n), 200, { vol: 0.07, jenis: 'triangle', lewat: i * 70 })); },
  /** Langkah kaki ikut jenis lantai (gaya e-RPH): 'jubin' atau 'permaidani' */
  langkah(lantai = 'jubin') {
    if (lantai === 'permaidani') { desir(500 + Math.random() * 150, 300, 110, { vol: 0.13, jenis: 'lowpass', q: 0.6, serang: 0.08 }); nada(80 + Math.random() * 10, 55, 70, { vol: 0.04 }); }
    else { desir(1600 + Math.random() * 300, 1200, 60, { vol: 0.1, jenis: 'lowpass', q: 0.7, serang: 0.05 }); nada(140 + Math.random() * 12, 60, 70, { vol: 0.05 }); }
  },
  /** Mendekati meja peta hologram: kilauan lembut */
  peta() { [79, 86, 91, 98].forEach((n, i) => nada(hz(n), hz(n), 600, { vol: 0.035, lewat: i * 90 })); desir(3000, 6000, 700, { vol: 0.04, q: 2 }); },
  /** Tukar kualiti grafik */
  kualiti(rendah) { nada(rendah ? 880 : 440, rendah ? 440 : 880, 160, { vol: 0.08, jenis: 'triangle' }); },
  /** Log masuk berjaya: arpeggio naik */
  berjaya() { [72, 76, 79, 84].forEach((n, i) => nada(hz(n), hz(n), 420, { vol: 0.07, jenis: 'triangle', lewat: i * 110 })); },
  /** Log masuk gagal: buzz pendek */
  gagal() { nada(180, 150, 200, { vol: 0.06, jenis: 'square' }); nada(150, 120, 220, { vol: 0.06, jenis: 'square', lewat: 180 }); },

  /** Dengung portal ikut jarak (0 = senyap, 1 = di dalam portal) */
  dengung(tahap) {
    if (!ctx || ctx.state !== 'running') return;
    if (!dengung) {
      const g = ctx.createGain(); g.gain.value = 0;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
      for (const [f0, jenis] of [[55, 'sawtooth'], [82.4, 'sine'], [110.6, 'triangle']]) { const o = ctx.createOscillator(); o.type = jenis; o.frequency.value = f0; o.connect(f); o.start(); }
      f.connect(g).connect(induk); dengung = g;
    }
    dengung.gain.setTargetAtTime(Math.max(0, Math.min(1, tahap)) * 0.12, ctx.currentTime, 0.15);
  },

  // ---------- Keadaan ----------
  mod: () => mod,
  /** Cuba buka audio tanpa menunggu sentuhan (berjaya jika pelayar sudah membenarkan). */
  cuba() { sedia(); },
  /** Kitar hidup -> perlahan -> senyap -> hidup; pulangkan keadaan baharu. */
  kitar() {
    mod = (mod + 2) % 3;
    try { localStorage.setItem(KUNCI, String(mod)); } catch { /* storan disekat */ }
    if (sedia()) induk.gain.setTargetAtTime(KUAT[mod], ctx.currentTime, 0.05);
    return mod;
  },
};

// Tab lain (atau bilik) menukar keadaan bunyi
addEventListener('storage', (e) => {
  if (e.key !== KUNCI) return;
  mod = bacaMod();
  if (ctx) induk.gain.setTargetAtTime(KUAT[mod], ctx.currentTime, 0.05);
});
