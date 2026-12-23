// Selepas log masuk utama: pilih Virtual School (3D) atau Hologram 3D. Tiada log masuk kedua.
// Dilangkau apabila datang dari bilik (?dari=, ?kembali=) atau memilih 3D dari menu hologram (?paparan=3d).
export function pilihPaparan(sesi) {
  const p = new URLSearchParams(location.search);
  if (sesi.kembali || p.has('dari') || p.get('paparan') === '3d') return Promise.resolve();
  return new Promise((selesai) => {
    const d = document.createElement('div');
    d.id = 'pilih-paparan';
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Pilih paparan');
    d.innerHTML = '<style>#pilih-paparan{position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:20px;overflow:auto;background:radial-gradient(ellipse at 50% 40%,#173a63,#07101f 70%);color:#fff;text-align:center}'
      + '#pilih-paparan h2{margin:0;font-size:22px}#pilih-paparan p{margin:0;opacity:.8}'
      + '#pilih-paparan button{width:min(100%,340px);min-height:104px;padding:18px;border-radius:18px;border:2px solid #e0b252;background:rgba(255,255,255,.07);color:#fff;font:700 19px/1.3 system-ui,sans-serif;cursor:pointer}'
      + '#pilih-paparan button+button{border-color:#38f2ff}#pilih-paparan small{display:block;margin-top:4px;font-weight:400;font-size:14px;opacity:.8}</style>'
      + '<h2>Pilih paparan</h2><p></p>'
      + '<button type="button" data-p="3d">Virtual School<small>Berjalan di lobi 3D bersama avatar</small></button>'
      + '<button type="button" data-p="holo">Hologram 3D<small>Skrin terapung di atas paparan kamera</small></button>';
    d.querySelector('p').textContent = sesi.profil?.nama ? `Selamat datang, ${sesi.profil.nama}` : '';
    d.onkeydown = (e) => e.stopPropagation();
    d.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.p === 'holo') { location.href = 'hologram/'; return; }
      d.remove(); selesai();
    };
    document.body.appendChild(d);
    d.querySelector('button').focus();
  });
}
