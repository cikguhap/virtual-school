// Jawapan e-HAP untuk lobi baharu: pangkalan jawapan lobi asal (src/ehap-ilmu.js) dengan topik yang berbeza digantikan.
import { TOPIK, SOALAN_LAZIM, jawab, jawabId, salamPertama } from '../../src/ehap-ilmu.js';

const senarai = (a) => a.map((s) => '• ' + s).join('\n'), GURU = ['guru', 'guru-disiplin', 'pentadbir'];
const GANTI = {
  gerak: () => 'Cara bergerak:\n' + senarai([
    'Telefon: joystick di kiri bawah untuk berjalan, seret skrin untuk memusing pandangan, cubit untuk zum.',
    'Komputer: W A S D atau anak panah untuk berjalan, Shift untuk lari, Space untuk lompat, C untuk duduk, V untuk menukar paparan.',
    'Butang "Mata" menukar antara paparan belakang watak dan paparan mata watak.',
  ]),
  'masuk-bilik': () => 'Masuk bilik melalui gerbang:\n' + senarai([
    'Enam gerbang tersusun di hadapan anda. Nama bilik tertera di atas setiap gerbang.',
    'Berjalan ke dalam gerbang bercahaya, kemudian tekan "Masuk". Modul Matematik meminta anda memilih Tingkatan 4 atau Tingkatan 5.',
  ]) + '\nGerbang berwarna kelabu masih akan datang.',
  matematik: () => 'Modul Matematik ialah modul ulang kaji KSSM untuk Tingkatan 4 dan Tingkatan 5, dibuka untuk semua peranan. Masuk melalui gerbang ungu, kemudian pilih tingkatan. Modul boleh digunakan luar talian selepas dibuka sekali.',
  'akan-datang': () => 'Ruang Masa Nyata dan Portal Pentadbir masih dalam pembinaan, jadi gerbangnya berwarna kelabu.',
  aksi: () => 'Butang di kanan bawah: Mata, Duduk, Lari, Lompat dan Tarian.\nTarian: Twist, Sumazau, Mengalai, Zapin, Silat dan Tarian rawak. Di komputer, tekan 1 hingga 6. Berjalan atau tekan "Berhenti" untuk berhenti menari.',
  watak: (c) => 'Tekan butang "Watak" di atas untuk menukar gaya kepala, pakaian, warna kulit dan nama paparan. '
    + (GURU.includes(c.peranan) ? 'Pilihan disimpan dalam peranti ini.' : 'Murid dan pengawas memakai uniform sekolah. Pilihan disimpan dalam peranti ini.') + ' Buat masa ini, bilik masih menggunakan gaya grafik lama, tetapi jantina, gaya kepala, warna kulit dan nama anda dibawa bersama.',
  kualiti: () => 'Kualiti grafik diselaraskan secara automatik mengikut kemampuan peranti. Jika masih tersekat, tekan butang "Tema Lobi" dan pilih Stesen Orbit, kemudian tutup tab lain.',
  sembang: (c) => (GURU.includes(c.peranan) ? 'Tekan butang "Sembang" di kanan bawah. Satu saluran dikongsi oleh lobi, Bilik PBS, Bilik e-RPH dan Bilik Disiplin, dan setiap mesej menunjukkan bilik pengirim.' : 'Sembang hanya untuk guru, guru disiplin dan pentadbir.') + ' Jangan kongsi kata laluan atau maklumat peribadi murid dalam sembang.',
  rakan: (c) => (GURU.includes(c.peranan) ? 'Guru, guru disiplin dan pentadbir nampak satu sama lain di lobi, walaupun memilih tema yang berbeza. Paling banyak 12 pengguna terdekat dipaparkan.' : 'Hanya guru, guru disiplin dan pentadbir nampak satu sama lain. Kedudukan anda tidak dikongsi.'),
  pasang: () => 'Virtual School boleh dipasang sebagai satu aplikasi: tekan "Pasang aplikasi" di kiri atas (jika dipaparkan), atau gunakan menu pelayar "Tambah ke Skrin Utama".',
};
for (const t of TOPIK) if (GANTI[t.id]) t.jawab = GANTI[t.id];
TOPIK.push({ id: 'gaya', kata: ['gaya', 'tema', 'latar', 'suasana', 'pavilion', 'atrium', 'orbit', 'terumbu', 'malam', 'pemandangan', 'haiwan', 'cuaca', 'salji', 'hujan', 'lepa', 'paus', 'aurora'],
  jawab: () => 'Lobi ada lima tema:\n' + senarai(['Pavilion Semporna: lepa, sampan dan perahu belayar di laut.', 'Atrium Cahaya Siang: hutan dengan anak sungai dan haiwan.', 'Kampus Malam: cuaca bertukar antara cerah, hujan, ribut dan salji.', 'Stesen Orbit: aurora, meteor, galaksi dan makhluk asing.', 'Observatori Terumbu: paus, penyu, sotong dan pelbagai ikan.']) + '\nTekan butang "Tema Lobi" di atas untuk menukarnya. Kedudukan gerbang sama dalam semua tema, dan pilihan anda disimpan dalam peranti ini.' });
TOPIK.push({ id: 'hologram', kata: ['hologram', 'kamera', 'paparan hologram', 'skrin terapung'], jawab: () => 'Paparan Hologram 3D menunjukkan skrin terapung di atas paparan kamera. Pilih Hologram 3D selepas log masuk, atau tekan butang "Tema Lobi" di atas, kemudian "Hologram 3D".' });
const LAZIM = [...SOALAN_LAZIM, { id: 'gaya', label: 'Tukar tema lobi' }];
export { LAZIM, jawab, jawabId, salamPertama };
