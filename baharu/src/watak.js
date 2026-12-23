// Pilihan watak: simpanan bagi setiap ID dan panel pemilih ringkas (Fasa A). Gambar kecil ditambah dalam Fasa B.
import { KULIT, KEPALA, PAKAIAN } from './avatar.js';
import { bunyi } from '../../src/bunyi.js';

const el = (i) => document.getElementById(i);
const JENIS = [['lelaki', 'Lelaki'], ['tudung', 'Bertudung'], ['rambut', 'Tidak bertudung']];
const sah = (p) => p && KEPALA[p.jenis]?.some((k) => k[0] === p.kepala) && PAKAIAN[p.jenis].some((b) => b[0] === p.baju) && KULIT.includes(p.kulit);

/** Watak tersimpan; jika tiada, jantina, gaya, warna kulit dan nama diisi daripada watak lobi lama. */
export function wataktersimpan(kunci) {
  try { const p = JSON.parse(localStorage.getItem(kunci)); if (sah(p)) return { pilihan: { ...p, k: p.jenis === 'lelaki' ? 'L' : 'P' }, baharu: false }; } catch { /* rosak: mula semula */ }
  let l = {}; try { l = JSON.parse(localStorage.getItem('sekolah-maya-watak')) || {}; } catch { /* tiada */ }
  const jenis = l.jantina === 'P' ? (l.gaya === 'tudung' ? 'tudung' : 'rambut') : 'lelaki';
  return { baharu: true, pilihan: { jenis, k: jenis === 'lelaki' ? 'L' : 'P', kepala: KEPALA[jenis][jenis === 'lelaki' ? 1 : 0][0], baju: PAKAIAN[jenis][jenis === 'lelaki' ? 1 : 0][0], kulit: KULIT.includes(l.kulit) ? l.kulit : KULIT[1], nama: String(l.nama || '').slice(0, 20) } };
}

export function pemilihWatak({ cuba, simpan, tutup }) {
  let p = null, asal = null;
  const ingat = {};
  const butang = (teks, pilih, buat, warna) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(pilih)); if (warna) { b.style.background = warna; b.setAttribute('aria-label', teks); } else b.textContent = teks; b.addEventListener('click', () => { bunyi.pilih(); buat(); }); return b; };
  const tukar = (o) => { p = { ...p, ...o }; ingat[p.jenis] = { kepala: p.kepala, baju: p.baju }; lukis(); cuba(p).catch(() => { el('toast').textContent = 'Bahagian watak gagal dimuatkan. Cuba lagi.'; el('toast').hidden = false; setTimeout(() => { el('toast').hidden = true; }, 2600); }); };
  function lukis() {
    el('wk-jenis').replaceChildren(...JENIS.map(([v, t]) => butang(t, p.jenis === v, () => tukar({ jenis: v, k: v === 'lelaki' ? 'L' : 'P', ...(ingat[v] || { kepala: KEPALA[v][0][0], baju: PAKAIAN[v][0][0] }) }))));
    el('wk-kepala-l').textContent = p.jenis === 'tudung' ? 'Gaya tudung' : 'Gaya rambut';
    el('wk-kepala').replaceChildren(...KEPALA[p.jenis].map(([v, t]) => butang(t, p.kepala === v, () => tukar({ kepala: v }))));
    el('wk-baju').replaceChildren(...PAKAIAN[p.jenis].map(([v, t]) => butang(t, p.baju === v, () => tukar({ baju: v }))));
    el('wk-kulit').replaceChildren(...KULIT.map((c, i) => butang(`Warna kulit ${i + 1}`, p.kulit === c, () => tukar({ kulit: c }), c)));
  }
  const habis = (s) => { p.nama = el('wk-nama').value.trim().slice(0, 20); if (s) simpan(p); else { bunyi.tutup(); cuba(asal).catch(() => {}); } el('watak').hidden = true; tutup(); };
  el('wk-simpan').addEventListener('click', () => habis(true)); el('wk-batal').addEventListener('click', () => habis(false));
  el('watak').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape' && !el('wk-batal').hidden) habis(false); });
  return { buka(pilihan, kali1) { asal = pilihan; p = { ...pilihan }; el('wk-nama').value = p.nama || ''; el('wk-batal').hidden = !!kali1; el('wk-simpan').style.gridColumn = kali1 ? '1/-1' : ''; lukis(); el('watak').hidden = false; el('wk-simpan').focus({ preventScroll: true }); } };
}
