// Avatar gaya Bilik PBS/e-RPH (watak.js) + pemilih "Watak". Pilihan disimpan dalam peranti sahaja.
import { buatWatak, KULIT, BAJU, GAYA_RAMBUT_L, GAYA_RAMBUT_P, GAYA_TUDUNG } from './watak.js';

const SIMPAN = 'sekolah-maya-watak';
const ASAL = { peranan: 'murid', jantina: 'L', gaya: 'rambut', fesyen: 0, baju: BAJU[0], kulit: KULIT[1] };

function baca() {
  try { return { ...ASAL, ...JSON.parse(localStorage.getItem(SIMPAN) || '{}') }; } catch { return { ...ASAL }; }
}
const opsi = (w) => ({
  jantina: w.jantina, gaya: w.jantina === 'P' && w.gaya === 'tudung' ? 'tudung' : 'rambut', fesyen: w.fesyen | 0,
  usia: w.peranan === 'guru' ? 'dewasa' : 'menengah', baju: w.baju, kulit: w.kulit, nama: 'Saya',
});

export function buatAvatar() {
  let pilihan = baca();
  const w = buatWatak(opsi(pilihan));
  const bayangKan = () => w.g.traverse((m) => { if (m.isMesh && !m.material.transparent) m.castShadow = true; });
  w.tunjukLabel(false);
  bayangKan();

  let masa = 0;
  return {
    objek: w.g,
    animasi(dt, laju) { masa += dt; w.anim(dt, laju, masa); },
    get pilihan() { return { ...pilihan }; },
    tukar(baru) {
      pilihan = { ...pilihan, ...baru };
      if (pilihan.jantina === 'L') pilihan.gaya = 'rambut';
      const had = pilihan.gaya === 'tudung' ? GAYA_TUDUNG : pilihan.jantina === 'P' ? GAYA_RAMBUT_P : GAYA_RAMBUT_L;
      pilihan.fesyen = Math.min(pilihan.fesyen | 0, had.length - 1);
      w.set(opsi(pilihan)); w.tunjukLabel(false); bayangKan();
    },
    simpan() { try { localStorage.setItem(SIMPAN, JSON.stringify(pilihan)); } catch { /* storan penuh/disekat */ } },
  };
}

// ---------- Pemilih watak (dialog HTML) ----------
const el = (id) => document.getElementById(id);
const butang = (teks, aktif, klik, gaya = '') => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = teks; b.className = aktif ? 'aktif' : '';
  if (gaya) { b.style.cssText = gaya; b.setAttribute('aria-label', teks); b.textContent = ''; b.classList.add('warna'); }
  b.setAttribute('aria-pressed', aktif ? 'true' : 'false');
  b.addEventListener('click', klik);
  return b;
};

export function buatPemilihWatak(avatar, { buka: bilaBuka, tutup: bilaTutup }) {
  const dialog = el('watak-dialog');
  let terbuka = false, sandaran = null;

  function lukis() {
    const p = avatar.pilihan;
    const baris = (id, anak) => el(id).replaceChildren(...anak);
    const tukar = (o) => () => { avatar.tukar(o); lukis(); };
    baris('wk-peranan', [['murid', 'Murid'], ['guru', 'Guru']].map(([v, t]) => butang(t, p.peranan === v, tukar({ peranan: v }))));
    baris('wk-jantina', [['L', 'Lelaki'], ['P', 'Perempuan']].map(([v, t]) => butang(t, p.jantina === v, tukar({ jantina: v, fesyen: 0 }))));
    el('wk-gaya-baris').hidden = p.jantina !== 'P';
    baris('wk-gaya', [['rambut', 'Rambut'], ['tudung', 'Tudung']].map(([v, t]) => butang(t, p.gaya === v, tukar({ gaya: v, fesyen: 0 }))));
    const senarai = p.jantina === 'P' ? (p.gaya === 'tudung' ? GAYA_TUDUNG : GAYA_RAMBUT_P) : GAYA_RAMBUT_L;
    el('wk-fesyen-label').textContent = p.gaya === 'tudung' && p.jantina === 'P' ? 'Gaya tudung' : 'Gaya rambut';
    baris('wk-fesyen', senarai.map((t, i) => butang(t, (p.fesyen | 0) === i, tukar({ fesyen: i }))));
    baris('wk-baju', BAJU.map((c, i) => butang(`Warna baju ${i + 1}`, p.baju === c, tukar({ baju: c }), `background:${c}`)));
    baris('wk-kulit', KULIT.map((c, i) => butang(`Warna kulit ${i + 1}`, p.kulit === c, tukar({ kulit: c }), `background:${c}`)));
  }

  function buka() {
    if (terbuka) return;
    terbuka = true; sandaran = avatar.pilihan;
    lukis(); dialog.hidden = false; bilaBuka();
    el('wk-simpan').focus({ preventScroll: true });
  }
  function tutup(simpan) {
    if (!terbuka) return;
    if (simpan) avatar.simpan(); else avatar.tukar(sandaran);
    terbuka = false; dialog.hidden = true; bilaTutup();
  }
  el('wk-simpan').addEventListener('click', () => tutup(true));
  el('wk-batal').addEventListener('click', () => tutup(false));
  addEventListener('keydown', (e) => { if (terbuka && e.code === 'Escape') { e.stopImmediatePropagation(); tutup(false); } }, true);
  return { buka, tutup, terbuka: () => terbuka };
}
