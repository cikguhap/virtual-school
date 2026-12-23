// Sesi Identiti di lobi: log masuk sekali, peranan dan sasaran ?kembali=.
//
// Penting: semakan peranan di lobi hanya panduan paparan. Lobi ini statik, jadi sesiapa boleh
// membaca kod dan URL. Kawalan akses sebenar dibuat oleh pelayan setiap bilik (dan pengawal.js).
import './identiti.js';

const I = window.SekolahMayaIdentiti;
const PROFIL = 'sekolah-maya-profil';            // {id, nama, peranan, bilik} tanpa token
export const PERANAN = ['murid', 'guru', 'guru-disiplin', 'pengawas', 'pentadbir'];

/** Peranan daripada Identiti; pelayan lama tanpa medan peranan: diteka daripada akses bilik. */
export function peranan(sesi) {
  if (!sesi) return null;
  if (PERANAN.includes(sesi.peranan)) return sesi.peranan;
  if (sesi.bilik?.pbs || sesi.bilik?.erph) return 'guru';
  if (sesi.bilik?.disiplin) return 'pengawas';
  return 'murid';
}

function simpanProfil(s) {
  const p = { id: s.id || '', nama: s.nama || '', peranan: peranan(s), bilik: s.bilik || {} };
  try { localStorage.setItem(PROFIL, JSON.stringify(p)); } catch { /* storan disekat */ }
  return p;
}
function buangProfil() { try { localStorage.removeItem(PROFIL); } catch { /* abaikan */ } }

/** Profil sesi terakhir (tanpa rangkaian), hanya jika token masih ada. */
export function profilTersimpan() {
  if (!I.ada()) { buangProfil(); return null; }
  try {
    const p = JSON.parse(localStorage.getItem(PROFIL) || 'null');
    return p && PERANAN.includes(p.peranan) ? p : null;
  } catch { return null; }
}

export const adaToken = () => I.ada();

/** Profil terkini daripada pelayan; null jika sesi tamat. Ralat rangkaian dilontar. */
export async function semakSesi() {
  try { return simpanProfil(await I.semak()); } catch (e) {
    if (e.message === 'SESI_TAMAT') { buangProfil(); return null; }
    throw e;
  }
}

/** {profil, mestiTukar} */
export async function logMasuk(id, kata) {
  const s = await I.logMasuk(id, kata);
  try { localStorage.setItem('sekolah-maya-masa', String(Date.now())); } catch { /* storan disekat */ }
  return { profil: simpanProfil(s), mestiTukar: !!s.mestiTukar };
}
export async function tukarKataLaluan(lama, baharu) { return simpanProfil(await I.tukarKataLaluan(lama, baharu)); }
export async function logKeluar() { buangProfil(); await I.logKeluar(); }

/** Sekolah Maya 2.2: semua gerbang dipaparkan dan boleh dimasuki oleh semua pengguna. Skrin, rak dan pautan
 * di dalam bilik dihadkan oleh pelayan bilik itu mengikut peranan Identiti. */
export function dibenarkan() { return true; }

/** Id bilik (atau id pilihan seperti matematik-t4) -> {bilik, nama, url}. Hanya alamat dalam rooms.json. */
export function cariSasaran(semua, id) {
  if (!id) return null;
  for (const b of semua) {
    if (b.id === id && /^https:\/\//.test(b.url || '')) return { bilik: b, nama: b.nama, url: b.url };
    for (const p of b.pilihan || []) {
      if (p.id === id && /^https:\/\//.test(p.url || '')) return { bilik: b, nama: `${b.nama} ${p.nama}`, url: p.url };
    }
  }
  return null;
}
