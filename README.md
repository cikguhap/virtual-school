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
LED dan pin pada meja peta semuanya dijana daripada fail ini.

Ikon pada papan gerbang ditetapkan mengikut `id` dalam `src/gerbang.js` (`IKON`); bilik baharu
tanpa ikon mendapat ikon pintu.

    {
      "id": "kaunseling",
      "nama": "Bilik Kaunseling",
      "url": "https://contoh.github.io/bilik-kaunseling/",
      "jenis": "sedia-ada",
      "warna": "#d6336c"
    }

| Medan | Maksud |
|---|---|
| `id` | nama pendek yang unik |
| `nama` | teks pada papan tanda |
| `url` | alamat bilik, mesti bermula `https://` |
| `jenis` | `sedia-ada` (portal berpusar), `terhad` (imbasan merah, ikon kunci) atau `akan-datang` (panel tertutup) |
| `warna` | warna gerbang dan laluan LED, contohnya `#2f6fed` |
| `pilihan` | (pilihan) senarai `{ "nama", "url" }` jika satu pintu mempunyai beberapa destinasi |

Sejak 2.2 semua gerbang dipaparkan dan boleh dimasuki oleh semua pengguna (tiada lagi `peranan-dibenarkan`).
Had akses dikenakan di dalam bilik, oleh pelayan bilik itu (lihat "Akses ikut peranan" di bawah).

Pisahkan setiap bilik dengan koma. Jika halaman memaparkan "Gagal memuatkan", biasanya ada
koma atau tanda petik yang tertinggal.

## Pindah bilik

- Bilik dimasuki dengan berjalan ke gerbang portal (jam tangan muncul automatik dengan Masuk / Batal).
  Butang "Jam (Q)" dan pintasan Q dibuang dalam 2.3.0.
- Pintu keluar dalam setiap bilik membuka lobi dalam paparan biasa:

      https://cikguhap.github.io/virtual-school/?dari=<id bilik>

  `dari` ialah `id` bilik dalam `rooms.json` (contohnya `pbs`). Gerbangnya ditanda "Anda baru dari sini"
  dan avatar muncul di hadapan gerbang itu. Parameter lama `?jam=1` diabaikan.
- **Kualiti** (Tinggi / Rendah): lalai Tinggi, disimpan bagi setiap pengguna (`sekolah-maya-kualiti:<id>`).
  Di telefon, mod Tinggi menggunakan tekstur separuh saiz; lampu titik dihadkan kepada 4.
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
- Gesaan "Masuk bilik (E)" dan menu jam (Q) telah dibuang.
- **Bunyi**: lihat bahagian lobi 2.2.

## Lobi 2.2: log masuk dan pilih watak sekali, akses di dalam bilik, bunyi

**Aliran:** pautan induk -> Log masuk Sekolah Maya -> Pilih watak (sekali selepas setiap log masuk) -> Lobi -> masuk mana-mana
bilik -> bergerak dalam bilik -> Log keluar.

- **Satu papan sambutan** di dinding utara: "WELCOME TO SMK BUGAYA II / VIRTUAL SCHOOL". Tiang papan arah dan papan
  sambutan lain (kaunter, hologram penyambut) dibuang.
- **Pilih watak sekali:** `src/masuk.js` menetapkan bendera `sekolah-maya-pilih` selepas log masuk; kad Watak lobi dibuka
  sekali dan bendera dibuang apabila kad ditutup. Log keluar dari sistem lalu log masuk semula: kad dipaparkan semula.
  Jika log masuk terus ke bilik (`?kembali=`), kad pilih watak bilik itu yang dipaparkan.
- **Bilik tanpa skrin log masuk / pilih watak** (`bilik/watak-bilik.js`): watak lobi (`sekolah-maya-watak`) disalin ke
  format bilik (`upp_watak`, `erph_watak`, `disiplin_watak`) sebelum aplikasi bilik bermula; kad log masuk disorok dan
  kad pilih watak dihantar secara automatik. Butang Watak dalam bilik kekal; pilihan baharu disalin semula ke lobi.
- **Log keluar dalam bilik** (`bilik/jam-bilik.js`): jam hi-tech dengan **Kembali ke lobi** (kesan lenyap hologram,
  lobi `?dari=<id>`, sesi dan watak kekal) dan **Log keluar dari sistem** (watak berjalan ke pintu keluar bilik,
  sesi Identiti dibatalkan untuk semua bilik, skrin log masuk Sekolah Maya).
- **Bunyi** (`src/bunyi.js`, Web Audio, tiada fail audio, gaya enjin bunyi Bilik e-RPH): langkah kaki (jubin / permaidani),
  dengung portal ikut jarak, masuk portal, gerbang berkunci, panel dibuka/ditutup, klik dan tuding butang, jam
  dibuka/ditutup/dizum, pilih bilik, lenyap hologram, meja peta, T4/T5, Watak (pilih, simpan), kualiti, log masuk
  berjaya/gagal. Butang 🔊 / 🔉 / 🔇 (hidup / perlahan / senyap) disimpan dalam `sekolah-maya-bunyi` (0/1/2) dan
  dikongsi dengan jam bilik. Bunyi bermula selepas sentuhan atau klik pertama; tidak bergantung pada kualiti grafik.

### Akses ikut peranan (dikuatkuasakan di pelayan bilik)

| Peranan (lajur Peranan, Sheet Identiti) | Akses |
|---|---|
| `guru disiplin` | semua skrin, rak dan pautan di semua bilik |
| `guru` | semua, kecuali skrin Bilik Guru Disiplin dan Bilik Pengawas |
| `pengawas` | skrin Bilik Pengawas, Modul Matematik T4/T5 |
| `murid` | Modul Matematik T4/T5 sahaja |
| `pentadbir` | semua |

Semua bilik boleh dimasuki dan dijelajah. Pelayan bilik (Apps Script, folder `pelayan-2.2`) tidak menghantar pautan
atau data kepada peranan yang tidak dibenarkan; dalam bilik, skrin/rak itu memaparkan notis hologram **Tiada akses**.
Menampal repo bilik 2.2: `node alat/tampal-bilik-22.mjs <pbs|erph|disiplin> <folder repo>`.

## Pautan induk: log masuk sekali di lobi

Semua pengguna bermula di https://cikguhap.github.io/virtual-school/ dan log masuk sekali melalui
pelayan Identiti. Token sesi disimpan dalam `localStorage` (kunci `sekolah-maya-identiti`) asal
cikguhap.github.io, jadi dikongsi oleh semua bilik. Token **tidak pernah** diletakkan dalam URL.

- **Bilik** (PBS, e-RPH, Disiplin, Matematik T4/T5) memuatkan `bilik/pengawal.js` dalam `<head>`.
  Tiada sesi: ke lobi dengan `?kembali=<id>`; selepas log masuk, lobi menghantar semula ke bilik itu.
  Sesi tamat: ke lobi (`?sebab=tamat`).
- **Log keluar** di mana-mana bilik (atau di tab lain) membatalkan sesi Identiti dan kembali ke lobi (`?keluar=1`).
- **Tiada gelung:** pengawal berhenti selepas 3 ubah hala dalam 60 saat dan memaparkan "Sesi bermasalah".
  Luar talian tanpa sesi: mesej, bukan ubah hala.
- **Aplikasi (PWA)** hanya boleh dipasang dari lobi (`manifest.webmanifest`, skop `/`). Bilik tidak lagi mempunyai
  manifest. Aplikasi bilik lama yang dibuka dalam mod aplikasi diarahkan ke lobi (`?aplikasi-lama=<id>`).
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
| `src/gerbang.js` | portal warp hologram, laluan LED |
| `src/peta.js` | meja peta hologram |
| `src/tekstur.js` | tekstur yang dilukis pada canvas (tiada fail imej) |
| `src/avatar.js`, `src/watak.js` | avatar dan pemilih Watak |
| `src/kawalan.js` | papan kekunci dan joystick |
| `src/jam.js`, `src/hologram.js` | jam hi-tech dan kesan lenyap |
| `src/ui.js` | panel maklumat |
| `bilik/watak-bilik.js`, `bilik/jam-bilik.js` | (2.2) watak lobi dalam bilik; jam Log keluar dan notis Tiada akses dalam bilik |
| `src/sesi-awal.js` | log masuk sebelum lobi 3D, `?kembali=` |
| `src/bunyi.js` | kesan bunyi |
| `src/auth.js`, `src/identiti.js` | sesi Identiti, peranan, gerbang dibenarkan, sasaran `?kembali=` |
| `src/masuk.js` | kad log masuk dan tukar kata laluan |
| `src/pasang.js`, `sw.js`, `manifest.webmanifest`, `ikon/` | aplikasi Sekolah Maya (PWA) |
| `bilik/pengawal.js`, `bilik/identiti-bilik.js` | disalin ke setiap repo bilik |
| `src/realtime.js` | stub Fasa 3 (dimatikan) |

## Lobi 2.4: muzik latar, robot e-HAP, peta 3D hologram

- **Muzik latar** (`src/muzik.js`): gubahan asal Sekolah Maya, dijana terus dengan Web Audio (tiada fail lagu, bebas
  hak cipta). Ambien D major 76 BPM: pad, arpeggio bergema, bes, loceng; kitaran 8 bar berselang bahagian A/B dengan
  corak berbiji. Ikut butang bunyi (hidup / perlahan / senyap), bermula selepas sentuhan pertama, berhenti apabila tab
  disembunyikan, dan menurun perlahan (1.2 s) apabila masuk bilik melalui portal atau peta.
- **e-HAP** (`src/ehap.js`, jawapan dalam `src/ehap-ilmu.js`): robot terapung (rupa e-HAP Bilik PBS) meronda di
  bulatan 4.3 m sekeliling meja peta, berhenti jika pengguna di hadapannya. Tekan robot: panel sembang dengan salam,
  8 butang soalan lazim dan kotak tanya kata kunci. Jawapan akses ikut peranan pengguna. Tiada perkhidmatan AI luar;
  kemas kini `ehap-ilmu.js` apabila bilik atau peraturan berubah.
- **Peta 3D hologram** (`src/peta.js`): model kecil setiap bilik (PBS: rak fail, e-RPH: skrin hologram, Disiplin
  bersambung Bilik Pengawas, Matematik: blok T4 dan T5, Ruang Masa Nyata: kubah, Portal Pentadbir: menara), disusun
  mengikut urutan gerbang di sekeliling teras "Lobi" dengan laluan cahaya beranimasi; titik kuning = kedudukan anda.
  Tekan model untuk masuk (serlah + kesan lenyap hologram). Bilik akan datang kelabu pudar ("Akan datang").
  Isian, garis dan laluan masing-masing satu draw call.

## Lobi 2.5: Aksi dan Sembang

- **Aksi** (`src/aksi.js`) tersedia untuk semua peranan, dengan senarai yang sama seperti Bilik PBS:
  - lari (togol, atau tahan Shift)
  - lompat (Space)
  - duduk di sofa: berjalan ke sofa lobi terdekat
  - duduk di lantai
  - twist, sumazau, mengalai, zapin dan silat (kekunci 1 hingga 5)
  - tarian random (kekunci 6)
  - tidur dan berdiri

  Watak kembali biasa apabila pengguna berjalan. Bilik PBS, e-RPH dan Disiplin sudah mempunyai butang Aksi masing-masing.
- **Sembang** (`bilik/sembang-sm.js`, disalin ke setiap bilik) ialah satu saluran Firebase yang dikongsi oleh lobi, PBS, e-RPH dan Disiplin. Setiap mesej dilabel dengan bilik pengirim. Sembang ini **hanya untuk guru, guru disiplin dan pentadbir**, dan sekatan dikuatkuasakan di pelayan:
  - `Identiti.tokenFirebase` hanya mengeluarkan custom token (dengan tuntutan `peranan` dan `nama`) kepada tiga peranan itu.
  - Peraturan Realtime Database pada laluan `sembang/` menyemak `auth.token.peranan`.

  Murid dan pengawas tidak melihat butang Sembang. Walaupun profil peranti dipalsukan, mereka tetap tidak dapat membaca mesej. Sembang lama Bilik PBS disekat. Panduan penyediaan (kunci akaun perkhidmatan dan peraturan) ada dalam `sekolah-maya-muat-naik/pelayan-2.5/PANDUAN-SEMBANG.md`.
