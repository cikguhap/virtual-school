# Status kerja: Sekolah Maya (dikemas kini 10 Disember 2026)

## Ringkasan fasa

| Fasa | Perkara | Status |
|---|---|---|
| 1 | Item 1, 2, 3, 8, 9 (akses rak PBS, buang Jam, kualiti, kembali ke lobi, notis "MAAF, TIADA AKSES") | Siap, disahkan ("sah") dan di-commit |
| 2 | Item 4, 5, 6 (muzik latar, robot e-HAP, peta 3D hologram) | Siap, disahkan ("sah") dan di-commit |
| 3 | Item 7 (Aksi untuk semua peranan, Sembang untuk guru sahaja) | Kod siap, diuji (semua lulus) dan di-commit. **Belum disahkan ("sah")**. Pelayan dan Firebase belum dipasang. |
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

## Keputusan ujian (larian akhir, 10 Disember 2026)

| Ujian | Keputusan |
|---|---|
| `uji-token.js` (Identiti, tokenFirebase) | 30/30 lulus |
| Peraturan Firebase (targaryen, peraturan sebenar) | 41/41 lulus |
| Fasa 3, pelayar, 5 peranan × PC dan telefon (390px) | 636/636 lulus (PC 328, telefon 308) |
| Regresi Fasa 1 | 252/252 lulus |
| Regresi Fasa 2 | Semua lulus selepas ujian dibetulkan (lihat bawah) |

Ujian Fasa 3 menggunakan halaman sebenar, pelayan Apps Script yang disimulasi dan Firebase yang disimulasi dengan peraturan sebenar. Token disahkan dengan kunci awam simulasi.

- **Guru, guru disiplin dan pentadbir**: Aksi berfungsi di lobi dan semua bilik. Sembang berfungsi di lobi, PBS, e-RPH dan Disiplin, dengan label bilik, dan mesej guru lain kelihatan.
- **Pengawas dan murid**: Aksi berfungsi. Tiada butang Sembang dan tiada mesej dimuatkan. Identiti menolak token dengan `TIADA_AKSES`, dan Firebase menolak bacaan dan tulisan.
- **Profil dipalsukan kepada guru**:
  - Di lobi, halaman dimuat semula dan profil sebenar dipulihkan.
  - Di Bilik PBS, butang muncul, tetapi pelayan menolak dengan mesej "Sembang hanya untuk guru…", tiada mesej dibaca dan tiada operasi Firebase berjaya.

### Pembetulan selepas commit pertama

- **Pepijat laman (`src/main.js`)**: sebelum ini, avatar boleh digerakkan semasa animasi berjalan ke sofa tanpa bangun. Kini tiada gerakan semasa animasi itu.
- **Skrip ujian**:
  - Ujian lari kini bermula dari kedudukan tetap.
  - Ujian pintasan dipindahkan ke Bilik PBS.
  - Semakan Fasa 2 yang menjangka versi 2.4.0 dikemas kini kepada 2.5.0.

### Regresi Fasa 2

- **Larian penuh**: 216 lulus dan 9 gagal.
  - 7 kegagalan e-HAP berlaku kerana ujian menjangka teks "Versi lobi semasa: 2.4.0". Jangkaan ini dikemas kini kepada 2.5.0.
  - 2 lagi kegagalan ialah masa tamat log masuk untuk rahim (telefon). Larian terhenti di situ, jadi ashira dan aiman (telefon) belum diuji.
- **Larian ulang** untuk rahim, ashira dan aiman (telefon): 93 lulus, 0 gagal.

Tangkapan skrin ada dalam `Documents/sekolah-maya-muat-naik/tangkapan-fasa3/` dan sudah disemak secara visual, termasuk pada telefon. Skrip ujian (`f1/uji-fasa3.js`, `f1/rangka25.js`) berada dalam folder scratchpad sesi, yang boleh dipadam oleh sistem.

## Langkah seterusnya

1. Tunjukkan tangkapan skrin Fasa 3 kepada pengguna dan tunggu "sah".
2. Pemasangan, hanya selepas arahan pengguna:
   1. Pasang Identiti 2.5 ke deployment yang sama dengan clasp (`--user kedua`, folder `pelayan-2.5/identiti`).
   2. Pengguna menjalankan langkah dalam `PANDUAN-SEMBANG.md` (kunci akaun perkhidmatan dan peraturan Firebase).
   3. Push empat repo ke GitHub.
3. Fasa 4 (item 10): hantar pelan dahulu dan tunggu persetujuan.

## Isu kosmetik yang diketahui

- e-HAP boleh muncul di hadapan kamera semasa kesan hologram ketika masuk bilik (sejak Fasa 2).
