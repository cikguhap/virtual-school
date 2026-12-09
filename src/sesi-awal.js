// Perkara pertama di pautan induk: log masuk (ID + kata laluan), sebelum lobi 3D dipaparkan.
// Modul ini tidak bergantung pada Three.js, jadi kad log masuk muncul serta-merta semasa lobi dimuat turun.
//
// ?kembali=<bilik> : bilik yang meminta log masuk (pengawal.js); ?sebab=tamat|tiada-akses ; ?keluar=1 ;
// ?aplikasi-lama=<bilik> : aplikasi bilik lama yang dipasang. Token TIDAK pernah dalam URL.
import { profilTersimpan, adaToken, semakSesi, dibenarkan, cariSasaran } from './auth.js';
import { mintaLogMasuk } from './masuk.js';
import './bunyi.js';   // dimuat awal: ketikan "Log masuk" sudah cukup untuk membenarkan bunyi di lobi

const takPernah = () => new Promise(() => {});        // halaman sedang beralih ke bilik

export async function sediaSesi() {
  const jawapan = await fetch('config/rooms.json', { cache: 'no-cache' });
  if (!jawapan.ok) throw new Error('rooms.json tidak dapat dibaca');
  const semua = await jawapan.json();

  const param = new URLSearchParams(location.search);
  const idKembali = param.get('kembali');
  const kembali = cariSasaran(semua, idKembali);            // hanya alamat dalam rooms.json (tiada ubah hala terbuka)
  let sebab = param.get('sebab');
  const keluarTadi = param.has('keluar'), appLama = param.get('aplikasi-lama');
  ['kembali', 'sebab', 'keluar', 'aplikasi-lama'].forEach((k) => param.delete(k));
  history.replaceState(null, '', location.pathname + (param.toString() ? `?${param}` : ''));

  let profil = profilTersimpan();
  if (!profil && adaToken()) { try { profil = await semakSesi(); } catch { profil = null; } }   // log masuk dari bilik (versi lama)
  // Sudah log masuk dan bilik meminta log masuk: terus kembali ke bilik itu
  if (profil && kembali && sebab !== 'tiada-akses' && dibenarkan(kembali.bilik, profil)) {
    location.replace(kembali.url);
    return takPernah();
  }

  let baruMasuk = false;
  if (!profil) {
    const mesej = keluarTadi ? 'Anda telah log keluar dari semua bilik.'
      : sebab === 'tamat' ? 'Sesi anda telah tamat. Sila log masuk semula.'
        : kembali ? `Log masuk untuk masuk ke ${kembali.nama}.`
          : appLama ? 'Aplikasi bilik lama kini dibuka melalui Sekolah Maya. Log masuk di sini.' : '';
    profil = await mintaLogMasuk(mesej);
    baruMasuk = true;
    if (kembali) {
      if (dibenarkan(kembali.bilik, profil)) { location.replace(kembali.url); return takPernah(); }
      sebab = 'tiada-akses';
    }
  }
  return { semua, profil, kembali, sebab, appLama, baruMasuk };
}
