// Pangkalan jawapan e-HAP (robot pembantu lobi Sekolah Maya). Tiada perkhidmatan AI luar:
// soalan dipadankan dengan kata kunci; jawapan akses disesuaikan dengan peranan pengguna yang log masuk.
// Kemas kini fail ini apabila bilik, peraturan akses atau aliran berubah.

const NAMA_PERANAN = { murid: 'murid', guru: 'guru', 'guru-disiplin': 'guru disiplin', pengawas: 'pengawas', pentadbir: 'pentadbir' };

const AKSES = {
  pentadbir: [
    'Semua bilik dan semua skrin, rak dan pautan dibuka untuk anda.',
    'Portal Pentadbir (akan datang) juga khas untuk pentadbir.',
  ],
  guru: [
    'Bilik PBS: semua rak fail dibuka.',
    'Bilik e-RPH: skrin hologram subjek dibuka.',
    'Bilik Disiplin: boleh masuk, tetapi skrin Bilik Guru Disiplin dan Bilik Pengawas memaparkan "MAAF, TIADA AKSES".',
    'Modul Matematik T4 dan T5: dibuka.',
  ],
  'guru-disiplin': [
    'Bilik PBS: semua rak fail dibuka.',
    'Bilik e-RPH: skrin hologram subjek dibuka.',
    'Bilik Disiplin: Bilik Guru Disiplin dan Bilik Pengawas dibuka.',
    'Modul Matematik T4 dan T5: dibuka.',
  ],
  pengawas: [
    'Anda boleh memasuki semua bilik.',
    'Bilik Disiplin: Bilik Pengawas dibuka (Unit Pengawas, Notis Salah Laku, Laporan Harian, Laporan Mingguan).',
    'Modul Matematik T4 dan T5: dibuka.',
    'Rak Bilik PBS, skrin e-RPH dan Bilik Guru Disiplin memaparkan "MAAF, TIADA AKSES".',
  ],
  murid: [
    'Anda boleh memasuki semua bilik dan bergerak di dalamnya.',
    'Modul Matematik T4 dan T5: dibuka untuk ulang kaji.',
    'Rak Bilik PBS, skrin e-RPH dan skrin Bilik Disiplin memaparkan "MAAF, TIADA AKSES".',
  ],
};

const senarai = (a) => a.map((s) => '• ' + s).join('\n');
const guruSahaja = (c) => ['guru', 'guru-disiplin', 'pentadbir'].includes(c.peranan);

// Setiap topik: id, label (butang soalan lazim, jika ada), kata (kata kunci), jawab(c) -> teks.
// c = { peranan, nama, versi }
export const TOPIK = [
  {
    id: 'bilik', label: 'Senarai bilik',
    kata: ['bilik', 'senarai', 'apa ada', 'tempat', 'ruang', 'fungsi', 'semua bilik'],
    jawab: () => 'Bilik di Sekolah Maya:\n' + senarai([
      'Bilik PBS: rak fail Pentaksiran Berasaskan Sekolah (PBD, SEGAK, PAJSK, Psikometrik, Peperiksaan Dalaman) dalam Google Sheet.',
      'Bilik e-RPH: skrin hologram setiap subjek untuk folder Rancangan Pengajaran Harian.',
      'Bilik Disiplin: Bilik Guru Disiplin (Unit Rokok, Ponteng, Gaduh, Sahsiah) dan Bilik Pengawas (Unit Pengawas, Notis Salah Laku, Laporan Harian, Laporan Mingguan).',
      'Modul Matematik: modul ulang kaji Tingkatan 4 dan Tingkatan 5.',
      'Ruang Masa Nyata dan Portal Pentadbir: akan datang.',
    ]) + '\nTanya saya nama bilik untuk maklumat lanjut.',
  },
  {
    id: 'pbs', kata: ['pbs', 'pentaksiran', 'pbd', 'segak', 'pajsk', 'psikometrik', 'peperiksaan', 'rak', 'uasa', 'upsa', 'ppsa', 'percubaan', 'markah'],
    jawab: (c) => 'Bilik PBS menyimpan fail pentaksiran dalam rak: PBD Semester 1 dan 2, UPSA, UASA, SEGAK, PAJSK, Psikometrik dan Peperiksaan Dalaman. Tekan rak, leret muka surat, kemudian tekan untuk membuka Google Sheet.\n'
      + (guruSahaja(c) ? 'Rak dibuka untuk anda.' : 'Untuk peranan anda (' + NAMA_PERANAN[c.peranan] + '), rak memaparkan "MAAF, TIADA AKSES".')
      + ' Dalam bilik itu ada juga e-HAP versi PBS yang tahu tentang setiap rak.',
  },
  {
    id: 'erph', kata: ['erph', 'e rph', 'rph', 'rancangan pengajaran', 'skrin hologram', 'subjek', 'folder'],
    jawab: (c) => 'Bilik e-RPH mengandungi skrin hologram mengikut kawasan (contohnya Bilik STEM). Tekan skrin subjek untuk membuka folder RPH. Gunakan "Pergi ke..." untuk berpindah kawasan.\n'
      + (c.peranan === 'pentadbir' ? 'Sebagai pentadbir, anda boleh membuka skrin semua subjek.'
        : guruSahaja(c) ? 'Anda boleh membuka skrin subjek yang anda ajar sahaja; subjek lain memaparkan "MAAF, TIADA AKSES". Subjek anda direkodkan oleh pentadbir dalam lajur SUBJEK Sheet e-RPH.'
          : 'Untuk peranan anda, skrin memaparkan "MAAF, TIADA AKSES".'),
  },
  {
    id: 'disiplin', kata: ['disiplin', 'pengawas', 'rokok', 'ponteng', 'gaduh', 'sahsiah', 'laporan', 'kesalahan'],
    jawab: (c) => 'Bilik Disiplin ada dua bahagian:\n' + senarai([
      'Bilik Guru Disiplin: Unit Rokok, Unit Ponteng, Unit Gaduh, Unit Sahsiah (guru disiplin dan pentadbir).',
      'Bilik Pengawas: Unit Pengawas, Notis Salah Laku, Laporan Harian, Laporan Mingguan (pengawas, guru disiplin dan pentadbir).',
    ]) + '\nSemua pengguna boleh masuk; skrin yang bukan untuk peranan anda memaparkan "MAAF, TIADA AKSES".'
      + (c.peranan ? ' Anda log masuk sebagai ' + NAMA_PERANAN[c.peranan] + '.' : ''),
  },
  {
    id: 'matematik', kata: ['matematik', 'math', 'modul', 'tingkatan', 't4', 't5', 'ulang kaji', 'ulangkaji', 'latihan', 'soalan matematik'],
    jawab: () => 'Modul Matematik ialah modul ulang kaji KSSM untuk Tingkatan 4 dan Tingkatan 5, dibuka untuk semua peranan. Masuk melalui portal ungu (pilih Tingkatan 4 atau 5). Modul boleh digunakan luar talian selepas dibuka sekali.',
  },
  {
    id: 'akan-datang', kata: ['masa nyata', 'akan datang', 'portal pentadbir', 'baharu', 'belum siap', 'kelabu', 'pudar'],
    jawab: () => 'Ruang Masa Nyata dan Portal Pentadbir masih dalam pembinaan, jadi portal dan model pada peta dipaparkan kelabu dan pudar. Portal Pentadbir nanti akan mengumpulkan aplikasi pentadbiran sekolah untuk pentadbir.',
  },
  {
    id: 'gerak', label: 'Cara bergerak',
    kata: ['gerak', 'bergerak', 'jalan', 'berjalan', 'joystick', 'kayu bedik', 'wasd', 'kekunci', 'pusing', 'kamera', 'zum', 'seret', 'cubit'],
    jawab: () => 'Cara bergerak:\n' + senarai([
      'Komputer: W A S D atau anak panah untuk berjalan, seret tetikus untuk memusing pandangan, roda tetikus untuk zum.',
      'Telefon: joystick di kiri bawah untuk berjalan, seret skrin untuk memusing, cubit atau butang + / − untuk zum.',
    ]),
  },
  {
    id: 'masuk-bilik', label: 'Cara masuk bilik',
    kata: ['masuk bilik', 'cara masuk', 'portal', 'peta', 'pindah', 'tukar bilik', 'gerbang', 'pergi bilik'],
    jawab: () => 'Masuk bilik melalui portal warp sahaja:\n' + senarai([
      'Lihat peta hologram di tengah lobi: setiap model bilik terletak pada arah yang sama dengan portalnya.',
      'Berjalan ke dalam bulatan portal bercahaya: jam tangan muncul dengan butang Masuk dan Batal.',
    ]) + '\nPeta hanya penunjuk arah, tidak boleh ditekan. Bilik yang pudar masih akan datang.',
  },
  {
    id: 'log-masuk', label: 'Log masuk',
    kata: ['log masuk', 'login', 'kata laluan', 'password', 'katalaluan', 'lupa', 'tukar kata laluan', 'akaun', 'dikunci', 'tak boleh masuk', 'tidak boleh masuk'],
    jawab: () => 'Log masuk sekali sahaja di lobi dengan ID dan kata laluan Sekolah Maya; semua bilik menggunakan sesi yang sama.\n' + senarai([
      'Kali pertama: anda diminta menetapkan kata laluan baharu (sekurang-kurangnya 8 aksara, jangan gunakan ID anda).',
      'Lima cubaan gagal mengunci akaun selama 15 minit. Tunggu, kemudian cuba lagi.',
      'Lupa kata laluan: hubungi pentadbir Sekolah Maya untuk set semula.',
    ]),
  },
  {
    id: 'log-keluar', label: 'Log keluar',
    kata: ['log keluar', 'logout', 'keluar', 'kembali ke lobi', 'balik lobi', 'lobi'],
    jawab: () => 'Log keluar:\n' + senarai([
      'Di lobi: butang "Log keluar" di atas kanan menamatkan sesi anda.',
      'Dalam bilik: tekan "Log keluar", kemudian pilih "Kembali ke lobi" (sesi dan watak kekal) atau "Log keluar dari sistem" (sesi tamat untuk semua bilik).',
    ]) + '\nGunakan "Log keluar dari sistem" jika peranti dikongsi.',
  },
  {
    id: 'akses', label: 'Akses saya',
    kata: ['akses', 'tiada akses', 'maaf', 'peranan', 'kebenaran', 'boleh buka', 'tak boleh buka', 'tidak boleh buka', 'terhad', 'hak'],
    jawab: (c) => (c.peranan ? 'Anda log masuk sebagai ' + NAMA_PERANAN[c.peranan] + '.\n' + senarai(AKSES[c.peranan] || AKSES.murid) : 'Akses ditentukan oleh peranan anda.')
      + '\nHad akses dikuatkuasakan oleh pelayan bilik, jadi pautan yang tiada akses tidak dihantar ke peranti anda. Jika peranan anda salah, hubungi pentadbir.',
  },
  {
    id: 'sembang', kata: ['sembang', 'chat', 'mesej', 'berbual', 'bercakap', 'hantar mesej'],
    jawab: (c) => 'Sembang ialah satu saluran yang dikongsi di lobi, Bilik PBS, Bilik e-RPH dan Bilik Disiplin, dan hanya untuk guru, guru disiplin dan pentadbir. Setiap mesej menunjukkan bilik pengirim. '
      + (guruSahaja(c) ? 'Tekan butang "Sembang" di bahagian bawah skrin untuk membuka.' : 'Peranan anda tidak menggunakan sembang.')
      + ' Jangan kongsi kata laluan atau maklumat peribadi murid dalam sembang.',
  },
  {
    id: 'rakan', kata: ['nampak guru', 'guru lain', 'rakan', 'avatar guru', 'siapa ada', 'berjumpa', 'jumpa guru'],
    jawab: (c) => (guruSahaja(c)
      ? 'Guru, guru disiplin dan pentadbir nampak satu sama lain di lobi, Bilik PBS, Bilik e-RPH dan Bilik Disiplin apabila berada di tempat yang sama. Gerakan, aksi dan mesej sembang anda kelihatan kepada guru lain di situ.'
      : 'Hanya guru, guru disiplin dan pentadbir nampak satu sama lain dalam Sekolah Maya. Kedudukan anda tidak dikongsi.'),
  },
  {
    id: 'aksi', kata: ['aksi', 'tarian', 'menari', 'tari', 'lambai', 'emote', 'dab', 'floss', 'lompat'],
    jawab: () => 'Butang "Aksi" ada di lobi dan dalam bilik. Watak anda boleh lari, lompat, duduk di sofa atau lantai, menari (twist, sumazau, mengalai, zapin, random), bersilat dan tidur. Watak kembali biasa apabila anda berjalan. Di komputer: Shift untuk lari, Space untuk lompat, 1 hingga 6 untuk tarian.',
  },
  {
    id: 'watak', kata: ['watak', 'avatar', 'baju', 'rambut', 'tudung', 'rupa', 'kulit', 'nama paparan'],
    jawab: () => 'Tekan butang "Watak" untuk menukar rupa: jantina, gaya rambut atau tudung, warna baju dan kulit. Pilihan disimpan dalam peranti ini dan digunakan dalam semua bilik.',
  },
  {
    id: 'kualiti', kata: ['kualiti', 'lambat', 'lag', 'berat', 'grafik', 'panas', 'bateri', 'tersekat', 'tersangkut', 'perlahan sangat', 'fps'],
    jawab: () => 'Butang "Kualiti" di atas menukar grafik antara Tinggi dan Rendah; pilihan anda disimpan. Jika telefon panas atau tersekat, pilih Rendah dan muat semula halaman. Tutup tab lain juga membantu.',
  },
  {
    id: 'bunyi', label: 'Bunyi tiada',
    kata: ['bunyi', 'suara', 'audio', 'muzik', 'lagu', 'senyap', 'tiada bunyi', 'tak keluar', 'tidak keluar', 'tak dengar', 'tidak dengar', 'volum', 'speaker'],
    jawab: () => 'Jika bunyi tiada:\n' + senarai([
      'Tekan butang bunyi (ikon pembesar suara) di kanan: hidup, perlahan, senyap.',
      'Ketik skrin sekali: pelayar hanya membenarkan bunyi selepas sentuhan pertama.',
      'Semak volum media dan suis senyap telefon (iPhone: suis di sisi).',
      'Tetapan bunyi dikongsi oleh semua bilik.',
    ]) + '\nSetiap tema lobi mempunyai bunyi persekitarannya sendiri (haiwan, air, cuaca atau stesen angkasa), lebih perlahan daripada muzik latar.\nMuzik latar lobi ialah gubahan asal Sekolah Maya dan menurun perlahan apabila anda masuk bilik.',
  },
  {
    id: 'versi', label: 'Versi lama',
    kata: ['versi', 'lama', 'kemas kini', 'kemaskini', 'update', 'cache', 'muat semula', 'refresh', 'tidak berubah', 'tak berubah'],
    jawab: (c) => 'Versi lobi semasa: ' + (c.versi || '-') + '. Jika paparan masih versi lama:\n' + senarai([
      'Tutup semua tab Sekolah Maya, kemudian buka semula (aplikasi kemas kini sendiri pada pembukaan seterusnya).',
      'Muat semula halaman (tarik ke bawah di telefon, atau Ctrl + Shift + R di komputer).',
      'Jika masih lama: padam data laman ini dalam tetapan pelayar, atau nyahpasang aplikasi dan pasang semula dari lobi.',
    ]),
  },
  {
    id: 'pasang', kata: ['pasang', 'aplikasi', 'install', 'skrin utama', 'app', 'pwa'],
    jawab: () => 'Sekolah Maya boleh dipasang sebagai satu aplikasi: tekan "Pasang aplikasi" di atas (jika dipaparkan), atau gunakan menu pelayar "Tambah ke Skrin Utama". Aplikasi bilik lama tidak diperlukan lagi.',
  },
  {
    id: 'ehap', kata: ['siapa', 'kamu', 'awak', 'ehap', 'e hap', 'robot', 'nama kamu'],
    jawab: () => 'Saya e-HAP, robot pembantu Sekolah Maya. Saya meronda di lobi dan menjawab soalan tentang bilik, cara bergerak, log masuk, akses dan masalah biasa. Saya tidak menyimpan perbualan kita. Bip bup!',
  },
  {
    id: 'salam', kata: ['hai', 'helo', 'hello', 'hi', 'salam', 'assalamualaikum', 'selamat pagi', 'selamat petang', 'selamat malam', 'apa khabar'],
    jawab: (c) => (/salam/.test(c.teks || '') ? 'Waalaikumussalam' : 'Hai') + (c.nama ? ', ' + c.nama : '') + '! Semua sistem berfungsi dengan baik. Ada yang boleh saya bantu?',
  },
  {
    id: 'terima', kata: ['terima kasih', 'thanks', 'tq', 'thank you', 'baik', 'ok'],
    jawab: () => 'Sama-sama! Tekan saya lagi bila-bila masa. Bip!',
  },
  {
    id: 'lawak', kata: ['lawak', 'jenaka', 'kelakar', 'funny', 'cerita'],
    jawab: () => ['Kenapa robot tidak pernah panik semasa peperiksaan? Sebab kami sentiasa ada sandaran. Bip bup!',
      'Saya cuba menari Tarian Robot. Rupa-rupanya itu memang cara saya bergerak setiap hari.',
      'Bateri saya 98 peratus. Bateri guru pada hari Jumaat: 3 peratus.'][Math.floor(Math.random() * 3)],
  },
  {
    id: 'bantuan', kata: ['tolong', 'bantuan', 'hubungi', 'masalah', 'rosak', 'ralat', 'error', 'aduan'],
    jawab: () => 'Ceritakan masalah dengan beberapa kata kunci, contohnya "bunyi tiada", "versi lama", "kata laluan" atau "tiada akses". Jika masalah berterusan, hubungi pentadbir Sekolah Maya dan nyatakan bilik, peranti dan apa yang dipaparkan.',
  },
];

export const SOALAN_LAZIM = TOPIK.filter((t) => t.label).map((t) => ({ id: t.id, label: t.label }));

export function normal(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Cari topik terbaik bagi soalan. Pulangkan topik atau null. */
export function padan(teks) {
  const t = normal(teks);
  if (!t) return null;
  const perkataan = t.split(' ');
  let terbaik = null, skor = 0;
  for (const topik of TOPIK) {
    let s = 0;
    for (const k of topik.kata) {
      const kn = normal(k);
      if (kn.includes(' ')) { if ((' ' + t + ' ').includes(' ' + kn + ' ')) s += 3; }
      else if (perkataan.includes(kn)) s += 2;
      else if (kn.length >= 4 && perkataan.some((w) => w.startsWith(kn))) s += 1;
    }
    if (s > skor) { skor = s; terbaik = topik; }
  }
  return terbaik;
}

export function jawab(teks, c) {
  const topik = padan(teks);
  if (!topik) {
    return { id: null, teks: 'Maaf, saya belum faham soalan itu. Cuba kata kunci seperti "senarai bilik", "cara bergerak", "log masuk", "akses saya", "bunyi tiada" atau "versi lama", atau tekan salah satu butang di bawah.' };
  }
  return { id: topik.id, teks: topik.jawab({ ...c, teks: normal(teks) }) };
}

export function jawabId(id, c) {
  const topik = TOPIK.find((t) => t.id === id);
  return topik ? topik.jawab(c) : '';
}

export function salamPertama(c) {
  const jam = new Date().getHours();
  const waktu = jam < 12 ? 'pagi' : jam < 14 ? 'tengah hari' : jam < 19 ? 'petang' : 'malam';
  return `Bip bup! Selamat ${waktu}${c.nama ? ', ' + c.nama : ''}. Saya e-HAP, robot pembantu Sekolah Maya. Saya tahu tentang semua bilik, cara bergerak, log masuk dan keluar, akses setiap peranan dan masalah biasa. Tekan soalan di bawah atau taip soalan anda.`;
}
