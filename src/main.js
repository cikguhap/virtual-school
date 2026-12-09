import * as THREE from 'three';
import { binaDunia, DALAM } from './dunia.js';
import { buatAvatar } from './avatar.js';
import { buatKawalan } from './kawalan.js';
import { buatUI } from './ui.js';
import { dapatkanPeranan } from './auth.js';

const LAJU = 4.5; // meter sesaat
const JARAK_MASUK = 1.5;
const SIMPAN = 'sekolah-maya-kedudukan';

export async function mula() {
  const jawapan = await fetch('config/rooms.json', { cache: 'no-cache' });
  if (!jawapan.ok) throw new Error('rooms.json tidak dapat dibaca');
  const bilik = await jawapan.json();

  // Kualiti: ikut pilihan pengguna; jika tiada, rendah untuk peranti lemah
  let rendah = (localStorage.getItem('sekolah-maya-kualiti')
    ?? ((navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4) ? 'rendah' : 'tinggi')) === 'rendah';
  const pelukis = new THREE.WebGLRenderer({ antialias: !rendah, powerPreference: 'low-power' });
  document.body.prepend(pelukis.domElement);

  const adegan = new THREE.Scene();
  adegan.background = new THREE.Color('#bcd7f0');
  adegan.add(new THREE.HemisphereLight('#ffffff', '#8a7a60', 2.2));
  const matahari = new THREE.DirectionalLight('#ffffff', 1.2);
  matahari.position.set(4, 10, 8);
  adegan.add(matahari);

  matahari.shadow.mapSize.set(1024, 1024);
  Object.assign(matahari.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 });

  const { lebar, pintu } = binaDunia(adegan, bilik);
  const avatar = buatAvatar();
  // Kembali dari bilik: avatar muncul di tempat terakhir
  const lama = JSON.parse(sessionStorage.getItem(SIMPAN) || 'null');
  avatar.objek.position.set(lama?.x ?? 0, 0, lama?.z ?? 2);
  avatar.objek.rotation.y = Math.PI;
  adegan.add(avatar.objek);

  const kawalan = buatKawalan();
  const ui = buatUI(await dapatkanPeranan(), kawalan.set_semula);
  addEventListener('pageshow', ui.tutup);
  addEventListener('pagehide', () => {
    const { x, z } = avatar.objek.position;
    sessionStorage.setItem(SIMPAN, JSON.stringify({ x, z }));
  });
  const kamera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);

  const saiz = () => {
    pelukis.setSize(innerWidth, innerHeight, false);
    kamera.aspect = innerWidth / innerHeight;
    // Skrin tegak: besarkan sudut pandang supaya papan tanda muat
    kamera.fov = kamera.aspect < 1 ? 70 : 55;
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
  gunaKualiti();

  const had = (v, m) => Math.max(-m, Math.min(m, v));
  const sasaran = new THREE.Vector3();
  const ikut = (pelicin) => {
    const p = avatar.objek.position;
    sasaran.set(p.x, 4.6, p.z + 6.5);
    kamera.position.lerp(sasaran, pelicin);
    kamera.lookAt(kamera.position.x, 1.4, kamera.position.z - 8);
  };
  ikut(1);

  const jam = new THREE.Clock();
  pelukis.setAnimationLoop(() => {
    const dt = Math.min(jam.getDelta(), 0.05);
    const a = ui.terbuka() ? { x: 0, z: 0 } : kawalan.arah();
    const p = avatar.objek.position;
    const kelajuan = Math.hypot(a.x, a.z);
    if (kelajuan > 0) {
      p.x = had(p.x + a.x * LAJU * dt, lebar / 2 - 0.5);
      p.z = had(p.z + a.z * LAJU * dt, DALAM / 2 - 0.5);
      avatar.objek.rotation.y = Math.atan2(a.x, a.z);
    }
    avatar.animasi(dt, kelajuan);
    ui.dekat(pintu.find((d) => Math.hypot(p.x - d.x, p.z - d.z) < JARAK_MASUK) ?? null);
    ikut(1 - Math.exp(-6 * dt));
    pelukis.render(adegan, kamera);
  });
}
