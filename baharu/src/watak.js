// Pilihan watak: simpanan bagi setiap ID, had mengikut peranan dan panel pemilih bergambar.
import { KULIT, KEPALA as SEMUA_KEPALA, PAKAIAN as SEMUA_PAKAIAN, UNIFORM, TUDUNG_SEKOLAH } from './avatar.js';
import { bilWajah, sahWajah } from './wajah.js';
import { bunyi } from '../../src/bunyi.js';

const el = (i) => document.getElementById(i);
const JENIS = [['lelaki', 'Lelaki'], ['tudung', 'Bertudung'], ['rambut', 'Tidak bertudung']];
// Murid dan pengawas: uniform sahaja, dengan gaya kepala yang mematuhi peraturan sekolah. Guru dan pentadbir: semua pilihan.
const HAD = { lelaki: ['rambut-pendek', 'rambut-tepi'], rambut: ['rambut-bob', 'rambut-ekor', 'rambut-tocang'] };
let KEPALA = SEMUA_KEPALA, PAKAIAN = SEMUA_PAKAIAN;
function ikutPeranan(peranan) {
  const u = UNIFORM[peranan]; if (!u && ['guru', 'guru-disiplin', 'pentadbir'].includes(peranan)) { KEPALA = SEMUA_KEPALA; PAKAIAN = SEMUA_PAKAIAN; return; }
  const v = u || UNIFORM.murid; KEPALA = Object.fromEntries(Object.entries(HAD).map(([j, l]) => [j, SEMUA_KEPALA[j].filter((k) => l.includes(k[0]))])); KEPALA.tudung = TUDUNG_SEKOLAH; PAKAIAN = { lelaki: v.L, tudung: v.P, rambut: v.P };
}
const sah = (p) => p && KEPALA[p.jenis]?.some((k) => k[0] === p.kepala) && PAKAIAN[p.jenis].some((b) => b[0] === p.baju) && KULIT.includes(p.kulit);

/** Watak tersimpan; jika tiada, jantina, gaya, warna kulit dan nama diisi daripada watak lobi lama. */
export function wataktersimpan(kunci, peranan) {
  ikutPeranan(peranan);
  // Wajah lalai berbeza bagi setiap ID; pilihan yang disimpan dikekalkan.
  const lalai = [...String(kunci)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  try { const p = JSON.parse(localStorage.getItem(kunci)); if (p && p.jenis === 'tudung' && KEPALA.tudung.length === 1) p.kepala = KEPALA.tudung[0][0]; if (sah(p)) return { pilihan: { ...p, wajah: sahWajah(p.wajah, p.jenis === 'lelaki' ? 'L' : 'P') ? p.wajah : lalai % bilWajah(p.jenis === 'lelaki' ? 'L' : 'P'), k: p.jenis === 'lelaki' ? 'L' : 'P' }, baharu: false }; } catch { /* rosak: mula semula */ }
  let l = {}; try { l = JSON.parse(localStorage.getItem('sekolah-maya-watak')) || {}; } catch { /* tiada */ }
  const jenis = l.jantina === 'P' ? (l.gaya === 'tudung' ? 'tudung' : 'rambut') : 'lelaki';
  return { baharu: true, pilihan: { wajah: lalai % bilWajah(jenis === 'lelaki' ? 'L' : 'P'), jenis, k: jenis === 'lelaki' ? 'L' : 'P', kepala: KEPALA[jenis][jenis === 'lelaki' ? 1 : 0][0], baju: (PAKAIAN[jenis][jenis === 'lelaki' ? 1 : 0] || PAKAIAN[jenis][0])[0], kulit: KULIT.includes(l.kulit) ? l.kulit : KULIT[1], nama: String(l.nama || '').slice(0, 20) } };
}

/** Salin jantina, gaya kepala, warna kulit dan nama ke watak yang digunakan oleh bilik (bilik/watak-bilik.js). Turutan gaya kepala sama dengan lobi asal. */
export function kongsiWatak(p) {
  let l = {}; try { l = JSON.parse(localStorage.getItem('sekolah-maya-watak')) || {}; } catch { /* rosak: tulis baharu */ }
  const w = { baju: '#1d4ed8', ...l, jantina: p.k, gaya: p.jenis === 'tudung' ? 'tudung' : 'rambut', fesyen: Math.max(0, SEMUA_KEPALA[p.jenis].findIndex((k) => k[0] === p.kepala)), kulit: p.kulit }; if (p.nama) w.nama = p.nama;
  try { localStorage.setItem('sekolah-maya-watak', JSON.stringify(w)); } catch { /* storan disekat */ }
}

export function pemilihWatak({ cuba, simpan, tutup }) {
  let p = null, asal = null;
  const ingat = {};
  const butang = (teks, pilih, buat, warna) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(pilih)); if (warna) { b.style.background = warna; b.setAttribute('aria-label', teks); } else b.textContent = teks; b.addEventListener('click', () => { bunyi.pilih(); buat(); }); return b; };
  let gambar = {};      // gambar kecil dimuatkan apabila panel pertama kali dibuka
  const kad = (kunci, teks, pilih, buat) => { const b = butang('', pilih, buat), t = document.createElement('span'); t.textContent = teks; if (gambar[kunci]) { const i = document.createElement('img'); i.src = gambar[kunci]; i.alt = ''; b.append(i); } b.append(t); return b; };
  const isi = (id, anak) => { const e = el(id), x = e.scrollLeft; e.replaceChildren(...anak); e.scrollLeft = x; };
  const tukar = (o) => { p = { ...p, ...o }; ingat[p.jenis] = { kepala: p.kepala, baju: p.baju }; lukis(); cuba(p).catch(() => { el('toast').textContent = 'Bahagian watak gagal dimuatkan. Cuba lagi.'; el('toast').hidden = false; setTimeout(() => { el('toast').hidden = true; }, 2600); }); };
  // Baris "Wajah" dibina di sini supaya semua bilik mendapatnya tanpa mengubah HTML masing-masing.
  const barisWajah = () => {
    let e = el('wk-wajah'); if (e) return e;
    const h = document.createElement('h3'); h.id = 'wk-wajah-l'; h.textContent = 'Wajah'; e = document.createElement('div'); e.id = 'wk-wajah'; e.className = 'kad-pilih'; e.setAttribute('role', 'group'); e.setAttribute('aria-labelledby', 'wk-wajah-l');
    el('wk-kulit-l').before(h, e); return e;
  };
  const kadWajah = (i) => { const b = butang('', p.wajah === i, () => tukar({ wajah: i })), g = document.createElement('img'), t = document.createElement('span'); g.src = new URL(`../aset/wajah-${p.k}-${i}.webp`, import.meta.url).href; g.alt = ''; t.textContent = `Wajah ${i + 1}`; b.append(g, t); return b; };
  function lukis() {
    barisWajah(); isi('wk-wajah', Array.from({ length: bilWajah(p.k) }, (_, i) => kadWajah(i)));
    el('wk-jenis').replaceChildren(...JENIS.map(([v, t]) => butang(t, p.jenis === v, () => tukar({ jenis: v, k: v === 'lelaki' ? 'L' : 'P', wajah: p.wajah % bilWajah(v === 'lelaki' ? 'L' : 'P'), ...(ingat[v] || { kepala: KEPALA[v][0][0], baju: PAKAIAN[v][0][0] }) }))));
    el('wk-kepala-l').textContent = p.jenis === 'tudung' ? 'Gaya tudung' : 'Gaya rambut';
    isi('wk-kepala', KEPALA[p.jenis].map(([v, t]) => kad(`${p.k}-${v}`, t, p.kepala === v, () => tukar({ kepala: v }))));
    isi('wk-baju', PAKAIAN[p.jenis].map(([v, t]) => kad(`b-${v}${p.k === 'P' && v.startsWith('seragam') ? (p.jenis === 'tudung' ? '-t' : '-r') : ''}`, t, p.baju === v, () => tukar({ baju: v }))));
    el('wk-kulit').replaceChildren(...KULIT.map((c, i) => butang(`Warna kulit ${i + 1}`, p.kulit === c, () => tukar({ kulit: c }), c)));
  }
  const habis = (s) => { p.nama = el('wk-nama').value.trim().slice(0, 20); if (s) simpan(p); else { bunyi.tutup(); cuba(asal).catch(() => {}); } el('watak').hidden = true; tutup(); };
  el('wk-simpan').addEventListener('click', () => habis(true)); el('wk-batal').addEventListener('click', () => habis(false));
  el('watak').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape' && !el('wk-batal').hidden) habis(false); });
  return { buka(pilihan, kali1) { asal = pilihan; p = { ...pilihan }; el('wk-nama').value = p.nama || ''; el('wk-batal').hidden = !!kali1; el('wk-simpan').style.gridColumn = kali1 ? '1/-1' : ''; lukis(); import('./gambar-watak.js').then((m) => { if (gambar !== m.default) { gambar = m.default; if (p) lukis(); } }).catch(() => { /* nama gaya masih dipaparkan */ }); el('watak').hidden = false; el('wk-simpan').focus({ preventScroll: true }); } };
}
