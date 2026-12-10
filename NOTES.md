# Status kerja: Sekolah Maya (dikemas kini 10 Disember 2026)

## Ringkasan fasa

| Fasa | Perkara | Status |
|---|---|---|
| 1 | Item 1, 2, 3, 8, 9 (akses rak PBS, buang Jam, kualiti, kembali ke lobi, notis "MAAF, TIADA AKSES") | Siap, disahkan ("sah") dan di-commit |
| 2 | Item 4, 5, 6 (muzik latar, robot e-HAP, peta 3D hologram) | Siap, disahkan ("sah") dan di-commit |
| 3 | Item 7 (Aksi untuk semua peranan, Sembang untuk guru sahaja) | Kod siap dan di-commit atas permintaan pengguna. **Belum disahkan ("sah")**. Pelayan dan Firebase belum dipasang. |
| 4 | Item 10 (subjek e-RPH ikut guru) | Belum bermula; pelan perlu dihantar dahulu |

Tiada apa-apa yang sudah di-push ke GitHub atau dipasang (deploy).

## Fasa 3: yang sudah siap

### Versi baharu

| Laman | Versi |
|---|---|
| Lobi | 2.5.0 |
| PBS | 0.9.15 |
| e-RPH | 1.18 |
| Disiplin | 0.12 |

### Aksi di lobi (`src/aksi.js`)

- Mengandungi 12 aksi yang sama seperti Bilik PBS: lari, lompat, duduk di sofa (ke sofa lobi terdekat), duduk di lantai, twist, sumazau, mengalai, zapin, silat, random, tidur dan berdiri.
- Pintasan papan kekunci: Shift, Space dan 1 hingga 6.
- Watak kembali biasa apabila pengguna berjalan.
- PBS, e-RPH dan Disiplin sudah ada Aksi. Ujian mengesahkan semua 12 aksi PBS wujud di setiap bilik untuk semua peranan.

### Sembang dikongsi (`bilik/sembang-sm.js`)

- Modul ini disalin ke PBS, e-RPH dan Disiplin. Semua tempat berkongsi satu saluran `sembang/`, dan setiap mesej dilabel dengan lokasi pengirim (Lobi, Bilik PBS, Bilik e-RPH atau Bilik Disiplin).
- Butang Sembang hanya dipaparkan untuk guru, guru disiplin dan pentadbir. Panel dan butang sembang lama PBS disorok.
- Penguatkuasaan di pelayan (bukan sekadar menyorok butang):
  - Identiti `tokenFirebase` mengeluarkan custom token RS256 dengan tuntutan `peranan` dan `nama` kepada tiga peranan sahaja. Murid dan pengawas menerima `TIADA_AKSES`.
  - Peraturan Firebase baharu menyekat laluan `sembang/` mengikut `auth.token.peranan`. Nama dan uid mesti sepadan dengan token, teks dihadkan kepada 200 aksara, dan masa mestilah masa pelayan. Topik `sembang` lama dalam `bilik/acara` disekat, manakala kehadiran dan reaksi PBS kekal.
- `identiti-bilik.js` kini menyimpan profil apabila pengguna log masuk terus di bilik, supaya butang Sembang ikut peranan pengguna semasa.
- Jawapan e-HAP tentang Aksi dan Sembang serta README telah dikemas kini.

### Fail pelayan (di luar repo git)

Semua fail berikut berada dalam `Documents/sekolah-maya-muat-naik/pelayan-2.5/`:

- `identiti/Code.js`: tambahan `tokenFirebase`.
- `identiti/Setup.js`: tambahan menu "6. Sediakan kunci sembang (Firebase)".
- `firebase/database.rules.json`: peraturan baharu.
- `PANDUAN-SEMBANG.md`: langkah untuk pengguna (jana kunci, tampal dalam menu 6, terbitkan peraturan).
- `uji/simulasi25.js` dan `uji/uji-token.js`.

## Keputusan ujian

| Ujian | Keputusan |
|---|---|
| `uji-token.js` (Identiti) | 30/30 lulus |
| Peraturan Firebase (targaryen, peraturan sebenar) | 41/41 lulus |
| Ujian pelayar, 5 peranan × PC dan telefon (390px) | 620 lulus, 8 gagal pada larian pertama |

Ujian pelayar menggunakan halaman sebenar, pelayan Apps Script yang disimulasi dan Firebase yang disimulasi dengan peraturan sebenar.

- **Pentadbir, guru dan guru disiplin**: semua lulus pada PC dan telefon. Ini meliputi Aksi di lobi dan bilik, serta Sembang di lobi, PBS, e-RPH dan Disiplin, dengan label bilik dan mesej guru lain kelihatan.
- **Pengawas dan murid**: Aksi lulus. Tiada butang Sembang dan tiada mesej dimuatkan. Pelayan Identiti menolak token, dan Firebase menolak bacaan dan tulisan.
- **8 kegagalan pada larian pertama**: semuanya berpunca daripada skrip ujian, bukan laman.
  - Satu semakan menghantar tuntutan palsu terus ke simulator. Semakan ini sudah dibuang.
  - Ujian "profil dipalsukan" dijalankan di lobi, tetapi lobi memuat semula halaman dan membetulkan profil sendiri. Ujian ini sudah dipindahkan ke Bilik PBS.
- **Larian ulang untuk pengawas dan murid** (dihentikan atas permintaan pengguna, iaitu sebelum langkah terakhir murid/telefon selesai):
  - Semua semakan pintasan lulus. Dengan profil palsu "guru", butang muncul tetapi pelayan menolak dengan mesej "Sembang hanya untuk guru…", tiada mesej dibaca dan log Firebase tidak mencatat sebarang operasi yang berjaya.
  - Dua kegagalan baharu yang tidak muncul pada larian pertama, berkemungkinan disebabkan kedudukan avatar:
    - pengawas/PC: "lari lebih laju" mencatat 1.22 m berbanding 0.90 m, sedangkan ujian menjangkakan nisbah 1.4×. Avatar mungkin terlanggar dinding atau perabot.
    - pengawas/telefon: "berjalan = bangun dari sofa" gagal.

   Kedua-duanya perlu disiasat.

Tangkapan skrin ada dalam `Documents/sekolah-maya-muat-naik/tangkapan-fasa3/`. Skrip ujian ada dalam folder scratchpad sesi (`f1/uji-fasa3.js`, `f1/rangka25.js`); folder ini boleh dipadam oleh sistem.

## Langkah seterusnya

1. Siasat dua kegagalan baharu. Mulakan ujian lari dan sofa dari kedudukan tetap, dan semak sama ada `aksi.bergerak()` dipanggil semasa animasi ke sofa (`sibuk`).
2. Jalankan semula ujian penuh Fasa 3, serta regresi Fasa 1 dan Fasa 2. Ujian Fasa 2 menyemak versi 2.4.0, jadi semakan itu perlu dikemas kini kepada 2.5.0.
3. Tunjukkan tangkapan skrin kepada pengguna dan tunggu "sah". (Commit ini dibuat atas permintaan pengguna sebelum "sah".)
4. Pemasangan, hanya selepas arahan pengguna:
   1. Pasang Identiti 2.5 ke deployment yang sama dengan clasp (`--user kedua`, folder `pelayan-2.5/identiti`).
   2. Pengguna menjalankan langkah dalam `PANDUAN-SEMBANG.md` (kunci akaun perkhidmatan dan peraturan Firebase).
   3. Push empat repo ke GitHub.
5. Fasa 4 (item 10): hantar pelan dahulu dan tunggu persetujuan.

## Isu kosmetik yang diketahui

- e-HAP boleh muncul di hadapan kamera semasa kesan hologram ketika masuk bilik (sejak Fasa 2).
- Pada telefon, bar bawah e-RPH dan Disiplin kini mempunyai 4 butang (termasuk Sembang). Tangkapan skrin telefon belum disemak secara visual.
