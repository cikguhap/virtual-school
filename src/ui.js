// Panel maklumat / pilihan (Tiada akses, aplikasi lama, pasang) dan semakan jenis bilik untuk menu jam.
// Gesaan "Masuk bilik (E)" telah dibuang: bilik dimasuki melalui portal warp (main.js) atau menu jam (Q).

const el = (id) => document.getElementById(id);

export function buatUI(peranan, bila_tutup) {
  const tabir = el('tabir');

  const tutup = () => { tabir.hidden = true; bila_tutup(); };

  function panel(tajuk, teks, tindakan) {
    el('panel-tajuk').textContent = tajuk;
    el('panel-teks').textContent = teks;
    const senarai = [...tindakan, { nama: tindakan.length ? 'Batal' : 'Tutup', batal: true, buat: tutup }];
    el('panel-butang').replaceChildren(...senarai.map((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = t.nama;
      b.className = t.batal ? 'btn batal' : 'btn';
      b.addEventListener('click', t.buat);
      return b;
    }));
    tabir.hidden = false;
    el('panel-butang').firstChild.focus();
  }

  // Amaran bilik terhad (panduan paparan sahaja; kawalan sebenar oleh bilik itu sendiri).
  function semak(b, teruskan) {
    if (b.jenis === 'akan-datang') return;
    const dibenarkan = b['peranan-dibenarkan']?.includes(peranan) || peranan === 'pentadbir';
    if (b.jenis === 'terhad' && !dibenarkan) {
      panel('Akses terhad', `${b.nama} untuk ${b['peranan-dibenarkan'].join(' dan ')} sahaja.`,
        [{ nama: 'Teruskan', buat: () => { tabir.hidden = true; teruskan(); } }]);
    } else teruskan();
  }

  addEventListener('keydown', (e) => { if (e.code === 'Escape' && !tabir.hidden) tutup(); });

  return {
    setPeranan(p) { peranan = p; },
    semak,
    panel,
    terbuka: () => !tabir.hidden,
    tutup: () => { tabir.hidden = true; },
  };
}
