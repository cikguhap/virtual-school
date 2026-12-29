// Penyeragaman teks dialog NPC kepada ayat dan kunci fail suara. Dikongsi oleh permainan dan alat penjana.
const EMOJI = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{2060}]/gu;
/** Nama pengguna dibuang: ia tidak pernah dihantar ke ElevenLabs dan tidak masuk dalam kunci fail. */
export function ayat(teks, nama = '') {
  let t = String(teks ?? '').replace(/\u{2060}/gu, '');
  // Lirik lagu dan gelembung nyanyian dikendalikan oleh enjin nyanyian.
  if (t.includes('\u{1F3A4}**') || (t.includes('\u{1F3B5}') && t.includes('\n')) || /^\u{1F3B5}.*\u{1F3B5}$/u.test(t)) return [];
  const n = String(nama).replace(/\u{2060}/gu, '').trim();
  if (n) {
    const r = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    t = t.replace(new RegExp(`\\b((?:C|c)ikgu|(?:A|a)dik)\\s+${r}(?![\\p{L}\\p{N}])`, 'gu'), '$1')
      .replace(new RegExp(`(?<![\\p{L}\\p{N}])${r}(?![\\p{L}\\p{N}])`, 'gu'), 'cikgu');
  }
  t = t.replace(/\*\*/g, '').replace(EMOJI, '').replace(/•/g, '');
  return t.split(/(?<=[.!?…])\s+|\n+/).map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => /\p{L}/u.test(s));
}
/** Cincang FNV-1a dua hala: nama fail yang sama untuk NPC dan ayat yang sama. */
export function kunci(id, s) {
  const x = id + '|' + s.toLowerCase();
  let a = 0x811c9dc5, b = 0x01000193;
  for (let i = 0; i < x.length; i++) { const c = x.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x85ebca6b); }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}
