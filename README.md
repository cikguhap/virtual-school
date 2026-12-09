# Sekolah Maya SMK Bugaya II (Fasa 1)

Hub 3D sebagai pintu masuk ke bilik-bilik sedia ada. Laman statik, tiada proses binaan.
Mod solo: tiada data dihantar keluar. Three.js 0.170.0 dimuat dari CDN jsDelivr,
jadi Internet diperlukan.

## Uji pada komputer

Jangan buka `index.html` terus daripada folder (pelayar akan menyekatnya). Dalam folder projek:

    npx http-server -c-1 -p 8080

Kemudian buka http://localhost:8080

## Menambah bilik

Edit `config/rooms.json` sahaja. Pintu disusun mengikut susunan dalam fail.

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
| `jenis` | `sedia-ada`, `terhad` atau `akan-datang` |
| `warna` | warna pintu, contohnya `#2f6fed` |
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

  `dari` ialah `id` bilik dalam `rooms.json` (contohnya `pbs`). Bilik itu ditanda "Anda baru dari sini".
- Pengguna yang memilih "kurangkan gerakan" dalam tetapan peranti mendapat animasi yang lebih pendek.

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

## Akses terhad

Peranan semasa sentiasa "murid" (`src/auth.js`). Pintu `terhad` hanya memaparkan amaran
dengan butang "Teruskan". **Ini bukan kawalan keselamatan**: repositori awam mendedahkan semua
URL, jadi bilik terhad mesti mempunyai log masuk sendiri.

## Fail

| Fail | Fungsi |
|---|---|
| `index.html`, `gaya.css` | antara muka |
| `src/main.js` | permulaan, gerakan, kamera, kualiti |
| `src/dunia.js` | lantai, dinding, pintu |
| `src/avatar.js`, `src/kawalan.js` | watak dan kawalan |
| `src/ui.js` | gesaan dan panel |
| `src/auth.js` | stub Fasa 2 |
| `src/realtime.js` | stub Fasa 3 (dimatikan) |
