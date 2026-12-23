// Selepas log masuk utama: pilih Virtual School (3D) atau Hologram 3D. Tiada log masuk kedua.
// Dilangkau apabila datang dari bilik (?dari=, ?kembali=) atau memilih 3D dari menu hologram (?paparan=3d).
import { logKeluar } from './auth.js';
import { bunyi } from './bunyi.js';

// Imej kad: rakaman sebenar lobi 3D dan karusel hologram (ikon/paparan-*.webp).
const imej = (n) => `<img src="ikon/paparan-${n}.webp?v=2.12.0" alt="" width="900" height="646">`;

const GAYA = `<style>
#pilih-paparan{position:fixed;inset:0;z-index:100;overflow:auto;display:flex;padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));background:#060d18;color:#f2f6fb;font-family:system-ui,sans-serif}
#pilih-paparan .isi{width:min(100%,400px);min-height:min(100%,820px);margin:auto;display:flex;flex-direction:column;gap:14px}
#pilih-paparan h2{margin:0;font-size:24px;font-weight:700}#pilih-paparan .nama{margin:-8px 0 2px;color:#a9b7c9;font-size:14px;line-height:1.4}
#pilih-paparan .kad-p{position:relative;flex:1 1 0;min-height:176px;width:100%;padding:0;overflow:hidden;border-radius:16px;border:1px solid rgba(255,255,255,.2);background:#0a1626;color:#fff;font:inherit;text-align:left;cursor:pointer}
#pilih-paparan .kad-p img{position:absolute;inset:0;width:100%;height:calc(100% - 52px);object-fit:cover;object-position:50% 45%}
#pilih-paparan .kad-p span{position:absolute;left:0;right:0;bottom:0;padding:34px 16px 13px;background:linear-gradient(transparent,#0a1626 34px)}
#pilih-paparan .kad-p:active{opacity:.85}
#pilih-paparan button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#pilih-paparan b{display:block;font-size:19px;line-height:1.3}#pilih-paparan small{display:block;font-size:14px;color:#b9c6d6}
#pilih-paparan .keluar{flex:none;min-height:50px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;font:600 16px system-ui,sans-serif;cursor:pointer}
@media (orientation:landscape) and (max-height:560px){#pilih-paparan .isi{width:min(100%,760px);display:grid;grid-template-columns:1fr 1fr;align-content:center}#pilih-paparan h2,#pilih-paparan .nama,#pilih-paparan .keluar{grid-column:1/-1}}
</style>`;

export function pilihPaparan(sesi) {
  const p = new URLSearchParams(location.search);
  if (sesi.kembali || p.has('dari') || p.get('paparan') === '3d') return Promise.resolve();
  return new Promise((selesai) => {
    const d = document.createElement('div');
    d.id = 'pilih-paparan';
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Pilih paparan');
    d.innerHTML = GAYA + '<div class="isi"><h2>Pilih paparan</h2><p class="nama"></p>'
      + `<button type="button" class="kad-p" data-p="3d">${imej('3d')}<span><b>Virtual School</b><small>Berjalan di lobi 3D bersama avatar</small></span></button>`
      + `<button type="button" class="kad-p holo" data-p="holo">${imej('hologram')}<span><b>Hologram 3D</b><small>Skrin terapung di atas paparan kamera</small></span></button>`
      + '<button type="button" class="keluar" data-p="keluar">Log keluar / tukar ID</button></div>';
    d.querySelector('.nama').textContent = sesi.profil?.nama ? `Selamat datang, ${sesi.profil.nama}` : '';
    d.onkeydown = (e) => e.stopPropagation();
    d.onclick = async (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      bunyi.klik();
      if (b.dataset.p === 'holo') { location.href = 'hologram/'; return; }
      if (b.dataset.p === 'keluar') {
        d.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        b.textContent = 'Sedang log keluar…';
        try { await logKeluar(); } finally { location.replace(`${location.pathname}?keluar=1`); }
        return;
      }
      d.remove(); selesai();
    };
    document.body.appendChild(d);
    d.querySelector('button').focus();
  });
}
