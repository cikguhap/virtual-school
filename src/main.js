import * as THREE from 'three';
import { binaDunia } from './dunia.js';
import { buatAvatar, buatPemilihWatak } from './avatar.js';
import { buatKawalan } from './kawalan.js';
import { buatUI } from './ui.js';
import { buatJam } from './jam.js';
import { buatHologram } from './hologram.js';
import { semakSesi, dibenarkan, logKeluar } from './auth.js';
import { bunyi, NAMA_MOD, IKON_MOD } from './bunyi.js';
import { JEJARI } from './gerbang.js';
import { sediaPasang } from './pasang.js';
import { R, TINGGI } from './lobi.js';
import { muzik } from './muzik.js';
import { buatEhap } from './ehap.js';
import { buatAksi } from './aksi.js';
import { buatRakan } from './rakan.js';

const LAJU = 4.5; // meter sesaat
const JARAK_PORTAL = JEJARI * 0.9;   // memijak bulatan portal membuka jam
const JARAK_LEPAS = JEJARI + 0.5;    // selepas Batal, mesti keluar sejauh ini sebelum portal yang sama aktif semula
const JARAK_DENGUNG = 4;
const PILIH_WATAK = 'sekolah-maya-pilih';
const SIMPAN = 'sekolah-maya-kedudukan';
const KURANG_GERAK = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Telefon/tablet: kualiti Tinggi kekal, tetapi tekstur besar dikecilkan supaya memori GPU dan masa muat rendah
const TELEFON = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820;

/** sesi daripada sesi-awal.js: { semua, profil, kembali, sebab, appLama } (pengguna sudah log masuk). */
export async function mula(sesi) {
  const { semua, profil, kembali, sebab, appLama } = sesi;
  // Gerbang mengikut peranan Identiti (murid, guru, pengawas, pentadbir) dan akses bilik
  const bilik = semua.filter((b) => dibenarkan(b, profil));
  // Kualiti: pilihan disimpan bagi setiap pengguna (ID Identiti); pengguna baharu bermula dengan "Tinggi"
  const KUNCI_KUALITI = `sekolah-maya-kualiti:${profil.id || 'tetamu'}`;
  let rendah = localStorage.getItem(KUNCI_KUALITI) === 'rendah';
  const pelukis = new THREE.WebGLRenderer({ antialias: !rendah, powerPreference: 'low-power' });
  pelukis.localClippingEnabled = true;
  // Pencahayaan seperti Bilik Disiplin: ACES, dedahan 1.05, cahaya hemisfera hangat + lampu siling
  pelukis.toneMapping = THREE.ACESFilmicToneMapping;
  pelukis.toneMappingExposure = 1.05;
  document.body.prepend(pelukis.domElement);

  const adegan = new THREE.Scene();
  adegan.background = new THREE.Color('#1a2638');
  adegan.add(new THREE.HemisphereLight('#fff6ea', '#c2b39e', 1.35));

  const dariAwal = new URLSearchParams(location.search).get('dari');
  const dunia = binaDunia(adegan, bilik, { rendah, kecil: rendah || TELEFON, kurangGerak: KURANG_GERAK, dari: dariAwal });
  const { pintu } = dunia;
  const avatar = buatAvatar();
  // Datang dari bilik (?dari=): di hadapan gerbangnya; jika tidak, tempat terakhir atau pintu masuk.
  const lama = dariAwal ? null : JSON.parse(sessionStorage.getItem(SIMPAN) || 'null');
  avatar.objek.position.set(lama?.x ?? dunia.mula.x, 0, lama?.z ?? dunia.mula.z);
  avatar.objek.rotation.y = Math.PI - (dariAwal ? dunia.mula.sudut : 0);
  adegan.add(avatar.objek);

  const kawalan = buatKawalan();
  const ui = buatUI(profil?.peranan ?? 'murid', kawalan.set_semula);
  if (profil) avatar.setSesi?.(profil, profil.peranan);
  addEventListener('pagehide', () => {
    const { x, z } = avatar.objek.position;
    sessionStorage.setItem(SIMPAN, JSON.stringify({ x, z }));
  });

  const kamera = new THREE.PerspectiveCamera(55, 1, 0.05, 100);
  adegan.add(kamera);                      // tangan dan jam ialah anak kamera
  const tegak = () => kamera.aspect < 1;
  const fovJalan = () => (tegak() ? 72 : 55);
  const fovFP = () => (tegak() ? 78 : 62);

  // ---------- Kamera orbit (seperti Bilik Disiplin): seret untuk pusing, roda / cubit / +- untuk zum ----------
  const orbit = { yaw: dariAwal ? -dunia.mula.sudut : 0, pitch: dariAwal ? 0.3 : 0.42, zum: dariAwal ? (innerWidth < innerHeight ? 0.55 : 0.8) : 1 };
  // ?dari=: kamera rapat di belakang avatar (di atas meja peta) supaya gerbang asal dan papan namanya kelihatan
  const ZUM_MIN = 0.6, ZUM_MAKS = 2.0;
  const jarakAsas = () => (tegak() ? 6 : 4.6) * (tegak() ? 1.45 : 1.25);
  const hadZum = (z) => THREE.MathUtils.clamp(z, ZUM_MIN, ZUM_MAKS);
  // Putar vektor setempat (x, z) mengikut yaw kamera
  const putar = (x, z) => ({ x: x * Math.cos(orbit.yaw) + z * Math.sin(orbit.yaw), z: -x * Math.sin(orbit.yaw) + z * Math.cos(orbit.yaw) });

  const saiz = () => {
    pelukis.setSize(innerWidth, innerHeight, false);
    kamera.aspect = innerWidth / innerHeight;
    if (mod === 'jalan') kamera.fov = fovJalan();
    kamera.updateProjectionMatrix();
  };
  addEventListener('resize', saiz);

  const butang = document.getElementById('butang-kualiti');
  const gunaKualiti = () => {
    pelukis.setPixelRatio(rendah ? 0.75 : Math.min(devicePixelRatio, 1.5));
    butang.textContent = `Kualiti: ${rendah ? 'Rendah' : 'Tinggi'}`;
    saiz();
  };
  butang.addEventListener('click', () => {
    rendah = !rendah;
    try { localStorage.setItem(KUNCI_KUALITI, rendah ? 'rendah' : 'tinggi'); } catch { /* storan penuh/peribadi */ }
    gunaKualiti();
    bunyi.kualiti(rendah);
    butang.blur();
  });

  // ---------- Kamera: pose orang ketiga, orang pertama dan pose rapat untuk hologram ----------
  const lihat = new THREE.Vector3();
  const sasaranJalan = (p) => new THREE.Vector3(p.x, 1.35, p.z);
  const pose = {
    jalan(p) {
      const t = sasaranJalan(p);
      let l = jarakAsas() * orbit.zum;
      const c = Math.cos(orbit.pitch), s = Math.sin(orbit.pitch);
      const arah = new THREE.Vector3(Math.sin(orbit.yaw) * c, s, Math.cos(orbit.yaw) * c);
      // Di bawah siling. Dinding hanya dilukis dari dalam, jadi kamera boleh berada sedikit di luarnya.
      const RMAKS = R + 5;
      for (let i = 0; i < 40; i++) {
        const x = t.x + arah.x * l, z = t.z + arah.z * l, y = t.y + arah.y * l;
        if (Math.hypot(x, z) <= RMAKS && y <= TINGGI - 0.35) break;
        l -= 0.25;
      }
      return { pos: t.clone().addScaledVector(arah, Math.max(1.2, l)), lihat: t, fov: fovJalan() };
    },
    fp(p) { const d = putar(0, -6); return { pos: new THREE.Vector3(p.x, 1.62, p.z), lihat: new THREE.Vector3(p.x + d.x, 1.5, p.z + d.z), fov: fovFP() }; },
    // Pemilih watak: kamera rapat di hadapan; avatar di bahagian atas skrin (tidak dilindungi panel)
    watak(p) {
      if (tegak()) { const d = putar(0, 3.6); return { pos: new THREE.Vector3(p.x + d.x, 1.5, p.z + d.z), lihat: new THREE.Vector3(p.x, 0.25, p.z), fov: 62 }; }
      const d = putar(-1.0, 3.4), l = putar(-1.0, 0);     // kad di kiri: avatar di sebelah kanan skrin
      return { pos: new THREE.Vector3(p.x + d.x, 1.6, p.z + d.z), lihat: new THREE.Vector3(p.x + l.x, 1.0, p.z + l.z), fov: 50 };
    },
    holo(p) { const d = putar(1.3, 4); return { pos: new THREE.Vector3(p.x + d.x, 2.3, p.z + d.z), lihat: new THREE.Vector3(p.x, 1.05, p.z), fov: fovJalan() }; },
  };
  const letakKamera = (a, b, t) => {
    const k = THREE.MathUtils.smootherstep(t, 0, 1);
    kamera.position.lerpVectors(a.pos, b.pos, k);
    lihat.lerpVectors(a.lihat, b.lihat, k);
    kamera.lookAt(lihat);
    kamera.fov = THREE.MathUtils.lerp(a.fov, b.fov, k);
    kamera.updateProjectionMatrix();
  };
  const semasa = () => ({ pos: kamera.position.clone(), lihat: lihat.clone(), fov: kamera.fov });

  // Animasi berasaskan masa (performance.now) supaya tidak bergantung pada FPS
  const tween = [];
  const animasi = (ms, f) => new Promise((siap) => {
    if (ms <= 0) { f(1); siap(); return; }
    tween.push({ mula: performance.now(), ms, f, siap });
  });

  // ---------- Mod: jalan -> portal (jam tangan) -> menu -> pindah ----------
  let mod = 'jalan';
  const badan = document.body;
  const setMod = (m) => { mod = m; badan.dataset.mod = m; };
  setMod('jalan');
  const hologram = buatHologram(adegan, avatar.objek, { rendah, kurangGerak: KURANG_GERAK });
  const masaGerak = (ms) => (KURANG_GERAK ? Math.min(ms, 200) : ms);
  const hadapKamera = () => orbit.yaw;            // avatar menghadap kamera
  const belakangKamera = () => orbit.yaw + Math.PI;

  // Jam tangan hanya muncul apabila memijak portal (Masuk / Batal). Butang "Jam (Q)" dan ?jam=1 telah dibuang.
  async function tutupJam() {
    if (mod !== 'menu') return;
    const dariMenu = mod === 'menu';
    setMod('jam-keluar');
    if (dariMenu) bunyi.batal(); else bunyi.jamTutup();
    jam.nama = null;
    jam.tutupMenu();
    if (dariMenu) await animasi(masaGerak(350), (t) => { jam.zum = 1 - t; });
    const dari = { ...semasa(), fov: fovFP() }, ke = pose.jalan(avatar.objek.position);
    avatar.objek.visible = true;
    await animasi(masaGerak(600), (t) => { letakKamera(dari, ke, t); jam.angkat = 1 - t; });
    setMod('jalan');
  }

  async function pindah(url) {
    if (mod !== 'menu') return;
    setMod('pindah');
    bunyi.masuk();
    muzik.pudar();
    jam.tutupMenu();
    await animasi(masaGerak(300), (t) => { jam.zum = 1 - t; });
    const dari = { ...semasa(), fov: fovFP() }, ke = pose.holo(avatar.objek.position);
    avatar.objek.visible = true;
    avatar.objek.rotation.y = hadapKamera();
    await animasi(masaGerak(800), (t) => { letakKamera(dari, ke, t); jam.angkat = 1 - t; });
    bunyi.lenyap();
    await hologram.lenyap(animasi);
    location.assign(url);
  }

  // ---------- Peta hologram: tekan model bilik -> serlah -> kesan lenyap hologram -> bilik ----------
  async function masukPeta(s) {
    if (mod !== 'jalan' || ui.terbuka()) return;
    if (s.pudar || !s.url) {
      bunyi.kunci(); dunia.peta.serlah(s);
      ui.panel(s.nama, 'Akan datang. Bilik ini sedang dibina.', []);
      return;
    }
    setMod('pindah');
    kawalan.set_semula();
    bunyi.pilih();
    await dunia.peta.serlah(s);
    bunyi.masuk();
    muzik.pudar();
    const dari = semasa(), ke = pose.holo(avatar.objek.position);
    avatar.objek.rotation.y = hadapKamera();
    await animasi(masaGerak(800), (t) => letakKamera(dari, ke, t));
    bunyi.lenyap();
    await hologram.lenyap(animasi);
    location.assign(s.url);
  }

  // ---------- e-HAP: robot pembantu yang meronda; tekan untuk berbual ----------
  const ehap = buatEhap(adegan, {
    profil,
    versi: document.querySelector('meta[name="versi"]')?.content || '',
    kurangGerak: KURANG_GERAK,
    buka: () => { aksi.tutup(); window.SekolahMaya?.sembang?.tutup(); setMod('ehap'); kawalan.set_semula(); },
    tutup: () => { if (mod === 'ehap') setMod('jalan'); },
  });
  dunia.halangan.push(ehap.halangan);

  // Tekan (bukan seret) pada kanvas: e-HAP atau model bilik pada peta
  const pemancar = new THREE.Raycaster();
  const sasaranTekan = () => [ehap.sasaran, ...dunia.peta.sasaran.map((s) => s.objek)];
  function kenaTekan(x, y) {
    pemancar.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1), kamera);
    const kena = pemancar.intersectObjects(sasaranTekan(), false);
    if (!kena.length) return null;
    // e-HAP diutamakan: kotak tekan peta (tidak kelihatan, sengaja besar) tidak boleh menghalang robot di belakangnya
    if (kena.some((h) => h.object === ehap.sasaran)) return { ehap: true };
    return dunia.peta.sasaran.find((s) => s.objek === kena[0].object) || null;
  }
  function ketik(x, y) {
    if (mod !== 'jalan' || ui.terbuka()) return;
    const k = kenaTekan(x, y);
    if (!k) return;
    if (k.ehap) ehap.buka(); else masukPeta(k);
  }

  // ---------- Portal warp: memijak bulatan -> jam tangan dizum automatik -> nama bilik, Masuk, Batal ----------
  // Portal yang baru digunakan/dibatalkan: tidak dicetus semula sehingga pengguna keluar dari bulatannya.
  // Juga bila halaman dimuat dengan avatar sudah berdiri di dalam portal (kedudukan tersimpan).
  const dalamPortal = () => pintu.find((d) => Math.hypot(avatar.objek.position.x - d.x, avatar.objek.position.z - d.z) < JARAK_LEPAS) ?? null;
  let portalTerakhir = dalamPortal();
  async function bukaPortal(d) {
    if (mod !== 'jalan' || ui.terbuka()) return;
    portalTerakhir = d;
    setMod('portal-masuk');
    kawalan.set_semula();
    if (d.bilik.jenis === 'akan-datang') bunyi.kunci(); else bunyi.zon();
    jam.nama = d.bilik.nama;
    const dari = semasa(), ke = pose.fp(avatar.objek.position);
    setTimeout(() => bunyi.jam(), 120);
    await animasi(masaGerak(600), (t) => { letakKamera(dari, ke, t); jam.angkat = t; avatar.objek.visible = t < 0.75; });
    bunyi.zum();
    const f0 = kamera.fov;
    await animasi(masaGerak(450), (t) => { jam.zum = t; kamera.fov = THREE.MathUtils.lerp(f0, f0 - 12, t); kamera.updateProjectionMatrix(); });
    setMod('menu');
    jam.bukaPortal(d.bilik, { masuk: (url) => pindah(url), batal: tutupJam });
  }

  // ---------- Pemilih watak ----------
  const pemilih = buatPemilihWatak(avatar, {
    async buka() {
      setMod('watak-masuk'); kawalan.set_semula(); bunyi.buka();
      const dari = semasa(); avatar.objek.rotation.y = hadapKamera();
      await animasi(masaGerak(500), (t) => letakKamera(dari, pose.watak(avatar.objek.position), t));
      setMod('watak');
    },
    async tutup() {
      try { localStorage.removeItem(PILIH_WATAK); } catch { /* abaikan */ }
      setMod('watak-keluar');
      const dari = semasa(); avatar.objek.rotation.y = belakangKamera();
      await animasi(masaGerak(500), (t) => letakKamera(dari, pose.jalan(avatar.objek.position), t));
      setMod('jalan');
    },
  });
  document.getElementById('butang-watak').addEventListener('click', (e) => { e.currentTarget.blur(); if (mod === 'jalan' && !ui.terbuka()) { aksi.tutup(); pemilih.buka(); } });

  // ---------- Aksi watak (semua peranan, sama seperti Bilik PBS) ----------
  const aksi = buatAksi({ avatar, kerusi: dunia.kerusi, boleh: () => mod === 'jalan' && !ui.terbuka(), tween: animasi });
  // 2.6: guru lain di lobi (guru, guru disiplin, pentadbir sahaja)
  const rakan = buatRakan({ adegan, avatar, kamera, mod: () => mod });
  // Sembang (bilik/sembang-sm.js): satu panel pada satu masa; semak semula selepas log masuk di halaman ini
  addEventListener('sm-sembang', () => { aksi.tutup(); if (ehap.terbuka()) ehap.tutup(); });
  window.SekolahMaya?.sembang?.semak?.();

  const jam = buatJam(kamera, bilik, {
    pilih: (b, url) => { bunyi.pilih(); ui.semak(b, () => pindah(url)); },
    tutup: tutupJam,
  });

  addEventListener('keydown', (e) => {
    if (e.repeat || ui.terbuka()) return;
    if (e.code === 'Escape') tutupJam();
  });

  // Seret pada kanvas: pusing kamera (mod jalan) atau pusing avatar (pemilih watak). Dua jari: zum.
  const jari = new Map();
  let cubitAwal = 0, zumAwal = 1;
  const kanvas = pelukis.domElement;
  let tekan = null;   // calon "tekan": satu jari, bergerak < 10 px, < 600 ms
  kanvas.addEventListener('pointerdown', (e) => {
    if (mod !== 'jalan' && mod !== 'watak') return;
    tekan = mod === 'jalan' && jari.size === 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() } : null;
    jari.set(e.pointerId, { x: e.clientX, y: e.clientY });
    kanvas.setPointerCapture?.(e.pointerId);
    if (jari.size === 2) { const [a, b] = [...jari.values()]; cubitAwal = Math.hypot(a.x - b.x, a.y - b.y); zumAwal = orbit.zum; }
  });
  let masaTuding = 0;
  kanvas.addEventListener('pointermove', (e) => {
    if (tekan && (e.pointerId !== tekan.id || Math.hypot(e.clientX - tekan.x, e.clientY - tekan.y) > 10)) tekan = null;
    // Tetikus: kursor tangan di atas e-HAP / model bilik
    if (e.pointerType === 'mouse' && !e.buttons && mod === 'jalan') {
      const kini = performance.now();
      if (kini - masaTuding > 90) { masaTuding = kini; kanvas.style.cursor = kenaTekan(e.clientX, e.clientY) ? 'pointer' : ''; }
    }
    const lama = jari.get(e.pointerId);
    if (!lama) return;
    const dx = e.clientX - lama.x, dy = e.clientY - lama.y;
    jari.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (jari.size === 2 && mod === 'jalan') {
      const [a, b] = [...jari.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (cubitAwal > 0) orbit.zum = hadZum(zumAwal * (cubitAwal / Math.max(d, 1)));
      return;
    }
    if (mod === 'watak') { avatar.objek.rotation.y += dx * 0.012; return; }
    orbit.yaw -= dx * 0.005;
    orbit.pitch = THREE.MathUtils.clamp(orbit.pitch + dy * 0.004, 0.06, 0.95);
  });
  const lepasJari = (e) => { jari.delete(e.pointerId); if (jari.size < 2) cubitAwal = 0; };
  kanvas.addEventListener('pointerup', (e) => {
    const t = tekan; tekan = null;
    lepasJari(e);
    if (t && t.id === e.pointerId && performance.now() - t.t < 600) ketik(e.clientX, e.clientY);
  });
  kanvas.addEventListener('pointercancel', lepasJari);
  kanvas.addEventListener('wheel', (e) => { if (mod === 'jalan') orbit.zum = hadZum(orbit.zum + Math.sign(e.deltaY) * 0.1); }, { passive: true });
  document.getElementById('zum-masuk').addEventListener('click', (e) => { e.currentTarget.blur(); orbit.zum = hadZum(orbit.zum - 0.15); });
  document.getElementById('zum-keluar').addEventListener('click', (e) => { e.currentTarget.blur(); orbit.zum = hadZum(orbit.zum + 0.15); });

  // Kembali ke halaman ini melalui butang "kembali" pelayar (bfcache): pulihkan keadaan berjalan.
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    ui.tutup();
    jam.tutupMenu();
    hologram.pulih();
    tween.length = 0;
    jam.zum = 0; jam.angkat = 0; jam.nama = null;
    portalTerakhir = dalamPortal();
    avatar.objek.rotation.y = belakangKamera();
    setMod('jalan');
    letakKamera(pose.jalan(avatar.objek.position), pose.jalan(avatar.objek.position), 1);
  });

  gunaKualiti();
  const ikut = (pelicin) => {
    const s = pose.jalan(avatar.objek.position);
    kamera.position.lerp(s.pos, pelicin);
    lihat.lerp(s.lihat, pelicin);
    kamera.lookAt(lihat);
  };
  ikut(1);

  // Datang dari bilik (?dari=<id>): paparan biasa di hadapan gerbang bilik itu. ?jam=1 (pautan lama) diabaikan.
  const param = new URLSearchParams(location.search);
  if (param.has('jam')) history.replaceState(null, '', location.pathname + (param.get('dari') ? `?dari=${encodeURIComponent(param.get('dari'))}` : ''));
  // Baru log masuk: pilih watak sekali (bendera ditetapkan oleh masuk.js, dibuang apabila kad watak ditutup)
  if (localStorage.getItem(PILIH_WATAK) === '1') setTimeout(() => { if (mod === 'jalan' && !ui.terbuka()) pemilih.buka(); }, 400);

  // ---------- Sesi: nama pengguna, log keluar, pasang aplikasi, bunyi ----------
  const pasang = sediaPasang(ui.panel);
  const btnKeluar = document.getElementById('butang-keluar'), labelNama = document.getElementById('pengguna');
  labelNama.textContent = (profil.nama || profil.id).split(/\s+/).slice(0, 2).join(' ');
  labelNama.title = `${profil.nama} (${profil.peranan})`;
  labelNama.hidden = false; btnKeluar.hidden = false;
  btnKeluar.addEventListener('click', async () => {
    btnKeluar.disabled = true; btnKeluar.textContent = 'Log keluar…';
    try { await logKeluar(); } finally { location.replace(`${location.pathname}?keluar=1`); }
  });
  // Butang bunyi 3 keadaan (hidup -> perlahan -> senyap), dikongsi dengan semua bilik
  const btnBunyi = document.getElementById('butang-bunyi');
  const lukisBunyi = () => { const m = bunyi.mod(); btnBunyi.textContent = IKON_MOD[m]; btnBunyi.setAttribute('aria-label', NAMA_MOD[m]); btnBunyi.title = NAMA_MOD[m]; btnBunyi.dataset.mod = m; };
  btnBunyi.addEventListener('click', (e) => { e.currentTarget.blur(); bunyi.kitar(); lukisBunyi(); bunyi.klik(); });
  addEventListener('storage', (e) => { if (e.key === 'sekolah-maya-bunyi') lukisBunyi(); });
  lukisBunyi();
  // Klik dan tuding pada butang antara muka (bar atas, bar bawah, zum); butang lain ada bunyi sendiri
  const BAR = '#atas, #bawah, #zum';
  document.addEventListener('click', (e) => { const b = e.target.closest?.('button'); if (b && b.closest(BAR) && b !== btnBunyi) bunyi.klik(); }, true);
  document.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const b = e.target.closest?.('button'); if (b && !b.disabled && b.closest(BAR + ', #panel-butang, #watak-dialog') && !b.contains(e.relatedTarget)) bunyi.tik(); });
  if (sebab === 'tiada-akses' && kembali) {
    ui.panel('MAAF, TIADA AKSES', '', []);
  } else if (appLama) {
    ui.panel('Sekolah Maya kini satu aplikasi', 'Aplikasi bilik lama tidak digunakan lagi. Pasang aplikasi Sekolah Maya dari lobi ini, kemudian buang aplikasi lama dari skrin utama.',
      pasang.boleh() ? [{ nama: 'Pasang Sekolah Maya', buat: () => { ui.tutup(); pasang.pasang(); } }] : []);
  }
  // Semak sesi di latar belakang: tamat -> log masuk semula; peranan/akses berubah -> muat semula gerbang
  if (!sesi.baruMasuk) {
    semakSesi().then((p) => {
      if (!p) { location.replace(`${location.pathname}?sebab=tamat`); return; }
      if (p.peranan !== profil.peranan || JSON.stringify(p.bilik) !== JSON.stringify(profil.bilik)) location.reload();
    }).catch(() => { /* luar talian: teruskan dengan profil tersimpan */ });
  }
  muzik.mula();

  // Cangkuk ujian (tiada data peribadi)
  const keSkrin = (v) => { v.project(kamera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, depan: v.z < 1 }; };
  window.__hub = {
    muzik: () => muzik.keadaan(),
    ehap: () => ({ terbuka: ehap.terbuka(), dx: ehap.kedudukan.x, dz: ehap.kedudukan.z, ...keSkrin(ehap.sasaran.getWorldPosition(new THREE.Vector3())) }),
    peta: () => dunia.peta.sasaran.map((s) => ({ id: s.id, nama: s.nama, pudar: s.pudar, url: s.url, ...keSkrin(s.objek.getWorldPosition(new THREE.Vector3())) })),
    kena: (x, y) => { const k = kenaTekan(x, y); return k ? (k.ehap ? 'ehap' : k.id) : null; },
    mod: () => mod,
    aksi: () => aksi.keadaan(),
    rakan: () => ({ bersambung: rakan.bersambung(), senarai: rakan.senarai() }),
    portal: () => (mod === 'menu' && document.getElementById('jam-menu').classList.contains('mod-portal') ? document.getElementById('jp-nama').textContent : null),
    lukisan: () => ({ panggilan: pelukis.info.render.calls, segi3: pelukis.info.render.triangles }),
    pos: () => ({ x: avatar.objek.position.x, z: avatar.objek.position.z }),
    pintu: () => pintu.map((d) => ({ id: d.bilik.id, x: d.x, z: d.z })),
    orbit: (o) => { if (o) Object.assign(orbit, o); return { ...orbit }; },
    letak: (x, z, ry) => { avatar.objek.position.set(x, 0, z); if (ry !== undefined) avatar.objek.rotation.y = ry; ikut(1); },
    titikJam() {
      const v = new THREE.Vector3(); jam.tangan.getWorldPosition(v); v.project(kamera);
      return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight };
    },
  };

  // Langkah kaki (ikut lantai: permaidani di tengah, jubin di tempat lain) dan meja peta hologram
  const LANGKAH = 0.62, MEJA_DEKAT = 2.9, MEJA_JAUH = 3.5;
  let jejak = 0, dekatMeja = Math.hypot(avatar.objek.position.x, avatar.objek.position.z) < MEJA_JAUH;
  const lantai = (p) => (Math.abs(p.x) < 3.8 && Math.abs(p.z) < 2.85 ? 'permaidani' : 'jubin');

  const jamDetik = new THREE.Clock();
  pelukis.setAnimationLoop(() => {
    const dt = Math.min(jamDetik.getDelta(), 0.05);
    const p = avatar.objek.position;
    if (mod === 'jalan') {
      const a = ui.terbuka() || aksi.sibuk() ? { x: 0, z: 0 } : kawalan.arah();   // tiada gerakan semasa animasi ke sofa
      const kelajuan = Math.hypot(a.x, a.z);
      if (kelajuan > 0) {
        const d = putar(a.x, a.z);                 // gerakan relatif kepada arah kamera
        const x0 = p.x, z0 = p.z;
        aksi.bergerak();
        const laju = LAJU * aksi.laju();
        dunia.gerak(p, d.x * laju * dt, d.z * laju * dt);
        jejak += Math.hypot(p.x - x0, p.z - z0);
        if (jejak >= LANGKAH) { jejak -= LANGKAH; bunyi.langkah(lantai(p)); }
        avatar.objek.rotation.y = Math.atan2(d.x, d.z);
      }
      avatar.animasi(dt, kelajuan * LAJU * aksi.laju());
      let dekat = null, jarak = Infinity;
      for (const d of pintu) { const j = Math.hypot(p.x - d.x, p.z - d.z); if (j < jarak) { jarak = j; dekat = d; } }
      if (portalTerakhir && Math.hypot(p.x - portalTerakhir.x, p.z - portalTerakhir.z) > JARAK_LEPAS) portalTerakhir = null;
      if (dekat && jarak < JARAK_PORTAL && dekat !== portalTerakhir && !ui.terbuka()) bukaPortal(dekat);
      bunyi.dengung(dekat ? 1 - (jarak - JARAK_PORTAL) / (JARAK_DENGUNG - JARAK_PORTAL) : 0);
      const jm = Math.hypot(p.x, p.z);
      if (!dekatMeja && jm < MEJA_DEKAT) { dekatMeja = true; bunyi.peta(); } else if (dekatMeja && jm > MEJA_JAUH) dekatMeja = false;
      ikut(1 - Math.exp(-6 * dt));
    } else {
      avatar.animasi(dt, 0);
      if (mod !== 'pindah') bunyi.dengung(0.35);
    }
    const kini = performance.now();
    for (let i = tween.length - 1; i >= 0; i--) {
      const w = tween[i], t = Math.min(1, (kini - w.mula) / w.ms);
      w.f(t);
      if (t >= 1) { tween.splice(i, 1); w.siap(); }
    }
    jam.kemas(dt);
    ehap.kemas(dt, p);
    dunia.kemas(dt, p);
    rakan.kemas(dt);
    pelukis.render(adegan, kamera);
  });
}
