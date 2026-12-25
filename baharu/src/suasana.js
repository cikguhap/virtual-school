// Bunyi suasana setiap gaya, dijana dengan Web Audio (tiada fail audio). Kelantangan ikut butang bunyi tiga keadaan.
import { bilaAudioSedia } from '../../src/bunyi.js';

const KUAT = 0.4;   // perlahan sedikit supaya muzik latar jelas

export function suasana(gaya, cuaca = () => null) {
  let ctx = null, bas = null, hidup = true, pemasa = 0;
  const hingar = () => {      // hingar lembut (lebih banyak nada rendah), 6 saat, disambung tanpa klik
    const n = ctx.sampleRate * 6, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let y = 0;
    for (let i = 0; i < n; i++) { y = 0.97 * y + 0.03 * (Math.random() * 2 - 1); d[i] = y * 5; }
    const k = ctx.sampleRate * 0.4 | 0; for (let i = 0; i < k; i++) { const u = i / k; d[i] = d[i] * u + d[n - k + i] * (1 - u); }
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = 6 - 0.4; return s;
  };
  const lapis = (jenis, f, kuat, q = 0.7) => { const s = hingar(), p = ctx.createBiquadFilter(), g = ctx.createGain(); p.type = jenis; p.frequency.value = f; p.Q.value = q; g.gain.value = kuat; s.connect(p).connect(g).connect(bas); s.start(0, Math.random() * 4); return { p, g }; };
  const alun = (param, hz, dalam) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hz; g.gain.value = dalam; o.connect(g).connect(param); o.start(); };
  const nada = (f0, f1, d, kuat, lewat = 0, pan = 0) => { const t = ctx.currentTime + lewat, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kuat, t + d * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + d); let h = o.connect(g); if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; h = h.connect(p); } h.connect(bas); o.start(t); o.stop(t + d + 0.02); };
  const ulang = (min, maks, f) => { const lagi = () => { pemasa = setTimeout(() => { if (hidup && !document.hidden && ctx.state === 'running') f(); if (hidup) lagi(); }, min + Math.random() * (maks - min)); }; lagi(); };
  const R = Math.random;
  const JENIS = {
    semporna() { const a = lapis('lowpass', 420, 0.3), b = lapis('bandpass', 1500, 0.1, 0.4); alun(a.g.gain, 0.085, 0.17); alun(b.g.gain, 0.085, 0.075); alun(b.g.gain, 0.13, 0.025); alun(a.p.frequency, 0.06, 140); },
    malam() {      // hujan, angin dan cengkerik mengikut cuaca semasa
      const h = [lapis('highpass', 1800, 0, 0.3), lapis('bandpass', 600, 0, 0.4)], a = lapis('bandpass', 380, 0, 0.6); alun(a.p.frequency, 0.13, 150);
      setInterval(() => { const c = cuaca(); if (!c || ctx.state !== 'running') return; h[0].g.gain.setTargetAtTime(0.42 * c.hujan, ctx.currentTime, 0.6); h[1].g.gain.setTargetAtTime(0.14 * c.hujan, ctx.currentTime, 0.6); a.g.gain.setTargetAtTime(0.5 * Math.max(0, c.angin - 0.15) + 0.03, ctx.currentTime, 0.8); }, 400);
      ulang(500, 1900, () => { if ((cuaca()?.cerah ?? 0) < 0.6) return; const f = 4100 + R() * 500, p = R() * 1.6 - 0.8; for (let i = 0; i < 4; i++) nada(f, f * 1.01, 0.05, 0.007, i * 0.075, p); });
      ulang(120, 700, () => { if ((cuaca()?.hujan ?? 1) < 0.3) return; const f = 1300 + R() * 1500; nada(f, f * 0.55, 0.05, 0.018 + R() * 0.02, 0, R() * 1.6 - 0.8); }); },
    terumbu() { const a = lapis('lowpass', 190, 0.55); alun(a.g.gain, 0.05, 0.16); ulang(900, 3600, () => { const n = 3 + (R() * 6 | 0), p = R() * 1.4 - 0.7; for (let i = 0; i < n; i++) { const f = 260 + R() * 420; nada(f, f * 2.1, 0.07 + R() * 0.06, 0.035, i * (0.05 + R() * 0.07), p); } }); },
    atrium() { const a = lapis('bandpass', 480, 0.12, 0.3); alun(a.g.gain, 0.07, 0.05); ulang(2600, 7500, () => { const n = 2 + (R() * 4 | 0), f = 2600 + R() * 1500, p = R() * 1.6 - 0.8; for (let i = 0; i < n; i++) nada(f * (1 + R() * 0.12), f * (0.86 + R() * 0.3), 0.07 + R() * 0.07, 0.014, i * 0.13, p); }); },
    orbit() { const a = lapis('lowpass', 260, 0.3); alun(a.g.gain, 0.04, 0.06); lapis('bandpass', 1100, 0.045, 0.5); for (const [f, k] of [[58, 0.05], [87.3, 0.022]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.value = k; o.connect(g).connect(bas); o.start(); } },
  };
  const kuat = (v, s) => bas && bas.gain.setTargetAtTime(v, ctx.currentTime, s);
  bilaAudioSedia((c, induk) => { if (!hidup || !JENIS[gaya]) return; ctx = c; bas = ctx.createGain(); bas.gain.value = 0.0001; bas.connect(induk); JENIS[gaya](); kuat(KUAT, 1.2); });
  document.addEventListener('visibilitychange', () => { if (hidup) kuat(document.hidden ? 0 : KUAT, 0.2); });
  return { pudar() { hidup = false; clearTimeout(pemasa); kuat(0.0001, 0.3); }, sambung() { hidup = true; kuat(KUAT, 0.6); } };
}
