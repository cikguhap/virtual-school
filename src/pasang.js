// Pasang aplikasi Sekolah Maya (PWA). Hanya lobi boleh dipasang; bilik tidak lagi mempunyai manifest.
// beforeinstallprompt ditangkap lebih awal oleh skrip kecil dalam <head> (window.__pasang).
export const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

export function sediaPasang(panel) {
  const b = document.getElementById('butang-pasang');
  if (!b || standalone()) return { boleh: () => false, pasang() {} };
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const boleh = () => !!window.__pasang || ios;
  const kemas = () => { b.hidden = !boleh(); };
  async function pasang() {
    const ev = window.__pasang;
    if (ev) { window.__pasang = null; ev.prompt(); try { await ev.userChoice; } catch { /* abaikan */ } kemas(); }
    else panel('Pasang di iPhone / iPad', 'Dalam Safari, tekan butang Kongsi, kemudian pilih "Add to Home Screen" (Tambah ke Skrin Utama).', []);
  }
  addEventListener('sekolah-maya-pasang', kemas);
  addEventListener('appinstalled', () => { window.__pasang = null; b.hidden = true; });
  b.addEventListener('click', () => { b.blur(); pasang(); });
  kemas();
  return { boleh, pasang };
}
