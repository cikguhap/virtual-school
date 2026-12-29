// Panggilan dalam dialog NPC: guru dipanggil "Cikgu", murid dan pengawas dipanggil "Adik". Dikongsi oleh semua bilik.
export const ialahMurid = (peranan) => peranan === 'murid' || peranan === 'pengawas';
const TANDA = '\u2060';      // penanda halimunan pada nama pengguna, supaya murid bernama sama dengan NPC tidak dikecualikan
const NPC = 'Joe|Redzuan|Mega|Baiduri|Ruslina|Sapiullah|Norain|Daniel|Rusyaidi|Erni|Nurul|HAP|Demo';
const CIKGU = new RegExp(`\\b(C|c)ikgu\\b(?!\\s+(?:${NPC})\\b)`, 'g');
export const tandaNama = (nama) => TANDA + nama;
/** Tukar panggilan kepada pengguna. Nama NPC (Cikgu Joe) dan petikan kata-kata orang lain ("Cikgu, ...") kekal. */
export function sapa(teks, peranan) {
  let t = String(teks ?? '');
  if (ialahMurid(peranan)) t = t.split(/("[^"]*")/).map((s, i) => (i % 2 ? s : s.replace(CIKGU, (_, c) => (c === 'C' ? 'Adik' : 'adik')).replace(/\bAdik\s+\u2060?Adik\b/g, 'Adik'))).join('');
  return t.replaceAll(TANDA, '');
}
