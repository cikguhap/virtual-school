// Peranan pengguna di hub, daripada sesi Identiti (log masuk sekali) jika ada.
//
// Penting: semakan peranan di hub hanya panduan paparan. Hub ini statik, jadi sesiapa boleh
// membaca kod dan URL. Kawalan akses sebenar dibuat oleh pelayan setiap bilik.
import './identiti.js';

const I = window.SekolahMayaIdentiti;

/** Sesi Identiti semasa, atau null (tiada token / tamat / luar talian). Tidak pernah gagal. */
export async function dapatkanSesi() {
  if (!I.ada()) return null;
  try { return await I.semak(); } catch { return null; }
}

/** Peranan untuk paparan: pengawas hanya ada dalam Bilik Disiplin; guru ada dalam PBS atau e-RPH. */
export function peranan(sesi) {
  if (!sesi) return 'murid';
  if (sesi.bilik?.pbs || sesi.bilik?.erph) return 'guru';
  if (sesi.bilik?.disiplin) return 'pengawas';
  return 'murid';
}

export const logKeluar = () => I.logKeluar();
