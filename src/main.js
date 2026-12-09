import * as THREE from 'three';
import { binaDunia } from './dunia.js';
import { buatAvatar, buatPemilihWatak } from './avatar.js';
import { buatKawalan } from './kawalan.js';
import { buatUI } from './ui.js';
import { buatJam } from './jam.js';
import { buatHologram } from './hologram.js';
import { dapatkanSesi, peranan } from './auth.js';

const LAJU = 4.5; // meter sesaat
const JARAK_MASUK = 1.5;
const SIMPAN = 'sekolah-maya-kedudukan';
const KURANG_GERAK = matchMedia('(prefers-reduced-motion: reduce)').matches;

export async function mula() {
  const jawapan = await fetch('config/rooms.json', { cache: 'no-cache' });
  if (!jawapan.ok) throw new Error('rooms.json tidak dapat dibaca');
  const bilik = await jawapan.json();

  // Kualiti: ikut pilihan pengguna; jika tiada, rendah untuk peranti lemah
  let rendah = (localStorage.getItem('sekolah-maya-kualiti')
    ?? ((navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4) ? 'rendah' : 'tinggi')) === 'rendah';
  const pelukis = new THREE.WebGLRenderer({ antialias: !rendah, powerPreference: 'low-power' });
  pelukis.localClippingEnabled = true;
  document.body.prepend(pelukis.domElement);

  const adegan = new THREE.Scene();
  adegan.background = new THREE.Color('#050b16');
  // Dua lampu sahaja; semua yang bercahaya guna bahan emissive/basic.
  adegan.add(new THREE.HemisphereLight('#cfe6ff', '#1a2438', 2.0));
  const matahari = new THREE.DirectionalLight('#e6f4ff', 1.6);
  matahari.position.set(3, 11, 7);
  adegan.add(matahari);
  matahari.shadow.mapSize.set(1024, 1024);
  Object.assign(matahari.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 });

  const dariAwal = new URLSearchParams(location.search).get('dari');
  const dunia = binaDunia(adegan, bilik, { rendah, kurangGerak: KURANG_GERAK, dari: dariAwal });
  const { pintu } = dunia;
  const avatar = buatAvatar();
  // Kembali dari bilik: avatar muncul di tempat terakhir
  // Datang dari bilik (?dari=): di hadapan gerbangnya; jika tidak, tempat terakhir atau pintu masuk.
  const lama = dariAwal ? null : JSON.parse(sessionStorage.getItem(SIMPAN) || 'null');
  avatar.objek.position.set(lama?.x ?? dunia.mula.x, 0, lama?.z ?? dunia.mula.z);
  avatar.objek.rotation.y = Math.PI;
  adegan.add(avatar.objek);

  const kawalan = buatKawalan();
  const ui = buatUI('murid', kawalan.set_semula);
  dapatkanSesi().then((s) => ui.setPeranan(peranan(s)));
  addEventListener('pagehide', () => {
    const { x, z } = avatar.objek.position;
    sessionStorage.setItem(SIMPAN, JSON.stringify({ x, z }));
  });

  const kamera = new THREE.PerspectiveCamera(55, 1, 0.05, 100);
  adegan.add(kamera);                      // tangan dan jam ialah anak kamera
  const tegak = () => kamera.aspect < 1;
  const fovJalan = () => (tegak() ? 80 : 55);
  const fovFP = () => (tegak() ? 78 : 62);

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
    pelukis.shadowMap.enabled = !rendah;
    matahari.castShadow = !rendah;
    butang.textContent = `Kualiti: ${rendah ? 'Rendah' : 'Tinggi'}`;
    saiz();
  };
  butang.addEventListener('click', () => {
    rendah = !rendah;
    localStorage.setItem('sekolah-maya-kualiti', rendah ? 'rendah' : 'tinggi');
    gunaKualiti();
    butang.blur();
  });

  // ---------- Kamera: pose orang ketiga, orang pertama dan pose rapat untuk hologram ----------
  const lihat = new THREE.Vector3();
  const pose = {
    // Skrin tegak: kamera lebih jauh dan tinggi supaya semua gerbang kelihatan (di bawah siling 6 m).
    jalan(p) { return tegak()
      ? { pos: new THREE.Vector3(p.x, 5.6, p.z + 11.5), lihat: new THREE.Vector3(p.x, 0.9, p.z - 3), fov: fovJalan() }
      : { pos: new THREE.Vector3(p.x, 4.6, p.z + 6.5), lihat: new THREE.Vector3(p.x, 1.4, p.z - 1.5), fov: fovJalan() }; },
    fp(p) { return { pos: new THREE.Vector3(p.x, 1.62, p.z), lihat: new THREE.Vector3(p.x, 1.5, p.z - 6), fov: fovFP() }; },
    // Pemilih watak: kamera rapat di hadapan; avatar di bahagian atas skrin (tidak dilindungi panel)
    watak(p) { return tegak()
      ? { pos: new THREE.Vector3(p.x, 1.5, p.z + 3.6), lihat: new THREE.Vector3(p.x, 0.25, p.z), fov: 62 }
      : { pos: new THREE.Vector3(p.x - 0.9, 1.6, p.z + 3.4), lihat: new THREE.Vector3(p.x - 0.9, 1.0, p.z), fov: 50 }; },
    holo(p) { return { pos: new THREE.Vector3(p.x + 1.3, 2.3, p.z + 4), lihat: new THREE.Vector3(p.x, 1.05, p.z), fov: fovJalan() }; },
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

  // ---------- Mod: jalan -> jam -> menu -> pindah ----------
  let mod = 'jalan';
  const badan = document.body;
  const setMod = (m) => { mod = m; badan.dataset.mod = m; };
  setMod('jalan');
  const hologram = buatHologram(adegan, avatar.objek, { rendah, kurangGerak: KURANG_GERAK });
  const masaGerak = (ms) => (KURANG_GERAK ? Math.min(ms, 200) : ms);

  async function bukaJam(segera = false) {
    if (mod !== 'jalan' || ui.terbuka()) return;
    setMod('jam-masuk');
    kawalan.set_semula();
    ui.dekat(null);
    const dari = semasa(), ke = pose.fp(avatar.objek.position);
    await animasi(segera ? 0 : masaGerak(700), (t) => {
      letakKamera(dari, ke, t);
      jam.angkat = t;
      avatar.objek.visible = t < 0.75;
    });
    setMod('jam');
  }

  async function ketikJam() {
    if (mod !== 'jam') return;
    setMod('zum');
    const f0 = kamera.fov;
    await animasi(masaGerak(450), (t) => { jam.zum = t; kamera.fov = THREE.MathUtils.lerp(f0, f0 - 12, t); kamera.updateProjectionMatrix(); });
    setMod('menu');
    jam.bukaMenu();
  }

  async function tutupJam() {
    if (mod !== 'menu' && mod !== 'jam') return;
    const dariMenu = mod === 'menu';
    setMod('jam-keluar');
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
    jam.tutupMenu();
    await animasi(masaGerak(300), (t) => { jam.zum = 1 - t; });
    const dari = { ...semasa(), fov: fovFP() }, ke = pose.holo(avatar.objek.position);
    avatar.objek.visible = true;
    avatar.objek.rotation.y = 0;            // menghadap kamera
    await animasi(masaGerak(800), (t) => { letakKamera(dari, ke, t); jam.angkat = 1 - t; });
    await hologram.lenyap(animasi);
    location.assign(url);
  }

  // ---------- Pemilih watak ----------
  const pemilih = buatPemilihWatak(avatar, {
    async buka() {
      setMod('watak-masuk'); kawalan.set_semula(); ui.dekat(null);
      const dari = semasa(); avatar.objek.rotation.y = 0;
      await animasi(masaGerak(500), (t) => letakKamera(dari, pose.watak(avatar.objek.position), t));
      setMod('watak');
    },
    async tutup() {
      setMod('watak-keluar');
      const dari = semasa(); avatar.objek.rotation.y = Math.PI;
      await animasi(masaGerak(500), (t) => letakKamera(dari, pose.jalan(avatar.objek.position), t));
      setMod('jalan');
    },
  });
  document.getElementById('butang-watak').addEventListener('click', (e) => { e.currentTarget.blur(); if (mod === 'jalan' && !ui.terbuka()) pemilih.buka(); });

  const jam = buatJam(kamera, bilik, {
    pilih: (b, url) => ui.semak(b, () => pindah(url)),
    tutup: tutupJam,
  });

  document.getElementById('butang-jam').addEventListener('click', (e) => { e.currentTarget.blur(); bukaJam(); });
  document.getElementById('buka-jam').addEventListener('click', ketikJam);
  document.getElementById('kembali-jalan').addEventListener('click', tutupJam);
  addEventListener('keydown', (e) => {
    if (e.repeat || ui.terbuka()) return;
    if (e.code === 'KeyQ' && mod === 'jalan') bukaJam();
    else if ((e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') && mod === 'jam') { e.preventDefault(); ketikJam(); }
    else if (e.code === 'Escape' || (e.code === 'KeyQ' && (mod === 'jam' || mod === 'menu'))) tutupJam();
  });
  pelukis.domElement.addEventListener('pointerdown', (e) => {
    if (mod !== 'jam') return;
    const ndc = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    if (jam.kena(ndc)) ketikJam();
  });

  // Kembali ke halaman ini melalui butang "kembali" pelayar (bfcache): pulihkan keadaan berjalan.
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    ui.tutup();
    jam.tutupMenu();
    hologram.pulih();
    tween.length = 0;
    jam.zum = 0; jam.angkat = 0;
    avatar.objek.rotation.y = Math.PI;
    setMod('jalan');
    letakKamera(pose.jalan(avatar.objek.position), pose.jalan(avatar.objek.position), 1);
  });

  gunaKualiti();
  const ikut = (pelicin) => {
    const s = pose.jalan(avatar.objek.position);
    kamera.position.lerp(s.pos, pelicin);
    if (tegak()) lihat.set(kamera.position.x, 0.9, kamera.position.z - 14.5); else lihat.set(kamera.position.x, 1.4, kamera.position.z - 8);
    kamera.lookAt(lihat);
  };
  ikut(1);

  // Datang dari pintu keluar sesuatu bilik (?jam=1): terus pegang jam
  const param = new URLSearchParams(location.search);
  if (param.has('jam')) {
    history.replaceState(null, '', location.pathname + (param.get('dari') ? `?dari=${encodeURIComponent(param.get('dari'))}` : ''));
    bukaJam(true);
  }

  // Cangkuk ujian (tiada data peribadi)
  window.__hub = {
    mod: () => mod,
    lukisan: () => ({ panggilan: pelukis.info.render.calls, segi3: pelukis.info.render.triangles }),
    pos: () => ({ x: avatar.objek.position.x, z: avatar.objek.position.z }),
    pintu: () => pintu.map((d) => ({ id: d.bilik.id, x: d.x, z: d.z })),
    titikJam() {
      const v = new THREE.Vector3(); jam.tangan.getWorldPosition(v); v.project(kamera);
      return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight };
    },
  };

  const jamDetik = new THREE.Clock();
  pelukis.setAnimationLoop(() => {
    const dt = Math.min(jamDetik.getDelta(), 0.05);
    const p = avatar.objek.position;
    if (mod === 'jalan') {
      const a = ui.terbuka() ? { x: 0, z: 0 } : kawalan.arah();
      const kelajuan = Math.hypot(a.x, a.z);
      if (kelajuan > 0) {
        dunia.gerak(p, a.x * LAJU * dt, a.z * LAJU * dt);
        avatar.objek.rotation.y = Math.atan2(a.x, a.z);
      }
      avatar.animasi(dt, kelajuan * LAJU);
      ui.dekat(pintu.find((d) => Math.hypot(p.x - d.x, p.z - d.z) < JARAK_MASUK) ?? null);
      ikut(1 - Math.exp(-6 * dt));
    } else {
      avatar.animasi(dt, 0);
    }
    const kini = performance.now();
    for (let i = tween.length - 1; i >= 0; i--) {
      const w = tween[i], t = Math.min(1, (kini - w.mula) / w.ms);
      w.f(t);
      if (t >= 1) { tween.splice(i, 1); w.siap(); }
    }
    jam.kemas(dt);
    dunia.kemas(dt);
    pelukis.render(adegan, kamera);
  });
}
