// Suara NPC: memainkan klip MP3 yang dijana awal (ElevenLabs), satu klip bagi setiap ayat.
// Tiada panggilan ke ElevenLabs dan tiada kunci API di laman ini. Klip yang belum dijana = senyap, teks kekal.
import { ayat, kunci } from './suara-teks.js';
const DIR = new URL('../suara/', import.meta.url);
let ada = null, ctx = null, sumber = null, giliran = 0, utamaSibuk = false;
const senarai = () => (ada ??= fetch(new URL('senarai.json', DIR), { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : {})).then((j) => new Set(j.klip || [])).catch(() => new Set()));
// Pelayar telefon hanya membenarkan bunyi selepas sentuhan pengguna.
const buka = () => { try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch { ctx = null; } };
addEventListener('pointerdown', buka, true); addEventListener('keydown', buka, true);
const senyap = () => document.hidden || document.getElementById('btnBunyi')?.textContent === '\u{1F507}';
export function henti() { giliran++; utamaSibuk = false; try { sumber?.stop(); } catch { } sumber = null; }
/** utama = ayat dalam kotak dialog (menggantikan bunyi lain); gelembung hanya berbunyi jika tiada yang sedang bercakap. */
export async function ucap(npc, teks, nama = '', { utama = false } = {}) {
  if (!utama && (utamaSibuk || sumber)) return;
  henti(); const g = giliran; utamaSibuk = utama;
  const set = await senarai(); if (g !== giliran) return;
  // Cuba dahulu tanpa nama pengguna; jika nama itu sama dengan nama NPC, cuba ayat asal.
  const asal = ayat(teks, ''), tanpa = ayat(teks, nama);
  const klip = tanpa.map((s, i) => [kunci(npc, s), asal[i] && kunci(npc, asal[i])].find((k) => k && set.has(k))).filter(Boolean);
  // Pengiktirafan yang diwajibkan oleh pelan percuma ElevenLabs.
  const p = document.getElementById('dlgPeranan');
  if (utama && klip.length && p && !p.textContent.includes('ElevenLabs')) p.textContent += ' · Suara: ElevenLabs';
  for (const k of klip) {
    if (g !== giliran || senyap() || !ctx || ctx.state !== 'running') break;
    try {
      const b = await ctx.decodeAudioData(await (await fetch(new URL(k + '.mp3', DIR))).arrayBuffer());
      if (g !== giliran || senyap()) break;
      await new Promise((siap) => { sumber = ctx.createBufferSource(); sumber.buffer = b; sumber.connect(ctx.destination); sumber.onended = siap; sumber.start(); });
    } catch { /* klip rosak atau tiada: teruskan */ }
  }
  if (g === giliran) { sumber = null; utamaSibuk = false; }
}
/** Gelembung pertuturan: bunyikan dan pulangkan teks yang sama. */
export const gelembungBersuara = (npc, teks, nama) => (ucap(npc, teks, nama), teks);
