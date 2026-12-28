/* Laporan disiplin (statistik kes dan senarai murid) dipaparkan terus di atas hologram, tanpa membuka Bilik Disiplin.
   Data dan akses dikawal oleh pelayan Bilik Disiplin; tiada data murid disimpan pada peranti. */
const BULAN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
const buat = (tag, kelas, teks) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (teks != null) e.textContent = teks; return e; };
const tarikh = (s) => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : '-'; };

function carta(tajuk, L = []) {
  const s = buat('section', 'l-kad'), maks = Math.max(1, ...L.map((x) => x.n));
  s.append(buat('h3', '', tajuk));
  if (!L.length) s.append(buat('p', 'l-nota', 'Tiada data.'));
  for (const x of L) {
    const b = buat('div', 'l-baris'), bar = buat('div', 'l-bar'), i = buat('i');
    i.style.width = `${Math.max(4, (x.n / maks) * 100)}%`; bar.append(i);
    b.append(buat('span', '', x.k), buat('b', '', String(x.n)), bar); s.append(b);
  }
  return s;
}

function statistik(d, isi) {
  const u = buat('div', 'l-ubin');
  for (const [t, n] of [['Jumlah kes', d.jumlah], ['Murid terlibat', d.murid], ['Murid berulang', d.ulang], ['Kes bulan ini', d.bulanIni]]) {
    const k = buat('div'); k.append(buat('b', '', String(n ?? 0)), buat('span', '', t)); u.append(k);
  }
  const bulan = (d.ikutBulan || []).map((x) => ({ n: x.n, k: `${BULAN[Number(String(x.k).slice(5, 7)) - 1] || x.k} ${String(x.k).slice(0, 4)}` }));
  isi.append(u, carta('Kes mengikut bulan', bulan), carta('Kategori kes', d.ikutKategori), carta('Tingkatan', d.ikutTingkatan),
    carta('Kelas (10 teratas)', d.ikutKelas), carta('Tempat kejadian', d.ikutTempat), carta('Tindakan diambil', d.ikutTindakan));
}

function murid(d, isi) {
  const semua = d.senarai || [], alat = buat('div', 'l-alat'), cari = buat('input'), pilih = buat('select'), kira = buat('p', 'l-nota'), senarai = buat('ol', 'l-murid');
  cari.type = 'search'; cari.placeholder = 'Cari nama atau kelas'; cari.setAttribute('aria-label', 'Cari nama atau kelas'); pilih.setAttribute('aria-label', 'Tapis kelas');
  pilih.append(new Option('Semua kelas', ''), ...[...new Set(semua.map((m) => m.kelas).filter(Boolean))].sort().map((k) => new Option(k, k)));
  const lukis = () => {
    const q = cari.value.trim().toUpperCase(), k = pilih.value;
    const D = semua.filter((m) => (!k || m.kelas === k) && (!q || `${m.nama} ${m.kelas}`.toUpperCase().includes(q)));
    kira.textContent = D.length ? `${D.length} murid · ${D.reduce((a, m) => a + (m.kes || 0), 0)} kes` : 'Tiada murid dijumpai.';
    senarai.replaceChildren(...D.map((m, i) => {
      const li = buat('li'), t = buat('div');
      t.append(buat('strong', '', m.nama), buat('span', '', `${m.kelas || 'Tiada kelas'} · terakhir ${tarikh(m.terakhir)}`), buat('span', '', (m.kategori || []).join(', ')));
      li.append(buat('span', 'l-bil', String(i + 1)), t, buat('b', '', `${m.kes} kes`)); return li;
    }));
  };
  cari.oninput = lukis; pilih.onchange = lukis; alat.append(cari, pilih); isi.append(alat, kira, senarai); lukis();
}

/** panggil(fn, kod): memulangkan data daripada pelayan. tutup: dipanggil apabila pengguna menekan Tutup.
 *  Memulangkan { buka(jenis, kod, unit), sorok(), terbuka() }; jenis ialah 'statistik' atau 'murid'. */
export function sediaLaporan({ panggil, tutup }) {
  const kotak = buat('section'), kad = buat('div', 'l-panel'), kepala = buat('header'), tajuk = buat('h2'), x = buat('button', '', 'Tutup'), nota = buat('p', 'l-nota'), isi = buat('div', 'l-isi');
  kotak.id = 'laporan'; kotak.hidden = true; kotak.setAttribute('role', 'dialog'); kotak.setAttribute('aria-modal', 'true'); kotak.setAttribute('aria-labelledby', 'laporanTajuk');
  tajuk.id = 'laporanTajuk'; nota.setAttribute('role', 'status'); x.type = 'button'; x.onclick = tutup;
  kepala.append(tajuk, x); kad.append(kepala, nota, isi); kotak.append(kad); document.body.append(kotak);
  kotak.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') tutup(); });
  let giliran = 0;
  async function muat(jenis, kod) {
    const g = ++giliran; isi.replaceChildren(); nota.textContent = 'Memuatkan laporan…';
    try {
      const d = await panggil(jenis === 'statistik' ? 'statistikUnit' : 'senaraiUnit', kod);
      if (g !== giliran) return;
      nota.textContent = `Sumber: laporan MyDisiplin${d.kemaskini ? ` · dikemas kini ${d.kemaskini}` : ''}. Maklumat sulit untuk guru disiplin.`;
      (jenis === 'statistik' ? statistik : murid)(d, isi);
    } catch (e) {
      if (g !== giliran) return;
      nota.textContent = e.message; const b = buat('button', '', 'Cuba lagi'); b.onclick = () => muat(jenis, kod); isi.replaceChildren(b);
    }
  }
  return {
    buka(jenis, kod, unit) { tajuk.textContent = jenis === 'statistik' ? `Statistik kes ${kod}` : `Senarai murid ${kod}`; kotak.setAttribute('data-unit', unit); kotak.hidden = false; kad.scrollTop = 0; x.focus({ preventScroll: true }); muat(jenis, kod); },
    sorok() { giliran++; kotak.hidden = true; isi.replaceChildren(); },
    terbuka: () => !kotak.hidden,
  };
}
