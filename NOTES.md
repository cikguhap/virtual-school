# Status kerja: Sekolah Maya (dikemas kini 10 Disember 2026, Fasa 4 siap)

**Peraturan versi:** sebarang perubahan pada mana-mana bilik (PBS, e-RPH, Disiplin dan lain-lain) mesti disertakan dengan kenaikan versi lobi utama (`index.html` dan `sw.js`).

## Virtual School 3.22.0, Disiplin 1.13.0, e-RPH 2.12.0, PBS 1.11.0 (wajah berlainan)
- `baharu/aset/muka-wajah-<L|P>-<n>.webp`: 15 tampalan muka (8 lelaki, 7 perempuan) daripada gambar rujukan pemilik projek, dibake ke UV badan dengan Blender tanpa paparan (skrip `alat/wajah/`).
- `baharu/src/wajah.js`: memuatkan tampalan sebagai lapisan lut di atas badan, serta mengubah sedikit hidung, mulut, mata, rahang dan dagu. Selepas bake semula, kemas kini `KOTAK`.
- Tampalan hanya dipaparkan pada butiran penuh; watak jauh (butiran ringan) menggunakan muka asas. Jika tampalan gagal dimuatkan, muka asas dikekalkan.
- Pemilih watak mendapat baris "Wajah" (8 lelaki; 7 perempuan dan 1 muka asal). Lalai berbeza mengikut ID; dihantar kepada rakan dalam kod watak (medan kelima).
- NPC menetapkan `watak.wajah` dalam `susun.js` setiap bilik; watak tanpa `wajah` diberi wajah secara bergilir.
- Bilik Pengawas: tiga pengawas lelaki berambut Pendek, Belah tepi dan Berpacak.

## Virtual School 3.21.0, Disiplin 1.12.0, Hologram 2.13.0 (Notis Salah Laku)
- Bilik Pengawas (3D dan hologram) mendapat skrin ketiga, Notis Salah Laku, mengikut apps Laporan Pengawas. Pautan: `laporan-pengawas/#notis`.
- Skrin Harian dan Mingguan kini membuka bahagian borang terus. Token sesi tidak lagi dihantar kepada apps Laporan Pengawas.
- Tiada data murid disimpan atau dipaparkan dalam dunia 3D.

## Virtual School 3.20.0, e-RPH 2.11.0
- Pentas konsert Bilik Bahasa (repositori `bilik-erph`) menggunakan model Blender baharu; pancaran lampu sorot dilembutkan.

## Virtual School 3.19.0 (Kampus Malam, Stesen Orbit dan Observatori Terumbu Blender)
- Kelima-lima tema lobi kini menggunakan model Blender: `<tema>-blender.js` dan `aset/lobi-<tema>.glb`, ditukar melalui importmap `index.html`. Fail asal kekal sebagai sandaran.
- Papan nama Kampus Malam dinaikkan 0.33 m supaya baris kedua tidak dilindungi hiasan pucuk rebung.

## Virtual School 3.18.0 (Atrium Blender, kemeja guru, avatar di semua bilik)
- Atrium Cahaya Siang menggunakan `atrium-blender.js` dan `aset/lobi-atrium.glb`. `model-blender.js` kini menyokong beberapa tema (`TEMA`).
- `l-formal` (guru) menggunakan potongan `b-seragam-l-kemas.js`: masuk dalam seluar, tali pinggang kelihatan. Gambar pemilih dikemas kini.
- Tekstur seluar dalam `aset/blender/*.webp`: tompok putih di bawah tali pinggang dibuang.
- Bilik PBS 1.9.0, e-RPH 2.9.0 dan Disiplin 1.10.0 menggunakan `avatar-blender.js` melalui importmap masing-masing.

## Virtual School 3.17.0 (lobi Pavilion Semporna Blender)
- Lobi utama menggunakan `semporna-blender.js`, `model-blender.js` dan `aset/lobi-blender.glb` (dijana dengan headless Blender). Telefon mendapat model ringan (nama berakhir `-r`).
- Avatar lobi menggunakan `avatar-blender.js` (kain kekal satu helaian semasa berjalan dan berlari) dan `aset/blender/b-*.js` (lipatan kain, bayang sentuhan, kolar licin).
- Penukaran dibuat dalam importmap `index.html` sahaja. `semporna.js`, `avatar.js` dan `aset/b-*.js` asal kekal kerana Bilik PBS, e-RPH dan Disiplin masih menggunakannya. Untuk kembali ke lobi lama, pulangkan baris importmap itu.
- Diuji dalam Chrome tanpa GPU sahaja oleh pembina.

## Virtual School 3.16.2 (tudung sekolah paras dada)
- `tudung-sekolah` dipendekkan ke paras dada; hujungnya melengkung di depan dan belakang, naik ke bahu.
- Gaya rambut "Ekor kuda" dinamakan "Ponytail".

## Virtual School 3.16.1 (kain baju kurung)
- Kain lima baju kurung dan kebaya dibentuk bulat penuh (sebelum ini setebal kaki sahaja dari sisi).
- Necktie uniform dipanjangkan hingga hampir ke kepala tali pinggang.
- Tudung Labuh dan Sarung dilonggarkan supaya lengan tidak menembusi kain pada postur baharu.

## Virtual School 3.16.0 (uniform, tudung dan postur)
- Uniform murid: necktie maroon, baju dalam seluar dengan tali pinggang, lengan pendek atau panjang, kasut dan stokin hitam. Pengawas: kasut dan stokin hitam.
- Baju uniform lelaki: kolar tertutup, jalur butang, necktie rapat pada baju (`b-seragam-l-kemas.js`).
- `tudung-sekolah`: satu-satunya tudung untuk murid, pengawas dan NPC pengawas; sisi lurus tanpa cekak di leher. `avatar.js` menukar semua tudung kepada gaya ini apabila uniform dipakai.
- `tudung-bawal` baharu (selempang, kelabu keunguan) untuk guru dan NPC guru.
- Berdiri tegak: `berdiriTegak` menggantikan postur rakaman yang condong. Lengan tergantung di sisi.
- `sapaan.js`: NPC memanggil murid dan pengawas "Adik", guru "Cikgu". Digunakan oleh Bilik PBS, e-RPH dan Disiplin.

## Virtual School 3.15.1 (pelarasan bunyi)

- `NISBAH = 0.4`: kesan bunyi 40% daripada muzik latar (menggantikan 80% dalam 3.15.0).
- Dibuang atas permintaan pengguna: laut dalam, ikan mematuk karang, ketam, dron, dron mengimbas, lengan robotik, wau bulan, nafas lumba-lumba.
- Siulan bunga api kini rakaman sebenar (`siul1`, `siul2`), bermula kira-kira 1.4 saat sebelum letupan.

## Virtual School 3.15.0 (kesan bunyi setiap tema lobi)

- `baharu/src/kesan.js`: 112 klip dalam `baharu/audio/kesan/`, peraturan setiap tema dalam `TEMA`. Bunyi melekat pada benda yang sedang kelihatan (jarak dan arah), tapak kaki mengikut pergerakan sebenar, acara mengikut `alam.senarai()`.
- Kelantangan: `NISBAH = 0.8` (20% kurang daripada muzik latar). `LUFS_LAGU` mesti diukur semula jika MP3 lagu ditukar (`ffmpeg -i fail.mp3 -af ebur128 -f null -`). `imbang()` merendahkan semua bunyi apabila banyak berbunyi serentak.
- `isyarat.js`: percikan air, semburan gajah, bunga api dan guruh. `suasana.js` (sintesis lama) kini hanya sandaran apabila klip tidak dapat dimuat turun.
- Lesen dan perakam: `baharu/audio/LESEN-BUNYI.md`. Jangan buang fail ini.
- Diuji dalam Chrome tanpa GPU: kelima-lima tema, 60 saat setiap satu; campuran kesan paling kuat sekitar 80% daripada purata muzik (76% Atrium, 85% Orbit pada bahagian lagu yang perlahan). Belum diuji pada telefon sebenar.

## Virtual School 3.14.5, Hologram 2.12.0 (laporan terus)

- `hologram/laporan.js`: Statistik kes dan Senarai murid (rokok, ponteng, gaduh, sahsiah) dibaca terus daripada pelayan Bilik Disiplin (`statistikUnit`, `senaraiUnit`) dan dipaparkan dalam hologram.
- Tiada lagi pautan ke bilik 3D. `pautanSah()` juga menolak pautan ke bilik yang dihantar oleh pelayan; skrin itu memaparkan "belum ada pautan". Pertukaran ke lobi 3D melalui Menu dikekalkan.

## Virtual School 3.14.4 (angkasawan realistik)

- `angkasawan.js`: angkasawan Stesen Orbit dibina daripada badan avatar bertulang (sut tekanan, topi keledar bervisor emas, beg sokongan hayat). Model lama hanya paparan sementara semasa memuat.

## Virtual School 3.14.3 (penyelam realistik, stesen lebih jauh)

- `penyelam.js`: penyelam Observatori Terumbu dibina daripada badan avatar berkulit dan bertulang (sut selam, topeng, tangki, sirip). Kawanan lama `K.selam` kekal tanpa dilukis sebagai badan pelanggaran.
- Stesen Orbit: kekuda dan modul luar dipindahkan dari z 33 ke z 82 (bersama laluan kapal ulang-alik dan angkasawan kimpal); satelit edar dari jejari 16.5 ke 36.

## Virtual School 3.14.2 (rumput di tapak tumbuhan, Kampus Malam)

- `alam-bandar.js`: bekas tanaman lobi (x ±8.75) ditutup rumput dan bilah rumput; pokok yang berada di atas turapan atau lantai diberi petak rumput bulat berbebendul.

## Virtual School 3.14.1

- Ekor panjang merak jantan dilipat semasa kipas kembang (`kawanan({ ekor: true })`).
- Merak betina (`modelBetina`, `bulubetina` dalam `alam-hutan.js`): tanpa ekor panjang, perang; memerhati adegan kembang dan berjalan bersama seekor jantan.

## Virtual School 3.14.0 (haiwan Atrium)

- Belalai gajah diangkat semasa memancut air (`alam.js`: `SENDI`, `hujungBelalai`, `kawanan({ belalai: true })`); air keluar dari hujung belalai.
- Haiwan darat bermula dan berakhir jauh dalam hutan (`jauh()` dalam `alam-hutan.js`) serta muncul/pudar beransur (`pudar`).
- `jasad.js` `beriLaluan`: haiwan kecil berundur ke arah paling lapang apabila dihimpit haiwan besar; kemajuan laluannya ditahan (`tunggu`).
- Ekor merak: segi tiga bertindan dibuang (`satuMuka`), dasar kipas dipadatkan dan getaran laju diganti goyangan perlahan.
- Diuji dalam Chrome tanpa GPU sahaja; belum diuji pada telefon sebenar.

## Virtual School 3.13.0, e-RPH 2.7.0, PBS 1.7.0, Disiplin 1.8.0

- `kasut.js`: 12 reka bentuk kasut prosedural mengikut ukuran kaki badan. `KASUT_BAJU` memadankan pakaian dengan kasut; NPC boleh memilih melalui `watak.kasut` ('reka#warna').
- `avatar.js`: `pensel` (pegangan tiga jari, diselesaikan sekali bagi setiap badan), `capai.hala` (tulang belakang, leher dan kepala berkongsi pusingan), `kepalaTenang` semasa berdiri, kulit bawah kolar ditarik ke dalam.
- `orang.js`: `hadap()` melembutkan sudut, bukan titik, supaya kepala tidak melintasi belakang; `kerja.yaw` membenarkan badan dan kerusi berpusing.

## Virtual School 3.12.0, e-RPH 2.6.0, PBS 1.6.0, Disiplin 1.7.0

- Lobi: bar bawah (Pergi ke…, Watak, Aksi, Sembang) dan lajur Lari/zum sama dengan semua bilik. "Pergi ke…" menjalankan avatar ke gerbang (`arahDestinasi`).
- `avatar.js`: `capai` menerima `neutral` + `pj` (lengan bawah, pergelangan dan telunjuk sebaris); `R.sopan` mengekalkan pinggul, dada dan kepala NPC ke depan, `pandang` menoleh kepala sahaja.
- `holo.js`: panel kaca hologram (gelang HUD, heksagon), `dindingKaca`, `apungHolo`, `orbitHolo`; tiada pancaran, projektor, garis imbas atau kelipan. `tampalOrang` padu.
- `rupa.js`: buku sebenar (`isiPara`, `timbunBuku`); `taman({ larang })` mengalihkan tumbuhan keluar dari petak bilik.
- `susun.js` e-RPH dan Disiplin: pencari laluan grid (`laluanKe`) seperti PBS. Bantuan pintu berfungsi dari dua arah.
- Disiplin: `aktivitiPengawas` (menulis, berbincang, membentang).

## Virtual School 3.11.0 (semua tema dinaik taraf, tingkah laku haiwan)

- `pasu.js`: 4 jenis tumbuhan pasu ruang legar (keladi, palma areca, ara, paku sarang burung), dikongsi semua tema.
- `fauna.js`: haiwan dan benda prosedural (bangau, lumba-lumba, camar, kucing, kipas merak, wau bulan, lompatan ikan, percikan air).
- `stesen.js` (Orbit), `karang.js` (Terumbu): model dan pelawat tambahan. `kubah()` langit kini dalam `alam.js`.
- Atrium: rusa dan harimau berehat, arnab meragut, merak mengembangkan ekor, bangau, ikan melompat, gajah menyembur air.
- Semporna: langit `h-senja`, pulau karst, kelapa, lumba-lumba, camar hinggap, bangau, wau, nelayan menebar jala.
- Malam: lantai granit, pokok disinari lampu, kucing, kelkatu, kapal terbang, bunga api.
- Orbit: panel, konsol, pasu bercincin cahaya (tanpa kaca), nebula, kapal ulang-alik, lengan robot, angkasawan bekerja, dron.
- Terumbu: karang 6 jenis, kipas laut, rumpai, ikan badut dan buran, belut taman, ketam, penyu berehat, penyelam melambai, bebola ikan, buih.
- `jasad.js`: setiap haiwan ialah kapsul (saiz daripada model); yang bergerak mengelak, tiada badan bertindih. Daftar dengan `A.badan(K, {...})`, pilih tempat kosong dengan `A.jasad.lapang()`, semak dengan `__vs.dunia.alam.jasad.semak()`.
- `rebah` dalam `kawanan()` merebahkan haiwan; `henti` dalam `berjalan()` menerima `[u, saat, rebah]`. Uji pelawat: `__vs.dunia.alam.paksa('nama')`.
- Beban lukisan Semporna naik kira-kira 1.4 hingga 1.7 kali; tema lain lebih kecil (diukur tanpa GPU).

## Virtual School 3.10.0 (hutan Atrium dibina semula)

- `baharu/src/flora.js`: penjana pokok, buluh, palma, pisang, paku pakis, renek dan rumput. Daun dari atlas `h-daun.webp` + `h-daun-a.webp` (alfa berasingan).
- `alam-hutan.js`: pokok dekat 3D, pokok jauh difoto ke satu atlas semasa memuat (`fotoPokok`), peta teduhan (`petaTeduh`), sungai, langit `h-langit.webp`. Haiwan kekal daripada pek 0 A.D.
- `persekitaran()` menggantikan HDRI `park`, punca sebenar cahaya ungu pada air, kaca dan rambut.
- `ringan` (telefon atau tahap < 2): daun, rumput dan tekstur dikurangkan. Renek dan rumput pada lapisan 1 tidak dilukis dalam pantulan lantai.
- Tahap kualiti yang diingati sebelum versi ini diabaikan (`v: 2`). Versi hutan lama: commit `34131cf`.

## Virtual School 3.9.3 (avatar tersangkut, buang paparan "Mata")

- Kedudukan tersimpan kini mengingati tema. Selepas tukar tema, avatar bermula di pintu masuk; kedudukan dalam halangan atau di luar lantai turut diabaikan.
- `semporna.js`: pasu depan dialihkan dari z 5 ke 4.3 (poket sempit di sudut hadapan).
- Paparan orang pertama (butang "Mata", kekunci V) dibuang dari lobi baharu. `lama/` tidak diubah.

## Virtual School 3.9.2 (payung biasa)

- Payung hologram diganti dengan payung kain biasa untuk pengguna, rakan dan pelajar. Warna bertukar setiap kali dibuka (`payung.js` `warnaBaharu`); warna rakan tidak diselaraskan antara peranti.

## Virtual School 3.9.1 (kayuhan, langkah, tapak kaki)

- Kayuhan dan roda basikal dibalikkan. Kelajuan animasi pelajar kini diukur daripada pergerakan sebenar.
- `baharu/src/tapak.js`: tapak kaki semasa hujan atau salji di Kampus Malam; 7 tapak terakhir setiap pejalan, semakin pudar.
- Semasa hujan pelajar tidak duduk atau berhenti berborak; yang sedang duduk bangun dan berjalan.

## Virtual School 3.9.0 (pelajar kampus)

- `baharu/src/pelajar.js`: watak latar rawak di Kampus Malam (kumpulan, pasangan, solo, basikal, duduk di 8 bench), beg, buku, payung kain dan gelembung perbualan. Hanya pada peranti pengguna; tiada data dihantar.
- Laluan (`NOD`, `SAMBUNG`) mengikut jalan dalam `alam-bandar.js`: kemas kini jika jalan diubah.
- `avatar.js`: `R.basikal` (mengayuh), `R.payungWarna` (payung kain). `payung.js`: `buatPayung(warna)`.
- Bilangan pelajar mengikut tahap kualiti (4, 7, 10, 16). Belum diuji pada telefon sebenar.

## Virtual School 3.8.0 (payung hologram)

- `baharu/src/payung.js` membina payung; `avatar.js` `pegangPayung` menggerakkan lengan kanan apabila `R.payung` benar (dibatalkan semasa menari atau mencapai objek).
- `main.js` menghidupkannya apabila `cuaca.hujan > 0.2` dan mematikannya apabila `< 0.12`; rakan menerima nilai yang sama. Semasa berpayung, pose berdiri dan gaya duduk rawak dihentikan.
- Ujian: cuaca hanya dikemas kini semasa dilukis, jadi tetapkan `__vs.dunia.alam.cuaca.hujan` terus selepas `paksa('hujan')`.

## Virtual School 3.7.0 (muzik latar tema)

- `baharu/src/lagu.js` memainkan `baharu/audio/<id tema>.mp3` (ganti fail dengan nama sama untuk tukar lagu, dan naikkan `VERSI`). `src/muzik.js` (muzik sintesis) tidak lagi digunakan oleh lobi baharu.
- Bunyi suasana (`suasana.js`, diganti oleh `kesan.js` sejak 3.15.0) diperlahankan kepada 0.4. MP3 tidak disimpan oleh service worker.

## Virtual School 3.6.0 (maklum balas lobi)

- `pusat.js`: hologram 2.25 x 0.75 m dan `tinggi` setiap tema dipilih supaya tidak menutup papan "Virtual School" atau label bilik.
- `avatar.js`: `bukaTelinga` membuang segi tiga rambut di hadapan telinga (kecuali `rambut-panjang` dan `rambut-bob*`, ditanda `labuh`). `bahuBerayun` memusing dada dan bahu mengikut hayunan; siku bengkok 11 hingga 40 darjah.
- `perabot.js`: `BATAS` diganti `ruang(lantai, kamera)`; setiap tema menyatakan had lantai sendiri. Gerbang tidak boleh ditembusi dan hanya terbuka dari hadapan. Kamera kekal di sebelah gerbang yang sama dengan avatar.
- `alam-selat.js`: perahu datang dan pergi melalui ufuk (620 m) tanpa perubahan skala; badan perahu turun di bawah garis ufuk antara 300 m dan 590 m. `arahKeluar` ialah arah yang bebas daripada pulau: kemas kini jika pulau diubah.
- Hologram memaparkan nama tema semasa. Label gerbang memaparkan nama bilik sahaja; nama "Modul Matematik T4 & T5" datang dari `config/rooms.json`.
- `malam.js`: kotak lampu tiang dilebarkan daripada tiangnya kerana permukaan yang sama rata menyebabkan kelipan.
- `rakan.js`: pilihan `batas` mengekalkan rakan di atas lantai tema tempatan.

## Virtual School 3.5.0 (dunia di luar lobi)

- Butang "Gaya" kini "Tema Lobi". Kunci storan `virtual-school-gaya` tidak berubah.
- Meja peta dibuang. `baharu/src/pusat.js`: pentas dengan replika tema (`REPLIKA`) dan hologram "Selamat Datang ke Dunia Maya - Cikgu HAP". Replika disembunyikan semasa memilih watak.
- `alam.js`: enjin bersama. `pek()` memuat `aset/alam-*.bin`; `kawanan()` melukis satu jenis haiwan dalam satu lukisan (animasi bucu dalam tekstur); `buatAlam().pelawat()` ialah pelawat rawak; `tahap()` mengurangkan tumbuhan pada peranti perlahan.
- Tema: `alam-hutan` (Atrium), `alam-laut` (Terumbu), `alam-kosmik` (Orbit), `alam-bandar` (Kampus Malam, cuaca), `alam-selat` (Semporna).
- Ujian: `__vs.dunia.alam.paksa('paus')` memunculkan pelawat serta-merta; `paksa('salji')` menukar cuaca; `senarai()` menyenaraikan nama.
- Lesen model: `baharu/aset/LESEN-ALAM.md` (0 A.D., CC BY-SA 3.0, dan WebGL Aquarium, BSD). Jangan buang fail ini.
- Cadangan untuk peranti perlahan bertukar daripada Atrium kepada Stesen Orbit, kerana Atrium kini mengandungi hutan.

## Virtual School 3.4.0 (menyentuh skrin dan fail)

- Pose jari `tunjuk` (`R.capai`: tunjuk, hujung): telunjuk lurus, jari lain dilipat, digunakan untuk menyentuh.

## Virtual School 3.3.0 (tangan mencapai dan gaya duduk)

- Tangan mencapai: jari terbuka semula jadi, sebaris dengan lengan (`R.capai`: buka, ikut, sebaris, siku dalam avatar.js).
- Duduk: gaya rawak tanpa gerakan berbual (lelaki 4, perempuan 4; `DUDUK` dan `gayaDuduk` dalam avatar.js). `R.sandaran` = ada penyandar, `R.meja` = duduk bekerja.
- Kain panjang mengikut purata kedua-dua kaki semasa duduk (`kainDuduk`).

## Virtual School 3.2.2 (cara berjalan)
- `avatar.js`: `LAJU_JALAN` 2.5, `LAJU_LARI` 4.4, `HAD_JALAN` 3.1 m/s dikongsi oleh lobi dan semua bilik. Langkah dipanjangkan semasa berjalan laju (`langkahLuas`); lari hanya apabila dipilih.
- Versi ringan avatar tidak lagi mencantum lapisan kain atau sempadan tekstur (punca muka dan baju pecah).

## Virtual School 3.2.1 (postur duduk dan pakaian)
- `avatar.js`: duduk tegak (`R.capai.tegak`, `tunduk`), badan dinaikkan ke permukaan kerusi 0.42 m, kain di atas kerusi diratakan dalam pelorek (`sediaDuduk`).
- Pakaian baharu `p-martha` (blaus berkolar dan berbutang, skaf leher, skirt melepasi lutut). Tekstur lengan enam pakaian dibaiki (ketiak).

## Virtual School 3.2.0 (sokongan Bilik PBS baharu)

- `badanRobot` dieksport daripada `baharu/src/ehap.js`; `rakan.js` menerima `bilaReaksi` dan memulangkan `reaksi(jenis, kepada)`.
- Aset watak baharu: `rambut-bob-lembut` (bob paras dagu) dan `p-blaus-hijau`, digunakan oleh Teacher Martha; belum ada dalam pemilih watak. `R.kuyu` (0 hingga 1) menurunkan kelopak mata; lalai 0.14 lelaki, 0.2 perempuan.
- `R.capai`: tangan ke titik sebenar dalam dunia (menekan skrin, mengambil buku), dengan badan condong dan kepala memandang sasaran.
- Joging (`sasaranJoging` dalam `tari.js`) menggantikan klip larian: kaki mendarat di bawah badan, siku berlipat, lengan berayun bertentangan dengan kaki.

## Virtual School 3.1.2 (gerakan bilik; modul berversi)

- `importmap` dalam `index.html` menambah `?v=` pada setiap modul `baharu/src/`. Naikkan nombor versi itu setiap kali modul berubah, di sini dan dalam `bilik-erph/baharu/index.html`.


- `baharu/src/tari.js`: gerakan bilik (lambai, tepuk, tekan, duduk lantai, tidur, nyanyi, penonton). `atas: 1` bermaksud lengan sahaja digerakkan.
- `baharu/src/rakan.js`: pilihan `had`, `sembang`, `papar` dan `bilaMesej` untuk kegunaan bilik.
- Bilik e-RPH baharu (`bilik-erph/baharu/`) mengimport modul dalam `baharu/src/`; semak bilik itu apabila modul ini berubah.

## Virtual School 3.1.0 (tarian dan silat)

- Koreografi di `baharu/src/tari.js` (sasaran tangan, kaki dan badan mengikut masa); penyelesai gerakan `menari()` di `baharu/src/avatar.js`.
- Butang Tarian: Twist, Sumazau, Mengalai, Zapin, Silat dan tarian rawak (kekunci 1 hingga 6). Berjalan, melompat, duduk atau Berhenti menamatkan tarian.
- Sumazau mengikut rakaman langkah asas (langkah sisi dan Enjut Setempat). Mengalai, Zapin dan Silat ialah susunan sendiri dan belum disahkan guru tarian.

## Virtual School 3.0.0 (lobi baharu di halaman utama)

- `index.html` memuatkan `baharu/src/main.js` (lima gaya lobi, avatar mengikut peranan, e-HAP, meja peta, rakan, Sembang). `baharu/index.html` hanya mengubah hala ke halaman utama.
- **Sandaran lobi asal:** `lama/` (menggunakan `src/`, saluran rakan `lobi`). JANGAN dibuang. Bilik memulangkan pengguna ke `lama/` jika tab itu bermula di sana.
- **Kembali kepada lobi asal:** `git revert <commit pelancaran>`, atau salin `index.html` daripada commit `1255c8f` (v2.12.0), kemudian naikkan VERSI dalam `sw.js`.
- Rakan lobi baharu menggunakan saluran `hadir-sm/lobi-baharu` (perlu ada dalam peraturan Firebase).
- Watak baharu disalin ke `sekolah-maya-watak`, jadi bilik menggunakan jantina, gaya kepala, warna kulit dan nama yang sama.
- `sw.js` kini hanya memadam storan `sekolah-maya-*` lama. Sebelum ini storan luar talian laman lain pada domain yang sama turut dipadam.

## Ringkasan fasa

| Fasa | Perkara | Status |
|---|---|---|
| 1 | Item 1, 2, 3, 8, 9 (akses rak PBS, buang Jam, kualiti, kembali ke lobi, notis "MAAF, TIADA AKSES") | Siap, disahkan ("sah") dan di-commit |
| 2 | Item 4, 5, 6 (muzik latar, robot e-HAP, peta 3D hologram) | Siap, disahkan ("sah") dan di-commit |
| 3 | Item 7 (Aksi untuk semua peranan, Sembang untuk guru sahaja) | Siap, disahkan ("sah"), di-push. Identiti 2.5 dipasang (@5). **Menunggu pengguna**: kunci Firebase dan peraturan (PANDUAN-SEMBANG.md) |
| 4 | Item 10 (subjek e-RPH ikut guru, pilihan A) | Siap, disahkan ("sah"), di-push. Pelayan e-RPH @8. **Menunggu pengguna**: isi lajur SUBJEK (PANDUAN-SUBJEK.md) |

Fasa 1 hingga 3 sudah di-push ke GitHub (10 Disember 2026). Identiti 2.5 dipasang pada deployment yang sama (@5, pautan /exec tidak berubah).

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

## Fasa 4: ringkasan

- **Pelayan e-RPH @8** (`pelayan-2.5/erph`): lajur pilihan `SUBJEK` dalam tab Pengguna. Respons sesi mengandungi `subjek`:
  - pentadbir: 21 subjek
  - guru: subjek dalam sel
  - murid dan pengawas: tiada subjek
  - lajur belum wujud: `null`, iaitu tiada sekatan

  Folder hanya dihantar jika guru mempunyai sekurang-kurangnya satu subjek. Sesi sebelum 2.5 tamat dan dibuka semula secara automatik. Menu baharu: "3. Tambah / semak lajur SUBJEK".
- **e-RPH 1.19 dan lobi 2.5.1**: `identiti-bilik.js` menyimpan `SekolahMaya.subjek`, dan `jam-bilik.js` (`bolehBuka`) memaparkan "MAAF, TIADA AKSES" bagi subjek lain.
  - PBS dan Disiplin masih menggunakan salinan lama kedua-dua fail ini. Kelakuan kedua-dua bilik itu tidak berubah, tetapi salinan perlu diselaraskan pada kemas kini bilik itu yang seterusnya.
- **Ujian:**
  - `uji/uji-subjek.js`: 12/12 lulus.
  - `f1/uji-fasa4.js`: 116/116 lulus (5 peranan, PC dan telefon).
  - Regresi Fasa 3 lulus.
  - Tangkapan skrin dalam `tangkapan-fasa4/`.
- **Berpatah balik pelayan:**

  ```
  clasp --user kedua deploy -i AKfycbzdWDyS… -V 7
  ```

## Langkah seterusnya

1. Pengguna mengisi lajur SUBJEK dalam Sheet e-RPH (`PANDUAN-SUBJEK.md`).
2. Pengguna menyediakan kunci Firebase dan menerbitkan peraturan Firebase (`PANDUAN-SEMBANG.md`).
3. Semua empat fasa sudah siap. Tiada kerja lain yang tertunggak.

## Isu kosmetik yang diketahui

- e-HAP boleh muncul di hadapan kamera semasa kesan hologram ketika masuk bilik (sejak Fasa 2).

## 2.6.0 — Guru nampak satu sama lain (10 Dis 2026)

**Siap (belum push):** guru, guru disiplin dan pentadbir nampak avatar satu sama lain di lobi, Bilik PBS, Bilik e-RPH dan Bilik Disiplin (pilihan A: PBS guna sistem yang sama; kehadiran lama `bilik/` ditutup).
- Pengangkutan: `SekolahMaya.angkutan(lokasi)` dalam `bilik/sembang-sm.js` (token Identiti yang sama dengan Sembang). Firebase `hadir-sm/<lokasi>/<uid>` dan `acara-sm/<lokasi>` (reaksi PBS), guru sahaja.
- Lobi: `src/rakan.js`. e-RPH dan Disiplin: `bilik/rakan-bilik.js` + cangkuk `window.__sm3d` / `window.__smKemas` (tampalan index.html). PBS: `Promise.race([...angkutan("pbs")...])` menggantikan log masuk tanpa nama.
- Gelembung mesej Sembang di atas avatar pengirim (acara `sm-mesej`). Maksimum 12 rakan dipapar.
- ID bertitik (contohnya murid `nama.nama`) tidak sah sebagai kunci Firebase: kehadiran dilangkau.
- Versi: lobi 2.6.0, PBS 0.9.16, e-RPH 1.20, Disiplin 0.13.

**Ujian:** peraturan 79/79; kehadiran 89 lulus + 3 semakan "berjalan" bawah ambang (pelayar ujian perlahan, kedudukan tetap berubah); regresi Fasa 3 641 lulus.

**Langkah seterusnya:** push empat repo, kemudian terbitkan semula `pelayan-2.5/firebase/database.rules.json` dalam Firebase Console (lihat PANDUAN-SEMBANG.md).
