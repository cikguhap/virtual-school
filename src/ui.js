// Panel maklumat / pilihan (Tiada akses, aplikasi lama, pasang) dan semakan jenis bilik untuk menu jam.
// Gesaan "Masuk bilik (E)" dan menu jam (Q) telah dibuang: bilik dimasuki melalui portal warp (main.js).

import { bunyi } from './bunyi.js';

const el = (id) => document.getElementById(id);

export function buatUI(peranan, bila_tutup) {
  const tabir = el('tabir');

  const tutup = () => { if (!tabir.hidden) bunyi.tutup(); tabir.hidden = true; bila_tutup(); };

  function panel(tajuk, teks, tindakan) {
    el('panel-tajuk').textContent = tajuk;
    el('panel-teks').textContent = teks;
    el('panel-teks').hidden = !teks;
    const senarai = [...tindakan, { nama: tindakan.length ? 'Batal' : 'Tutup', batal: true, buat: tutup }];
    el('panel-butang').replaceChildren(...senarai.map((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = t.nama;
      b.className = t.batal ? 'btn batal' : 'btn';
      b.addEventListener('click', (e) => { if (!t.batal) bunyi.klik(); t.buat(e); });
      return b;
    }));
    if (tabir.hidden) bunyi.buka();
    tabir.hidden = false;
    el('panel-butang').firstChild.focus();
  }

  // Sekolah Maya 2.2: tiada lagi amaran "Akses terhad" di lobi; had akses dikenakan di dalam bilik.
  function semak(b, teruskan) { if (b.jenis !== 'akan-datang') teruskan(); }

  addEventListener('keydown', (e) => { if (e.code === 'Escape' && !tabir.hidden) tutup(); });

  return {
    setPeranan(p) { peranan = p; },
    semak,
    panel,
    terbuka: () => !tabir.hidden,
    tutup: () => { tabir.hidden = true; },
  };
}
