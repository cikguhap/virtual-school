// Atrium lobi: lantai, permaidani litar, dinding kaca, siling berpanel lampu, dinding LED,
// kaunter penyambut dengan hologram, kerusi menunggu dan pokok. Geometri statik digabungkan
// mengikut bahan supaya bilangan draw call kecil.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as T from './tekstur.js';

export const R = 10;        // jejari lantai atrium
export const TINGGI = 6;    // tinggi siling

// Pengumpul geometri statik: satu mesh bagi setiap bahan.
export function buatPenggabung() {
  const kumpulan = new Map();
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), skala = new THREE.Vector3(1, 1, 1);
  return {
    tambah(geo, bahan, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
      geo = geo.index ? geo.toNonIndexed() : geo;
      geo.deleteAttribute('uv1');
      geo.applyMatrix4(m4.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), skala));
      if (!kumpulan.has(bahan)) kumpulan.set(bahan, []);
      kumpulan.get(bahan).push(geo);
    },
    // Tambah geometri dalam ruang setempat sesuatu induk (kedudukan + putaran y induk).
    tambahDalam(induk, geo, bahan, x, y, z, ry = 0) {
      const c = Math.cos(induk.ry), s = Math.sin(induk.ry);
      this.tambah(geo, bahan, induk.x + x * c + z * s, y, induk.z - x * s + z * c, induk.ry + ry);
    },
    bina(adegan, { bayang = false } = {}) {
      for (const [bahan, geos] of kumpulan) {
        const m = new THREE.Mesh(mergeGeometries(geos), bahan);
        m.receiveShadow = true; m.castShadow = bayang && !bahan.transparent && !(bahan instanceof THREE.MeshBasicMaterial);
        m.matrixAutoUpdate = false; m.updateMatrix();
        adegan.add(m);
      }
      kumpulan.clear();
    },
  };
}

export function binaLobi(adegan, { rendah, kurangGerak, gabung }) {
  const S = rendah ? 512 : 1024;
  const halangan = [];
  const lambert = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const asas = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const SIAN = asas('#22d3ee'), PUTIH = asas('#e0f7ff');
  const LOGAM = lambert('#1e293b'), PUTIH_KAUNTER = lambert('#e8eef5');

  // Lantai jubin dan permaidani litar
  const lantai = new THREE.Mesh(new THREE.CircleGeometry(R + 0.6, 64), lambert('#ffffff', { map: T.lantai(S) }));
  lantai.rotation.x = -Math.PI / 2; lantai.receiveShadow = true;
  adegan.add(lantai);
  const permaidani = new THREE.Mesh(new THREE.CircleGeometry(3.6, 64), asas('#ffffff', { map: T.litar(S) }));
  permaidani.rotation.x = -Math.PI / 2; permaidani.position.y = 0.006;
  adegan.add(permaidani);
  gabung.tambah(new THREE.RingGeometry(3.6, 3.7, 64), SIAN, 0, 0.007, 0, 0, -Math.PI / 2);

  // Dinding kaca (BackSide: dinding hadapan tidak menghalang kamera dari luar)
  const dinding = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.6, R + 0.6, TINGGI, 64, 1, true),
    lambert('#ffffff', { map: T.dindingKaca(S), side: THREE.BackSide }));
  dinding.position.y = TINGGI / 2;
  adegan.add(dinding);
  for (const y of [0.04, TINGGI - 0.9]) {
    const jalur = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.55, R + 0.55, 0.06, 64, 1, true), asas('#22d3ee', { side: THREE.BackSide }));
    jalur.position.y = y; adegan.add(jalur);
  }

  // Siling dan panel lampu (gelang bercahaya)
  gabung.tambah(new THREE.CircleGeometry(R + 0.6, 48), lambert('#0f1a2c'), 0, TINGGI, 0, 0, Math.PI / 2);
  for (const [a, b] of [[2.2, 2.45], [5.4, 5.6], [8.3, 8.45]]) gabung.tambah(new THREE.RingGeometry(a, b, 64), PUTIH, 0, TINGGI - 0.02, 0, 0, Math.PI / 2);
  gabung.tambah(new THREE.CircleGeometry(1.1, 32), PUTIH, 0, TINGGI - 0.02, 0, 0, Math.PI / 2);
  for (let i = 0; i < 12; i++) {                                  // rasuk jejari dengan jalur LED
    const a = (i / 12) * Math.PI * 2;
    gabung.tambah(new THREE.BoxGeometry(0.12, 0.04, 5.5), SIAN, Math.sin(a) * 5.4, TINGGI - 0.03, Math.cos(a) * 5.4, a);
  }

  // Dinding LED besar di utara, di atas gerbang
  // Melengkung mengikut dinding; dilihat dari dalam (BackSide), jadi tekstur dicerminkan semula.
  const RL = R + 0.42, LEBAR_LED = 12, sudutLED = LEBAR_LED / RL, mulaLED = Math.PI - sudutLED / 2;
  const tLED = T.dindingLED(rendah ? 1024 : 2048, 'Sekolah Maya', 'SMK Bugaya II · Semporna');
  tLED.wrapS = THREE.RepeatWrapping; tLED.repeat.x = -1;
  const led = new THREE.Mesh(new THREE.CylinderGeometry(RL, RL, 3, 40, 1, true, mulaLED, sudutLED), asas('#ffffff', { map: tLED, side: THREE.BackSide }));
  led.position.y = 4.42;      // di atas paras papan gerbang dari sudut kamera
  adegan.add(led);
  gabung.tambah(new THREE.CylinderGeometry(RL + 0.06, RL + 0.06, 3.3, 40, 1, true, mulaLED - 0.02, sudutLED + 0.04), new THREE.MeshLambertMaterial({ color: '#1e293b', side: THREE.BackSide }), 0, 4.42, 0);
  gabung.tambah(new THREE.CylinderGeometry(RL - 0.02, RL - 0.02, 0.05, 40, 1, true, mulaLED, sudutLED), new THREE.MeshBasicMaterial({ color: '#22d3ee', side: THREE.BackSide }), 0, 2.88, 0);

  // Pintu masuk (selatan): tikar lantai sahaja, supaya tiada yang menghalang kamera orang ketiga
  const tikar = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), asas('#ffffff', { map: T.papan(['PINTU MASUK'], { w: 1024, h: 256, latar: '#0b1626', saiz: [110] }, rendah) }));
  tikar.rotation.x = -Math.PI / 2; tikar.position.set(0, 0.008, R + 0.1);
  adegan.add(tikar);

  // Kaunter penyambut (kanan pintu masuk) menghadap tengah atrium
  const kaunter = { x: 3.6, z: 6.6, ry: Math.atan2(-3.6, -6.6) };
  // Sektor gelang pepejal (tertutup di semua sisi), menghadap +z setempat.
  const sektor = (r1, r2, a, h) => {
    const k = new THREE.Shape(), c = -Math.PI / 2;
    k.absarc(0, 0, r2, c - a, c + a, false); k.absarc(0, 0, r1, c + a, c - a, true);
    return new THREE.ExtrudeGeometry(k, { depth: h, bevelEnabled: false, curveSegments: 20 }).rotateX(-Math.PI / 2);
  };
  gabung.tambahDalam(kaunter, sektor(1.12, 1.5, Math.PI * 0.42, 1.05), PUTIH_KAUNTER, 0, 0, -0.9);
  gabung.tambahDalam(kaunter, sektor(1.05, 1.58, Math.PI * 0.44, 0.06), LOGAM, 0, 1.05, -0.9);
  gabung.tambahDalam(kaunter, new THREE.CylinderGeometry(1.52, 1.52, 0.05, 24, 1, true, -Math.PI * 0.42, Math.PI * 0.84), SIAN, 0, 0.12, -0.9);
  halangan.push({ x: kaunter.x, z: kaunter.z, r: 1.05 }, { x: kaunter.x + Math.sin(kaunter.ry) * -0.9, z: kaunter.z + Math.cos(kaunter.ry) * -0.9, r: 1.0 });
  const papanK = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), asas('#ffffff', { map: T.papan(['Kaunter Penyambut', 'Selamat datang'], { h: 256, saiz: [84, 52] }, rendah) }));
  papanK.position.set(kaunter.x + Math.sin(kaunter.ry) * 0.62, 0.62, kaunter.z + Math.cos(kaunter.ry) * 0.62);
  papanK.rotation.y = kaunter.ry;
  adegan.add(papanK);

  // Hologram penyambut: figura lut sinar berimbasan di belakang kaunter
  const holo = new THREE.Group();
  const imb = T.imbasan();
  const bahanHolo = new THREE.MeshBasicMaterial({ color: '#5eead4', map: imb, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const tubuh = (geo, y) => { const m = new THREE.Mesh(geo, bahanHolo); m.position.y = y; holo.add(m); return m; };
  tubuh(new THREE.CylinderGeometry(0.2, 0.3, 0.7, 16, 1, true), 1.55);
  tubuh(new THREE.SphereGeometry(0.17, 16, 12), 2.07);
  tubuh(new THREE.CylinderGeometry(0.3, 0.36, 0.9, 16, 1, true), 0.95);
  const lambai = new THREE.Group(); lambai.position.set(0.24, 1.82, 0); holo.add(lambai);   // lengan melambai dari bahu
  const lengan = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.42, 8), bahanHolo); lengan.position.y = 0.2; lambai.add(lengan);
  lambai.rotation.z = -0.5;
  for (const s of [-1]) { const t = tubuh(new THREE.CylinderGeometry(0.045, 0.04, 0.5, 8), 1.58); t.position.x = s * 0.26; t.rotation.z = s * -0.12; }
  const kon = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.08, 2.0, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  kon.position.y = 1.15; holo.add(kon);
  const dulang = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 24), SIAN);
  dulang.position.y = 0.04; holo.add(dulang);
  holo.position.set(kaunter.x + Math.sin(kaunter.ry) * -1.25, 0, kaunter.z + Math.cos(kaunter.ry) * -1.25);
  holo.rotation.y = kaunter.ry;
  adegan.add(holo);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.375), asas('#ffffff', { map: T.papan(['Selamat datang!', 'Pilih bilik di gerbang portal'], { h: 256, saiz: [80, 46], latar: '#052b33' }, rendah), transparent: true, opacity: 0.92 }));
  label.position.set(0, 2.55, 0); holo.add(label);

  // Kerusi menunggu dan pokok di tepi dinding (sudut dari utara, ikut arah jam)
  const KUSYEN = lambert('#0f766e'), PASU = lambert('#e2e8f0'), DAUN = lambert('#2f855a', { flatShading: true }), DAUN2 = lambert('#3fa36b', { flatShading: true });
  for (const sudut of [-108, -126, 108, 126]) {
    const a = THREE.MathUtils.degToRad(sudut), r = R - 1.1;
    const k = { x: Math.sin(a) * r, z: -Math.cos(a) * r, ry: -a };
    gabung.tambahDalam(k, new THREE.BoxGeometry(1.9, 0.12, 0.7), LOGAM, 0, 0.42, 0);
    gabung.tambahDalam(k, new THREE.BoxGeometry(1.8, 0.14, 0.62), KUSYEN, 0, 0.55, 0);
    gabung.tambahDalam(k, new THREE.BoxGeometry(1.8, 0.62, 0.14), KUSYEN, 0, 0.88, -0.32);
    for (const x of [-0.85, 0.85]) gabung.tambahDalam(k, new THREE.BoxGeometry(0.08, 0.4, 0.6), LOGAM, x, 0.2, 0);
    gabung.tambahDalam(k, new THREE.BoxGeometry(1.9, 0.03, 0.72), SIAN, 0, 0.36, 0);
    halangan.push({ x: k.x, z: k.z, r: 0.75 }, { x: k.x + Math.cos(a) * 0.7, z: k.z + Math.sin(a) * 0.7, r: 0.6 }, { x: k.x - Math.cos(a) * 0.7, z: k.z - Math.sin(a) * 0.7, r: 0.6 });
  }
  for (const sudut of [-92, 92, -142, 142, -160]) {
    const a = THREE.MathUtils.degToRad(sudut), r = R - 0.9, x = Math.sin(a) * r, z = -Math.cos(a) * r;
    gabung.tambah(new THREE.CylinderGeometry(0.32, 0.24, 0.55, 12), PASU, x, 0.28, z);
    gabung.tambah(new THREE.IcosahedronGeometry(0.55, 0), DAUN, x, 1.0, z, sudut);
    gabung.tambah(new THREE.IcosahedronGeometry(0.4, 0), DAUN2, x + 0.15, 1.45, z - 0.1, sudut * 2);
    gabung.tambah(new THREE.IcosahedronGeometry(0.3, 0), DAUN, x - 0.12, 1.75, z + 0.08);
    halangan.push({ x, z, r: 0.45 });
  }

  let masa = 0;
  return {
    halangan,
    kemas(dt) {
      if (kurangGerak) return;
      masa += dt;
      imb.offset.y = (imb.offset.y - dt * 0.15) % 1;
      holo.position.y = Math.sin(masa * 1.6) * 0.03;
      lambai.rotation.z = -0.5 - Math.sin(masa * 3) * 0.35;
      bahanHolo.opacity = 0.5 + Math.sin(masa * 9) * 0.04;
    },
  };
}
