// Avatar gaya Bilik PBS/e-RPH/Disiplin (watak.js) + pemilih watak seperti kad "Pilih watak anda"
// Bilik Disiplin. Pilihan disimpan dalam peranti sahaja. Usia (murid/dewasa) ikut peranan Identiti.
import { bunyi } from './bunyi.js';
import { buatWatak, GAYA_RAMBUT_L, GAYA_RAMBUT_P, GAYA_TUDUNG } from './watak.js';

const SIMPAN = 'sekolah-maya-watak';
// Palet Bilik Disiplin
export const KULIT = ['#f3cfae', '#e0b089', '#c68e62', '#9a6844', '#6b4630'];
export const BAJU = ['#0e7490', '#1d4ed8', '#15803d', '#b91c1c', '#7e22ce', '#c2410c', '#334155', '#db2777'];
const ASAL = { peranan: 'murid', jantina: 'L', gaya: 'rambut', fesyen: 0, baju: BAJU[1], kulit: KULIT[1], nama: '' };

function baca() {
  try { return { ...ASAL, ...JSON.parse(localStorage.getItem(SIMPAN) || '{}') }; } catch { return { ...ASAL }; }
}
const opsi = (w) => ({
  jantina: w.jantina, gaya: w.jantina === 'P' && w.gaya === 'tudung' ? 'tudung' : 'rambut', fesyen: w.fesyen | 0,
  usia: w.peranan === 'murid' ? 'menengah' : 'dewasa', baju: w.baju, kulit: w.kulit, nama: w.nama || 'Saya',
});

export function buatAvatar() {
  let pilihan = baca();
  const w = buatWatak(opsi(pilihan));
  const label = () => w.tunjukLabel(!!pilihan.nama);
  label();

  let masa = 0;
  return {
    objek: w.g,
    animasi(dt, laju) { masa += dt; w.anim(dt, laju, masa); },
    // Aksi (2.5): sama seperti Bilik PBS
    get aksi() { return w.aksi; },
    setAksi(a) { w.setAksi(a); },
    lompat() { w.lompat(); },
    cakap(teks, saat) { w.cakap(teks, saat); },
    get pilihan() { return { ...pilihan }; },
    tukar(baru) {
      pilihan = { ...pilihan, ...baru };
      if (pilihan.jantina === 'L') pilihan.gaya = 'rambut';
      const had = pilihan.gaya === 'tudung' ? GAYA_TUDUNG : pilihan.jantina === 'P' ? GAYA_RAMBUT_P : GAYA_RAMBUT_L;
      pilihan.fesyen = Math.min(pilihan.fesyen | 0, had.length - 1);
      w.set(opsi(pilihan)); label();
    },
    simpan() { try { localStorage.setItem(SIMPAN, JSON.stringify(pilihan)); } catch { /* storan penuh/disekat */ } },
    // Selepas sesi Identiti disemak: usia ikut peranan; nama paparan lalai = nama pengguna
    setSesi(sesi, peranan) {
      const baru = { peranan: peranan || 'murid' };
      if (!pilihan.nama && sesi?.nama) baru.nama = sesi.nama.split(/\s+/).slice(0, 2).join(' ');
      this.tukar(baru);
    },
  };
}

// ---------- Pemilih watak (kad HTML gaya Bilik Disiplin) ----------
const el = (id) => document.getElementById(id);
const butang = (teks, aktif, klik, warna = '') => {
  const b = document.createElement('button');
  b.type = 'button';
  if (warna) { b.style.background = warna; b.setAttribute('aria-label', teks); } else b.textContent = teks;
  b.setAttribute('aria-pressed', aktif ? 'true' : 'false');
  b.addEventListener('click', () => { bunyi.pilih(); klik(); });
  return b;
};

export function buatPemilihWatak(avatar, { buka: bilaBuka, tutup: bilaTutup }) {
  const dialog = el('watak-dialog');
  const nama = el('wk-nama');
  let terbuka = false, sandaran = null;

  function lukis() {
    const p = avatar.pilihan;
    const baris = (id, anak) => el(id).replaceChildren(...anak);
    const tukar = (o) => () => { avatar.tukar(o); lukis(); };
    baris('wk-jantina', [['L', 'Lelaki'], ['P', 'Perempuan']].map(([v, t]) => butang(t, p.jantina === v, tukar({ jantina: v, fesyen: 0 }))));
    el('wk-gaya-baris').hidden = p.jantina !== 'P';
    baris('wk-gaya', [['rambut', 'Rambut bebas'], ['tudung', 'Bertudung']].map(([v, t]) => butang(t, p.gaya === v, tukar({ gaya: v, fesyen: 0 }))));
    const senarai = p.jantina === 'P' ? (p.gaya === 'tudung' ? GAYA_TUDUNG : GAYA_RAMBUT_P) : GAYA_RAMBUT_L;
    el('wk-fesyen-label').textContent = p.gaya === 'tudung' && p.jantina === 'P' ? 'Gaya tudung' : 'Gaya rambut';
    baris('wk-fesyen', senarai.map((t, i) => butang(t, (p.fesyen | 0) === i, tukar({ fesyen: i }))));
    baris('wk-baju', BAJU.map((c, i) => butang(`Warna baju ${i + 1}`, p.baju === c, tukar({ baju: c }), c)));
    baris('wk-kulit', KULIT.map((c, i) => butang(`Warna kulit ${i + 1}`, p.kulit === c, tukar({ kulit: c }), c)));
  }

  function buka() {
    if (terbuka) return;
    terbuka = true; sandaran = avatar.pilihan;
    nama.value = sandaran.nama || '';
    lukis(); dialog.hidden = false; bilaBuka();
    el('wk-simpan').focus({ preventScroll: true });
  }
  function tutup(simpan) {
    if (!terbuka) return;
    if (simpan) { avatar.tukar({ nama: nama.value.trim().slice(0, 20) }); avatar.simpan(); bunyi.simpan(); } else { avatar.tukar(sandaran); bunyi.tutup(); }
    terbuka = false; dialog.hidden = true; bilaTutup();
  }
  nama.addEventListener('input', () => avatar.tukar({ nama: nama.value.trim().slice(0, 20) }));
  nama.addEventListener('keydown', (e) => e.stopPropagation());     // WASD/Q/E tidak menggerakkan avatar semasa menaip
  el('wk-borang').addEventListener('submit', (e) => { e.preventDefault(); tutup(true); });
  el('wk-batal').addEventListener('click', () => tutup(false));
  addEventListener('keydown', (e) => { if (terbuka && e.code === 'Escape') { e.stopImmediatePropagation(); tutup(false); } }, true);
  return { buka, tutup, terbuka: () => terbuka };
}
