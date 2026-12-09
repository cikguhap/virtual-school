# Sekolah Maya SMK Bugaya II

Lobi portal 3D (atrium berteknologi tinggi) sebagai pintu masuk ke bilik-bilik sedia ada.
Laman statik, tiada proses binaan.
Mod solo: tiada data dihantar keluar. Three.js 0.170.0 dimuat dari CDN jsDelivr,
jadi Internet diperlukan.

## Uji pada komputer

Jangan buka `index.html` terus daripada folder (pelayar akan menyekatnya). Dalam folder projek:

    npx http-server -c-1 -p 8080

Kemudian buka http://localhost:8080

## Menambah bilik

Edit `config/rooms.json` sahaja. Gerbang portal disusun separuh bulatan, dari kiri ke kanan
mengikut susunan dalam fail; jaraknya dilaraskan sendiri mengikut bilangan bilik. Gerbang, laluan
LED, pin pada meja peta dan papan arah semuanya dijana daripada fail ini.

Ikon pada papan gerbang ditetapkan mengikut `id` dalam `src/gerbang.js` (`IKON`); bilik baharu
tanpa ikon mendapat ikon pintu.

    {
      "id": "kaunseling",
      "nama": "Bilik Kaunseling",
      "url": "https://contoh.github.io/bilik-kaunseling/",
      "jenis": "sedia-ada",
      "warna": "#d6336c",
      "peranan-dibenarkan": ["murid", "guru", "pengawas"]
    }

| Medan | Maksud |
|---|---|
| `id` | nama pendek yang unik |
| `nama` | teks pada papan tanda |
| `url` | alamat bilik, mesti bermula `https://` |
| `jenis` | `sedia-ada` (portal berpusar), `terhad` (imbasan merah, ikon kunci) atau `akan-datang` (panel tertutup) |
| `warna` | warna gerbang dan laluan LED, contohnya `#2f6fed` |
| `peranan-dibenarkan` | senarai peranan |
| `pilihan` | (pilihan) senarai `{ "nama", "url" }` jika satu pintu mempunyai beberapa destinasi |

Pisahkan setiap bilik dengan koma. Jika halaman memaparkan "Gagal memuatkan", biasanya ada
koma atau tanda petik yang tertinggal.

## Jam hi-tech (pindah bilik)

- Tekan butang **Jam** (atau kekunci Q): paparan bertukar kepada orang pertama dengan jam di tangan.
- Ketik jam (atau E / Enter): jam dizum dan senarai bilik dipaparkan. Senarai dibina daripada `config/rooms.json`.
- Pilih bilik: paparan bertukar kepada orang ketiga, avatar lenyap bergaya hologram, kemudian bilik dibuka.
- Pintu keluar dalam setiap bilik membuka hub dengan jam sudah di tangan:

      https://cikguhap.github.io/virtual-school/?jam=1&dari=<id bilik>

  `dari` ialah `id` bilik dalam `rooms.json` (contohnya `pbs`). Bilik itu ditanda "Anda baru dari sini"
  dalam jam dan pada gerbangnya, dan avatar muncul di hadapan gerbang itu.
- Pengguna yang memilih "kurangkan gerakan" dalam tetapan peranti mendapat animasi yang lebih pendek.

## Watak

Butang **Watak** membuka pemilih: murid/guru, jantina, rambut atau tudung, warna baju dan kulit.
Pilihan disimpan dalam peranti sahaja (`localStorage`, kunci `sekolah-maya-watak`); tiada data dihantar.
Avatar ialah `src/watak.js`, disalin daripada sumber Bilik PBS supaya rupanya sama.

## Kualiti dan prestasi

- Dua lampu sahaja; benda bercahaya menggunakan bahan tanpa pencahayaan. Geometri statik digabungkan
  mengikut bahan (lebih kurang 100 draw call keseluruhan).
- **Kualiti: Rendah**: tanpa bayang, tekstur separuh saiz, resolusi 0.75, tiada antialias. Dipilih sendiri
  untuk peranti 4 teras atau kurang; pilihan pengguna disimpan.
- "Kurangkan gerakan" dalam tetapan peranti menghentikan putaran portal, model peta dan hologram penyambut.

## Mengganti URL

Cari bilik itu dalam `config/rooms.json` dan tukar nilai `url` (atau `url` dalam `pilihan`).
Salin tepat, termasuk huruf besar-kecil dan garis serong di hujung.
Semua URL semasa sudah diisi; tiada pemegang tempat.

## Menerbitkan ke GitHub Pages

1. Di github.com, cipta repositori awam bernama `virtual-school` (tanpa README).
2. Dalam folder projek, jalankan:

        git remote add origin https://github.com/cikguhap/virtual-school.git
        git push -u origin main

3. Di GitHub, buka **Settings** › **Pages**.
4. Pada **Source**, pilih **Deploy from a branch**.
5. Pilih `main` dan `/ (root)`, kemudian tekan **Save**.
6. Tunggu beberapa minit, kemudian buka https://cikguhap.github.io/virtual-school/

## Portal warp hologram (lobi 2.1)

- Perkara pertama di pautan induk ialah **log masuk (ID + kata laluan)**. Lobi 3D dimuat turun serentak dan dipaparkan selepas log masuk (`src/sesi-awal.js`).
- Setiap bilik ialah **portal warp**: bulatan bercahaya di lantai, pusaran, silinder hologram bertulis nama bilik (`src/gerbang.js`).
- **Berjalan ke dalam bulatan** portal: jam tangan diangkat dan dizum secara automatik, memaparkan nama bilik dengan butang **Masuk** dan **Batal**
  (Matematik: Tingkatan 4 / Tingkatan 5; akan datang: Tutup sahaja). Enter = Masuk, Escape = Batal.
  Selepas Batal, portal yang sama tidak dicetus semula sehingga pengguna melangkah keluar.
- Gesaan "Masuk bilik (E)" telah dibuang. Menu jam (Q) masih boleh digunakan untuk memilih bilik dari mana-mana.
- **Bunyi** (`src/bunyi.js`, Web Audio, tiada fail audio): dengung portal ikut jarak, masuk zon, jam diangkat, zum, tik butang, Masuk (warp), Batal.
  Butang 🔊 / 🔇 di tepi kanan; pilihan disimpan dalam peranti.
## Pautan induk: log masuk sekali di lobi

Semua pengguna bermula di https://cikguhap.github.io/virtual-school/ dan log masuk sekali melalui
pelayan Identiti. Token sesi disimpan dalam `localStorage` (kunci `sekolah-maya-identiti`) asal
cikguhap.github.io, jadi dikongsi oleh semua bilik. Token **tidak pernah** diletakkan dalam URL.

- **Bilik** (PBS, e-RPH, Disiplin, Matematik T4/T5) memuatkan `bilik/pengawal.js` dalam `<head>`.
  Tiada sesi: ke lobi dengan `?kembali=<id>`; selepas log masuk, lobi menghantar semula ke bilik itu.
  Sesi tamat: ke lobi (`?sebab=tamat`). Tiada akses ke bilik itu: lobi memaparkan "Tiada akses".
- **Log keluar** di mana-mana bilik (atau di tab lain) membatalkan sesi Identiti dan kembali ke lobi (`?keluar=1`).
- **Tiada gelung:** pengawal berhenti selepas 3 ubah hala dalam 60 saat dan memaparkan "Sesi bermasalah".
  Luar talian tanpa sesi: mesej, bukan ubah hala.
- **Aplikasi (PWA)** hanya boleh dipasang dari lobi (`manifest.webmanifest`, skop `/`). Bilik tidak lagi mempunyai
  manifest. Aplikasi bilik lama yang dibuka dalam mod aplikasi diarahkan ke lobi (`?aplikasi-lama=<id>`).
- **Gerbang ikut peranan** (`peranan-dibenarkan` dalam `config/rooms.json`): murid, guru, pengawas, pentadbir.
  Bagi PBS, e-RPH dan Disiplin, akaun juga mesti mempunyai ID bilik itu dalam Sheet Identiti.
  Pentadbir melihat semua gerbang, termasuk Portal Pentadbir.
- Menampal repo bilik: `node alat/tampal-bilik.mjs <pbs|erph|disiplin|matematik-t4|matematik-t5> <folder repo>`.

Semakan peranan di lobi hanya panduan paparan. Repositori awam mendedahkan semua URL; kawalan
akses sebenar dibuat oleh pelayan setiap bilik.
## Fail

| Fail | Fungsi |
|---|---|
| `index.html`, `gaya.css` | antara muka |
| `src/main.js` | permulaan, gerakan, kamera, kualiti, mod jam/watak |
| `src/dunia.js` | menghimpun lobi, gerbang dan meja peta; perlanggaran |
| `src/lobi.js` | bilik gaya Bilik Disiplin: lantai putih, permaidani, dinding, siling, lampu, kaunter, sofa, pokok |
| `src/gerbang.js` | portal warp hologram, laluan LED, papan arah |
| `src/peta.js` | meja peta hologram |
| `src/tekstur.js` | tekstur yang dilukis pada canvas (tiada fail imej) |
| `src/avatar.js`, `src/watak.js` | avatar dan pemilih Watak |
| `src/kawalan.js` | papan kekunci dan joystick |
| `src/jam.js`, `src/hologram.js` | jam hi-tech dan kesan lenyap |
| `src/ui.js` | panel maklumat |
| `src/sesi-awal.js` | log masuk sebelum lobi 3D, `?kembali=` |
| `src/bunyi.js` | kesan bunyi |
| `src/auth.js`, `src/identiti.js` | sesi Identiti, peranan, gerbang dibenarkan, sasaran `?kembali=` |
| `src/masuk.js` | kad log masuk dan tukar kata laluan |
| `src/pasang.js`, `sw.js`, `manifest.webmanifest`, `ikon/` | aplikasi Sekolah Maya (PWA) |
| `bilik/pengawal.js`, `bilik/identiti-bilik.js` | disalin ke setiap repo bilik |
| `src/realtime.js` | stub Fasa 3 (dimatikan) |
