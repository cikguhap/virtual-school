// Muzik latar lobi Sekolah Maya: gubahan asal yang dijana terus dengan Web Audio (tiada fail lagu, bebas hak cipta).
// Ambien tenang dalam D major, 76 BPM: pad akord lembut, arpeggio petik dengan gema, bes dan loceng.
// Kitaran 8 bar (4 akord x 2 bar); setiap kitaran mempunyai corak arpeggio dan bahagian berbeza (A: ringan,
// B: bes berdenyut + loceng), jadi pengulangan ketara hanya selepas kira-kira 2 minit.
// Kelantangan ikut butang bunyi lobi (hidup / perlahan / senyap) kerana disambung ke bas induk bunyi.js.
// Bermula selepas sentuhan pertama (syarat pelayar). pudar(): menurun perlahan semasa masuk bilik.
import { bilaAudioSedia, bunyi, hz } from './bunyi.js';

const BPM = 76, KETUK = 60 / BPM, LANGKAH = KETUK / 2;    // satu langkah = not kuaver
const KUAT_MUZIK = 0.34;
// Akord (nombor MIDI): Dmaj9, Bm7(add11), Gmaj7(#11), A(sus2 -> 6)
const AKORD = [
  { bes: 38, pad: [62, 66, 69, 73], arp: [69, 73, 74, 76, 78, 81] },
  { bes: 35, pad: [62, 66, 69, 71], arp: [66, 69, 71, 74, 76, 78] },
  { bes: 31, pad: [62, 66, 67, 71], arp: [67, 71, 73, 74, 78, 79] },
  { bes: 33, pad: [61, 64, 66, 69], arp: [64, 66, 69, 71, 73, 76] },
];
const LANGKAH_AKORD = 16;               // 2 bar x 8 kuaver
const LANGKAH_KITARAN = LANGKAH_AKORD * AKORD.length;

function rawak(biji) {
  return () => { biji = (biji + 0x6D2B79F5) | 0; let t = Math.imul(biji ^ (biji >>> 15), 1 | biji); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

let ctx = null, bas = null, gema = null, pemasa = 0, langkah = 0, masaLangkah = 0, hidup = false, dipudar = false, nota = 0;
let padSegera = false, modLama = -1;   // mula semula di tengah akord (mula / nyahsenyap): pad dimainkan serta-merta

function sambung(c, induk) {
  ctx = c;
  bas = ctx.createGain(); bas.gain.value = 0.0001; bas.connect(induk);
  // Gema ringkas (delay + suap balik ditapis) untuk arpeggio dan loceng
  const lewat = ctx.createDelay(1.5); lewat.delayTime.value = KETUK * 0.75;
  const suap = ctx.createGain(); suap.gain.value = 0.32;
  const tapis = ctx.createBiquadFilter(); tapis.type = 'lowpass'; tapis.frequency.value = 2400;
  gema = ctx.createGain(); gema.gain.value = 0.5;
  gema.connect(lewat); lewat.connect(tapis).connect(suap).connect(lewat); tapis.connect(bas);
}

/** Satu not dengan sampul ADSR ringkas. */
function not(f, mula, tempoh, { jenis = 'sine', vol = 0.05, serang = 0.01, lepas = 0.4, keGema = 0, potong = 0, nyahtala = 0 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = jenis; o.frequency.value = f; if (nyahtala) o.detune.value = nyahtala;
  let akhir = o;
  if (potong) { const t = ctx.createBiquadFilter(); t.type = 'lowpass'; t.frequency.value = potong; o.connect(t); akhir = t; }
  g.gain.setValueAtTime(0.0001, mula);
  g.gain.exponentialRampToValueAtTime(vol, mula + serang);
  g.gain.setValueAtTime(vol, mula + Math.max(serang, tempoh - lepas));
  g.gain.exponentialRampToValueAtTime(0.0001, mula + tempoh + lepas);
  akhir.connect(g); g.connect(bas);
  if (keGema) { const k = ctx.createGain(); k.gain.value = keGema; g.connect(k); k.connect(gema); }
  o.start(mula); o.stop(mula + tempoh + lepas + 0.05);
  nota++;
}

/** Jadualkan satu langkah (kuaver) pada masa t. */
function mainLangkah(n, t) {
  const kitaran = Math.floor(n / LANGKAH_KITARAN);
  const dalam = n % LANGKAH_KITARAN, iA = Math.floor(dalam / LANGKAH_AKORD), k = dalam % LANGKAH_AKORD;
  const A = AKORD[iA], bahagianB = kitaran % 2 === 1;
  const r = rawak(kitaran * 97 + iA * 13 + k * 7 + 5);
  // Pad: dimulakan pada awal setiap akord (atau serta-merta selepas mula / nyahsenyap), bertindih dengan akord seterusnya
  if (k === 0 || padSegera) {
    padSegera = false;
    const tempoh = Math.max(2, LANGKAH_AKORD - k) * LANGKAH;
    A.pad.forEach((m, i) => {
      not(hz(m), t, tempoh, { jenis: 'triangle', vol: 0.028, serang: 1.4, lepas: 1.8, potong: 1100, nyahtala: i % 2 ? 6 : -6 });
      not(hz(m - 12), t, tempoh, { jenis: 'sine', vol: 0.018, serang: 1.8, lepas: 1.8 });
    });
  }
  // Bes: bahagian A = not panjang sekali setiap bar; bahagian B = denyut pada ketukan 1 dan 3
  if (bahagianB ? k % 4 === 0 : k % 8 === 0) not(hz(A.bes), t, bahagianB ? KETUK * 1.6 : KETUK * 3.5, { vol: bahagianB ? 0.07 : 0.06, serang: 0.03, lepas: 0.6, potong: 500 });
  // Arpeggio: corak berbiji (berbeza setiap kitaran), lebih padat dalam bahagian B
  const peluang = bahagianB ? 0.62 : 0.4;
  if (k % (bahagianB ? 1 : 2) === 0 && r() < peluang) {
    const indeks = (Math.floor(r() * A.arp.length) + (k >> 1)) % A.arp.length;
    not(hz(A.arp[indeks]), t, LANGKAH * 0.9, { jenis: 'triangle', vol: 0.045, serang: 0.006, lepas: 0.45, keGema: 0.7, potong: 3200 });
  }
  // Loceng tinggi sekali-sekala pada awal bar (bahagian B)
  if (bahagianB && k % 8 === 0 && r() < 0.55) not(hz(A.arp[A.arp.length - 1] + 12), t, 0.1, { vol: 0.03, serang: 0.004, lepas: 1.6, keGema: 1 });
}

function penjadual() {
  if (!ctx || !hidup) return;
  const hadapan = ctx.currentTime + 0.6;
  if (masaLangkah < ctx.currentTime) masaLangkah = ctx.currentTime + 0.05;   // tab digantung lama: sambung tanpa longgokan
  const m = bunyi.mod();
  if (m > 0 && modLama === 0) padSegera = true;
  modLama = m;
  while (masaLangkah < hadapan) {
    if (m > 0) mainLangkah(langkah, masaLangkah);   // senyap: tiada not dijana (jimat CPU), masa tetap berjalan
    langkah++; masaLangkah += LANGKAH;
  }
}

function hidupkan() {
  if (!ctx || hidup || dipudar || document.hidden) return;
  hidup = true;
  padSegera = true;
  masaLangkah = ctx.currentTime + 0.1;
  bas.gain.cancelScheduledValues(ctx.currentTime);
  bas.gain.setValueAtTime(Math.max(0.0001, bas.gain.value), ctx.currentTime);
  bas.gain.exponentialRampToValueAtTime(KUAT_MUZIK, ctx.currentTime + 3);   // masuk perlahan
  clearInterval(pemasa); pemasa = setInterval(penjadual, 120);
  penjadual();
}
function hentikan(saat = 0.6) {
  if (!ctx) return;
  hidup = false; clearInterval(pemasa);
  bas.gain.cancelScheduledValues(ctx.currentTime);
  bas.gain.setValueAtTime(Math.max(0.0001, bas.gain.value), ctx.currentTime);
  bas.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + saat);
}

export const muzik = {
  /** Mula selepas sentuhan pertama (audio dibuka oleh bunyi.js). */
  mula() {
    bilaAudioSedia((c, induk) => { if (!ctx) sambung(c, induk); hidupkan(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) hentikan(0.3); else hidupkan(); });
    addEventListener('pageshow', (e) => { if (e.persisted) { dipudar = false; hidupkan(); } });
  },
  /** Menurun perlahan (masuk bilik). Pulangkan Promise selepas tamat. */
  pudar(ms = 1200) {
    dipudar = true;
    hentikan(ms / 1000);
    return new Promise((s) => setTimeout(s, ctx ? ms : 0));
  },
  /** Untuk ujian: keadaan semasa (tiada data peribadi). */
  keadaan: () => ({ hidup, dipudar, nota, kuat: bas ? +bas.gain.value.toFixed(3) : 0, audio: ctx ? ctx.state : 'tiada' }),
};
