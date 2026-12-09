// Kesan bunyi lobi (disintesis dengan Web Audio, tiada fail audio dimuat turun).
// Pelayar hanya membenarkan bunyi selepas interaksi pertama (ketik / kekunci); sebelum itu semuanya senyap.
const KUNCI = 'sekolah-maya-bunyi';
let ctx = null, induk = null, dengung = null, senyap = localStorage.getItem(KUNCI) === 'mati';

function sedia() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    induk = ctx.createGain(); induk.gain.value = senyap ? 0 : 0.55; induk.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, sedia, { capture: true, passive: true });
const sedang = () => ctx && ctx.state === 'running' && !senyap;

/** Satu nada dengan sampul serangan/lepas; frekuensi meluncur dari f0 ke f1. */
function nada(f0, f1, ms, { jenis = 'sine', vol = 0.25, lewat = 0 } = {}) {
  if (!sedang()) return;
  const t = ctx.currentTime + lewat / 1000, d = ms / 1000;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = jenis; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, d / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(induk); o.start(t); o.stop(t + d + 0.02);
}

let hingarBuf = null;
/** Hingar ditapis (desiran) dengan frekuensi penapis meluncur. */
function desir(f0, f1, ms, { vol = 0.2, lewat = 0, q = 1.2 } = {}) {
  if (!sedang()) return;
  if (!hingarBuf) {
    hingarBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = hingarBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ctx.currentTime + lewat / 1000, d = ms / 1000;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = hingarBuf; s.loop = true;
  f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + d * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f).connect(g).connect(induk); s.start(t); s.stop(t + d + 0.02);
}

export const bunyi = {
  /** Masuk ke bulatan portal: kilauan naik */
  zon() { desir(400, 3200, 500, { vol: 0.18 }); [523, 659, 784, 1047].forEach((f, i) => nada(f, f * 1.01, 260, { vol: 0.09, lewat: i * 55, jenis: 'triangle' })); },
  /** Jam diangkat */
  jam() { desir(250, 1400, 380, { vol: 0.14, q: 0.8 }); nada(220, 440, 300, { vol: 0.08, jenis: 'triangle' }); },
  /** Muka jam dizum / paparan portal muncul */
  zum() { nada(660, 1320, 160, { vol: 0.12 }); nada(1320, 1320, 140, { vol: 0.08, lewat: 120 }); },
  /** Tuding atau fokus pada butang */
  tik() { nada(1800, 1500, 45, { vol: 0.05, jenis: 'square' }); },
  /** Masuk bilik: ding sahkan + warp */
  masuk() {
    nada(784, 784, 120, { vol: 0.12, jenis: 'triangle' }); nada(1175, 1175, 220, { vol: 0.12, jenis: 'triangle', lewat: 90 });
    desir(200, 4000, 1100, { vol: 0.22, lewat: 150, q: 0.7 }); nada(110, 880, 1100, { vol: 0.1, jenis: 'sawtooth', lewat: 150 });
  },
  /** Batal: dua nada menurun + desiran turun */
  batal() { nada(660, 640, 110, { vol: 0.1, jenis: 'triangle' }); nada(440, 420, 160, { vol: 0.1, jenis: 'triangle', lewat: 100 }); desir(1400, 300, 380, { vol: 0.08, lewat: 60 }); },
  /** Dengung portal ikut jarak (0 = senyap, 1 = di dalam portal) */
  dengung(tahap) {
    if (!ctx || ctx.state !== 'running') return;
    if (!dengung) {
      const g = ctx.createGain(); g.gain.value = 0;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
      for (const [hz, jenis] of [[55, 'sawtooth'], [82.4, 'sine'], [110.6, 'triangle']]) { const o = ctx.createOscillator(); o.type = jenis; o.frequency.value = hz; o.connect(f); o.start(); }
      f.connect(g).connect(induk); dengung = g;
    }
    dengung.gain.setTargetAtTime(senyap ? 0 : Math.max(0, Math.min(1, tahap)) * 0.12, ctx.currentTime, 0.15);
  },
  senyap: () => senyap,
  togol() {
    senyap = !senyap;
    localStorage.setItem(KUNCI, senyap ? 'mati' : 'hidup');
    if (sedia()) induk.gain.setTargetAtTime(senyap ? 0 : 0.55, ctx.currentTime, 0.05);
    return senyap;
  },
};
