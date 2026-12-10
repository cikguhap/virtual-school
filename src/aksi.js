// Aksi watak di lobi (Sekolah Maya 2.5): senarai sama seperti Bilik PBS, untuk semua peranan.
// Lari, lompat, duduk di sofa / lantai, tarian (twist, sumazau, mengalai, zapin, silat, random), tidur, berdiri.
// Komputer: Shift = lari, Space = lompat, 1 hingga 5 = menari / bersilat, 6 = tarian random.
import { bunyi } from './bunyi.js';

const TARIAN = ['twist', 'sumazau', 'mengalai', 'zapin', 'silat'];
const LUCU = { l_ayam: 'Tarian Ayam', l_robot: 'Tarian Robot', l_heli: 'Kipas Helikopter', l_bintang: 'Lompat Bintang', l_goyang: 'Goyang Pinggul',
  l_floss: 'Tarian Floss', l_dab: 'Gaya Dab', l_tepuk: 'Tepuk Atas Kepala', l_angguk: 'Angguk Rock', l_larian: 'Lari Setempat' };
export const SENARAI_AKSI = [
  ['lari', 'Lari: Off'], ['lompat', 'Lompat'], ['duduk_sofa', 'Duduk di sofa'], ['duduk_lantai', 'Duduk di lantai'],
  ['twist', 'Menari twist', 1], ['sumazau', 'Tarian sumazau', 1], ['mengalai', 'Tarian mengalai', 1], ['zapin', 'Tarian zapin', 1],
  ['silat', 'Bersilat', 1], ['random', 'Tarian random', 1], ['tidur', 'Tidur'], ['berdiri', 'Berdiri'],
];
export const LARI = 1.8;

/**
 * @param o.avatar  buatAvatar() (setAksi, lompat, aksi, objek)
 * @param o.kerusi  [{x, z, ry, keluar:{x,z}}] tempat duduk sofa lobi
 * @param o.boleh   () => true jika avatar boleh beraksi (mod jalan, tiada panel modal)
 * @param o.tween   (ms, f) => Promise animasi ringkas
 */
export function buatAksi({ avatar, kerusi, boleh, tween }) {
  const panel = document.getElementById('aksi-panel');
  const grid = document.getElementById('aksi-grid');
  const btn = document.getElementById('butang-aksi');
  const toast = document.getElementById('toast');
  let lari = false, shift = false, sofa = null, sibuk = false, rawakAkhir = '', toastT = 0;

  const maklum = (teks) => {
    toast.textContent = teks; toast.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { toast.hidden = true; }, 2600);
  };
  const lukisLari = () => {
    const b = grid.querySelector('[data-aksi="lari"]');
    b.setAttribute('aria-pressed', String(lari)); b.textContent = lari ? 'Lari: On' : 'Lari: Off';
  };
  for (const [id, teks, tari] of SENARAI_AKSI) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.aksi = id; b.textContent = teks;
    if (tari) b.className = 'tari';
    if (id === 'lari') b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => { bunyi.pilih(); laku(id); });
    grid.appendChild(b);
  }

  const terbuka = () => !panel.hidden;
  function buka() { if (!boleh()) return; lukisLari(); panel.hidden = false; document.getElementById('bantuan')?.classList.add('pudar'); btn.setAttribute('aria-expanded', 'true'); bunyi.buka(); }
  function tutup() { if (panel.hidden) return; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
  btn.addEventListener('click', (e) => { e.currentTarget.blur(); terbuka() ? tutup() : buka(); });
  document.getElementById('aksi-tutup').addEventListener('click', () => { tutup(); btn.focus({ preventScroll: true }); });

  // Bangun dari sofa: kembali ke titik di hadapan sofa
  function bangun() {
    if (sofa) { avatar.objek.position.set(sofa.keluar.x, 0, sofa.keluar.z); sofa = null; }
    if (avatar.aksi !== 'biasa') avatar.setAksi('biasa');
  }

  async function dudukSofa() {
    const p = avatar.objek.position;
    const k = kerusi.filter((c) => c !== sofa).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
    if (!k) return;
    bangun();
    sibuk = true;
    const dari = p.clone(), ry0 = avatar.objek.rotation.y;
    let dry = k.ry - ry0; dry = Math.atan2(Math.sin(dry), Math.cos(dry));
    await tween(450, (t) => { p.set(dari.x + (k.x - dari.x) * t, 0, dari.z + (k.z - dari.z) * t); avatar.objek.rotation.y = ry0 + dry * t; });
    sibuk = false;
    sofa = k;
    avatar.setAksi('duduk_sofa');
  }

  function laku(id) {
    if (!boleh() || sibuk) return;
    tutup();
    if (id === 'lari') { lari = !lari; lukisLari(); maklum(lari ? 'Mod lari: On' : 'Mod lari: Off'); return; }
    if (id === 'lompat') { if (avatar.aksi === 'biasa') { avatar.lompat(); bunyi.klik(); } return; }
    if (id === 'berdiri') { bangun(); return; }
    if (id === 'duduk_sofa') { dudukSofa(); return; }
    bangun();
    if (id === 'random') {
      const pilih = Object.keys(LUCU).filter((k) => k !== rawakAkhir);
      rawakAkhir = pilih[Math.floor(Math.random() * pilih.length)];
      avatar.setAksi(rawakAkhir); maklum(LUCU[rawakAkhir] + '!'); return;
    }
    avatar.setAksi(id);
    if (id === 'tidur') maklum('Selamat tidur… Tekan "Berdiri" atau berjalan untuk bangun.');
  }

  addEventListener('keydown', (e) => {
    if (e.target.closest?.('input, textarea, [contenteditable]')) return;
    if (e.key === 'Shift') shift = true;
    if (e.code === 'Escape' && terbuka()) { tutup(); return; }
    if (e.repeat || !boleh()) return;
    if (e.code === 'Space') { e.preventDefault(); laku('lompat'); return; }
    const n = /^Digit([1-6])$/.exec(e.code);
    if (n) laku(n[1] === '6' ? 'random' : TARIAN[+n[1] - 1]);
  });
  addEventListener('keyup', (e) => { if (e.key === 'Shift') shift = false; });
  addEventListener('blur', () => { shift = false; });

  return {
    buka, tutup, terbuka, laku,
    /** Pendarab kelajuan berjalan */
    laju: () => (lari || shift ? LARI : 1),
    /** Dipanggil apabila pengguna mula berjalan: bangun daripada duduk/tidur/tarian */
    bergerak() { if (!sibuk && (sofa || avatar.aksi !== 'biasa')) bangun(); },
    sibuk: () => sibuk,
    keadaan: () => ({ aksi: avatar.aksi, lari, sofa: !!sofa, terbuka: terbuka() }),
  };
}
