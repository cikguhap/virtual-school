// Lima tema lobi: senarai, simpanan bagi peranti ini dan panel pemilih bergambar.
import { bunyi } from '../../src/bunyi.js';

export const GAYA = [
  { id: 'semporna', nama: 'Pavilion Semporna', info: 'Laut senja, lepa dan sampan belayar', muat: () => import('./semporna.js').then((m) => m.semporna) },
  { id: 'atrium', nama: 'Atrium Cahaya Siang', info: 'Hutan, anak sungai dan haiwan liar', muat: () => import('./atrium.js').then((m) => m.atrium) },
  { id: 'malam', nama: 'Kampus Malam', info: 'Kampus berlampu, cuaca berubah', muat: () => import('./malam.js').then((m) => m.malam) },
  { id: 'orbit', nama: 'Stesen Orbit', info: 'Aurora, meteor dan galaksi', muat: () => import('./orbit.js').then((m) => m.orbit) },
  { id: 'terumbu', nama: 'Observatori Terumbu', info: 'Paus, penyu, sotong dan karang', muat: () => import('./terumbu.js').then((m) => m.terumbu) },
];
const KUNCI = 'virtual-school-gaya', el = (i) => document.getElementById(i);
export const gayaTersimpan = () => { try { const v = localStorage.getItem(KUNCI); return GAYA.find((g) => g.id === v) || null; } catch { return null; } };
export const simpanGaya = (id) => { try { localStorage.setItem(KUNCI, id); } catch { /* storan disekat */ } };

/** Panel pilihan. Pulangkan gaya yang dipilih, atau null jika dibatalkan. ringan: cadangkan Stesen Orbit untuk peranti perlahan. */
export function pilihGaya({ semasa = null, ringan = false } = {}) {
  return new Promise((siap) => {
    const p = el('gaya'); let pilih = semasa || (ringan ? GAYA[3] : GAYA[0]);
    const lukis = () => { for (const b of el('gy-senarai').children) b.setAttribute('aria-pressed', String(b.dataset.id === pilih.id)); };
    el('gy-senarai').replaceChildren(...GAYA.map((g) => {
      const b = document.createElement('button'), i = document.createElement('img'), t = document.createElement('span'), n = document.createElement('b'), k = document.createElement('small');
      b.type = 'button'; b.dataset.id = g.id; i.src = `baharu/gambar/gaya-${g.id}.webp`; i.alt = ''; i.width = 480; i.height = 270; n.textContent = g.nama; k.textContent = g.info; t.append(n, k); b.append(i, t);
      const tanda = g.id === semasa?.id ? 'Sedang digunakan' : ringan && g.id === 'orbit' ? 'Dicadangkan untuk peranti ini' : ''; if (tanda) { const e = document.createElement('em'); e.textContent = tanda; b.append(e); }
      b.addEventListener('click', () => { pilih = g; bunyi.pilih(); lukis(); }); return b;
    }));
    el('gy-batal').hidden = !semasa; el('gy-holo').hidden = !semasa; lukis(); p.hidden = false; el('gy-guna').focus({ preventScroll: true });
    const habis = (v) => { p.hidden = true; p.removeEventListener('keydown', kunci); siap(v); }, kunci = (e) => { e.stopPropagation(); if (e.key === 'Escape' && semasa) habis(null); };
    p.addEventListener('keydown', kunci); el('gy-batal').onclick = () => { bunyi.tutup(); habis(null); }; el('gy-guna').onclick = () => { bunyi.simpan(); habis(pilih); };
  });
}
