// Gesaan "masuk", panel pilihan dan amaran akses terhad.

const el = (id) => document.getElementById(id);

export function buatUI(peranan, bila_tutup) {
  const gesaan = el('gesaan');
  const tabir = el('tabir');
  let semasa = null; // pintu yang berdekatan

  // Buka dalam tab yang sama: butang "kembali" membawa semula ke hub.
  const buka = (url) => {
    if (typeof url === 'string' && url.startsWith('https://')) location.assign(url);
    else panel('Alamat belum ditetapkan', 'Semak config/rooms.json.', []);
  };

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
    gesaan.hidden = true;
    el('panel-butang').firstChild.focus();
  }

  // Amaran bilik terhad (panduan paparan sahaja; kawalan sebenar oleh bilik itu sendiri).
  function semak(b, teruskan) {
    if (b.jenis === 'akan-datang') return;
    const dibenarkan = b['peranan-dibenarkan']?.includes(peranan);
    if (b.jenis === 'terhad' && !dibenarkan) {
      panel('Akses terhad', `${b.nama} untuk ${b['peranan-dibenarkan'].join(' dan ')} sahaja.`,
        [{ nama: 'Teruskan', buat: () => { tabir.hidden = true; teruskan(); } }]);
    } else teruskan();
  }

  function masuk() {
    if (!semasa || !tabir.hidden) return;
    const b = semasa.bilik;
    semak(b, () => {
      if (b.pilihan?.length) {
        panel(b.nama, 'Pilih destinasi:', b.pilihan.map((p) => ({ nama: p.nama, buat: () => buka(p.url) })));
      } else buka(b.url);
    });
  }

  gesaan.addEventListener('click', masuk);
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyE' && !e.repeat) masuk();
    if (e.code === 'Escape' && !tabir.hidden) tutup();
  });

  return {
    /** Dikemas kini selepas sesi Identiti disemak (hub tidak menunggu rangkaian untuk dimuatkan). */
    setPeranan(p) { peranan = p; },
    semak,
    panel,
    terbuka: () => !tabir.hidden,
    tutup: () => { tabir.hidden = true; },
    dekat(pintu) {
      if (pintu === semasa && (pintu === null) === gesaan.hidden && tabir.hidden) return;
      semasa = pintu;
      gesaan.hidden = !pintu || !tabir.hidden;
      if (!pintu) return;
      const tertutup = pintu.bilik.jenis === 'akan-datang';
      gesaan.disabled = tertutup;
      gesaan.textContent = tertutup
        ? `${pintu.bilik.nama}: akan datang`
        : `Masuk ${pintu.bilik.nama} (E)`;
    },
  };
}
