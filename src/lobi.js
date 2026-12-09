// Lobi Sekolah Maya, gaya Ruang Tamu Bilik Disiplin: lantai jubin putih, permaidani corak moden,
// dinding panel putih bergaris litar dengan lis LED cyan, siling putih berlampu panel, tingkap,
// sofa, lampu meja, pokok dan kaunter penyambut dengan hologram. Geometri statik digabungkan
// mengikut bahan supaya bilangan draw call kecil.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as T from './tekstur.js';

export const R = 10;        // jejari lantai lobi
export const TINGGI = 6;    // tinggi siling
const SISI = 20;            // dinding bersegi: setiap sisi rata seperti dinding bilik sebenar
const RD = R + 0.6;         // jejari bucu dinding
const APOTEM = RD * Math.cos(Math.PI / SISI);
const PARAS_PANEL = 3.6;    // dinding panel di bawah, dinding atas licin

// Bahan MeshStandard berkongsi (seperti zt() dalam Bilik Disiplin)
const cache = new Map();
export function std(warna, o = {}) {
  const k = warna + JSON.stringify(o);
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color: warna, roughness: 0.85, metalness: 0, ...o }));
  return cache.get(k);
}
// Bahan bercahaya: tidak dipengaruhi tone mapping supaya warna kekal terang
export const nyala = (warna, o = {}) => new THREE.MeshBasicMaterial({ color: warna, toneMapped: false, ...o });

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
    tambahDalam(induk, geo, bahan, x, y, z, ry = 0, rx = 0) {
      const c = Math.cos(induk.ry), s = Math.sin(induk.ry);
      this.tambah(geo, bahan, induk.x + x * c + z * s, y, induk.z - x * s + z * c, induk.ry + ry, rx);
    },
    bina(adegan) {
      for (const [bahan, geos] of kumpulan) {
        const m = new THREE.Mesh(mergeGeometries(geos), bahan);
        m.matrixAutoUpdate = false; m.updateMatrix();
        adegan.add(m);
      }
      kumpulan.clear();
    },
  };
}

// Titik pada dinding (sudut dari utara, ikut arah jam) dan arah menghadap ke tengah.
export function diDinding(sudutDarjah, jarak = APOTEM) {
  const a = THREE.MathUtils.degToRad(sudutDarjah);
  return { x: Math.sin(a) * jarak, z: -Math.cos(a) * jarak, ry: -a };
}

export function binaLobi(adegan, { rendah, kurangGerak, gabung }) {
  const S = rendah ? 512 : 1024;
  const halangan = [];
  const LOGAM = std('#1e293b', { metalness: 0.75, roughness: 0.3 });
  const GELAP = std('#111827', { metalness: 0.6, roughness: 0.35 });
  const LED = nyala('#67e8f9');
  const tBayang = T.bayang();
  const bahanBayang = new Map();
  // Bayang lembut di bawah perabot (pengganti peta bayang: murah dan sama seperti Bilik Disiplin)
  const bayang = (x, z, w, d, kuat = 0.45, ry = 0) => {
    if (!bahanBayang.has(kuat)) bahanBayang.set(kuat, new THREE.MeshBasicMaterial({ map: tBayang, transparent: true, opacity: kuat, depthWrite: false }));
    gabung.tambah(new THREE.PlaneGeometry(w, d), bahanBayang.get(kuat), x, 0.006, z, ry, -Math.PI / 2);
  };

  // ---------- Lantai jubin putih ----------
  const ulangLantai = (RD * 2) / 2;          // satu tekstur = 2 m (4 jubin 0.5 m)
  const lantai = new THREE.Mesh(new THREE.CircleGeometry(RD, SISI, Math.PI / SISI), new THREE.MeshStandardMaterial({ map: T.lantai(S / 2, [ulangLantai, ulangLantai]), roughness: 0.3 }));
  lantai.rotation.x = -Math.PI / 2;
  adegan.add(lantai);
  // Lantai koridor di luar dinding (kelihatan apabila kamera berada di belakang dinding selatan)
  const luar = new THREE.Mesh(new THREE.RingGeometry(RD - 0.05, RD + 14, SISI, 1, Math.PI / SISI), new THREE.MeshStandardMaterial({ map: T.lantai(S / 4, [16, 16]), color: '#9aa3ae', roughness: 0.6 }));
  luar.rotation.x = -Math.PI / 2; luar.position.y = -0.01;
  adegan.add(luar);

  // Permaidani corak moden di bawah meja peta
  const permaidani = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 5.7), new THREE.MeshStandardMaterial({ map: T.permaidani(S, '#2c3440', '#3fb6c6', 31), roughness: 0.95 }));
  permaidani.rotation.x = -Math.PI / 2; permaidani.position.y = 0.008;
  adegan.add(permaidani);

  // ---------- Dinding ----------
  const tPanel = T.panelDinding(S / 2, [SISI * 2, 1]);
  const dinding = new THREE.Mesh(new THREE.CylinderGeometry(RD, RD, PARAS_PANEL, SISI, 1, true, Math.PI / SISI),
    new THREE.MeshStandardMaterial({ color: '#dce3ec', map: tPanel, roughness: 0.5, metalness: 0.08, side: THREE.BackSide }));
  dinding.position.y = PARAS_PANEL / 2;
  adegan.add(dinding);
  const atas = new THREE.Mesh(new THREE.CylinderGeometry(RD, RD, TINGGI - PARAS_PANEL, SISI, 1, true, Math.PI / SISI),
    new THREE.MeshStandardMaterial({ color: '#eef2f7', roughness: 0.9, side: THREE.BackSide }));
  atas.position.y = (PARAS_PANEL + TINGGI) / 2;
  adegan.add(atas);
  // Kaki dinding gelap + jalur LED, lis LED di paras panel dan di bawah siling (seperti Bilik Disiplin)
  const gelang = (r, h, y, bahan) => { const g = new THREE.CylinderGeometry(r, r, h, SISI, 1, true, Math.PI / SISI); gabung.tambah(g, bahan, 0, y, 0); };
  gelang(RD - 0.03, 0.12, 0.06, new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.6, roughness: 0.35, side: THREE.BackSide }));
  const LED_DALAM = nyala('#67e8f9', { side: THREE.BackSide });
  gelang(RD - 0.05, 0.025, 0.13, LED_DALAM);
  gelang(RD - 0.04, 0.06, PARAS_PANEL, LED_DALAM);
  gelang(RD - 0.04, 0.08, TINGGI - 0.04, LED_DALAM);
  // Bayang di kaki dinding
  const kakiBayang = new THREE.Mesh(new THREE.CylinderGeometry(RD - 0.02, RD - 0.7, 0.001, SISI, 1, true, Math.PI / SISI),
    new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
  kakiBayang.position.y = 0.004;
  adegan.add(kakiBayang);

  // ---------- Siling putih dan lampu panel ----------
  const siling = new THREE.Mesh(new THREE.CircleGeometry(RD, SISI, Math.PI / SISI), new THREE.MeshStandardMaterial({ color: '#e6edf5', roughness: 1, emissive: '#3f4652' }));
  siling.rotation.x = Math.PI / 2; siling.position.y = TINGGI;
  adegan.add(siling);
  const PANEL_LAMPU = nyala('#eaf6ff');
  const titikLampu = [];
  for (const [r, n, mula] of [[0, 1, 0], [4.2, 6, 0], [7.8, 10, 18]]) {
    for (let i = 0; i < n; i++) {
      const a = THREE.MathUtils.degToRad(mula + (i * 360) / n), x = Math.sin(a) * r, z = -Math.cos(a) * r;
      gabung.tambah(new THREE.BoxGeometry(1.2, 0.03, 0.4), PANEL_LAMPU, x, TINGGI - 0.015, z, -a);
      if (r > 0 && r < 5) titikLampu.push([x, z]);
    }
  }
  // Lampu titik hangat (Bilik Disiplin: empat lampu #fff1da). Kualiti rendah: dua sahaja.
  const lampu = [];
  titikLampu.filter((_, i) => i % (rendah ? 3 : 1) === 0).slice(0, rendah ? 2 : 6).forEach(([x, z]) => {
    const l = new THREE.PointLight('#fff1da', rendah ? 34 : 18, 0, 2);
    l.position.set(x, TINGGI - 0.4, z);
    adegan.add(l); lampu.push(l);
  });

  // ---------- Papan nama besar di dinding utara (gaya papan "Selamat datang" Bilik Disiplin) ----------
  const tSambut = T.papan(['Selamat datang ke', 'Sekolah Maya SMK Bugaya II', 'Welcome to SMK Bugaya II Virtual School'], { w: 1024, h: 390, saiz: [60, 84, 50] }, rendah);
  const sambut = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.98), new THREE.MeshStandardMaterial({ map: tSambut, emissive: '#ffffff', emissiveMap: tSambut, emissiveIntensity: 0.35, roughness: 0.6 }));
  sambut.position.set(0, 4.55, -APOTEM + 0.42);
  adegan.add(sambut);
  gabung.tambah(new THREE.BoxGeometry(5.34, 2.12, 0.03), std('#e0b252', { metalness: 0.6, roughness: 0.35 }), 0, 4.55, -APOTEM + 0.39);

  // ---------- Tingkap dengan langsir (dinding sisi) ----------
  const tPemandangan = T.pemandangan();
  const KACA = new THREE.MeshBasicMaterial({ map: tPemandangan });
  const BINGKAI = std('#f7f7f5', { roughness: 0.4 }), LANGSIR = std('#e9dcc6', { roughness: 1 }), ROD = std('#9ca3af', { metalness: 0.8, roughness: 0.3 });
  const tingkap = (sudut) => {
    const p = diDinding(sudut, APOTEM - 0.03);
    gabung.tambahDalam(p, new THREE.PlaneGeometry(1.6, 1.1), KACA, 0, 1.75, 0.01);
    for (const [w, h, d, x, y, z] of [[1.72, 0.06, 0.06, 0, 0.58, 0.03], [1.8, 0.06, 0.16, 0, -0.59, 0.07], [0.06, 1.2, 0.06, -0.83, 0, 0.03], [0.06, 1.2, 0.06, 0.83, 0, 0.03], [0.04, 1.1, 0.04, 0, 0, 0.03], [1.6, 0.04, 0.04, 0, 0.12, 0.03]])
      gabung.tambahDalam(p, new THREE.BoxGeometry(w, h, d), BINGKAI, x, 1.75 + y, z);
    for (const s of [-1, 1]) gabung.tambahDalam(p, new THREE.BoxGeometry(0.28, 1.55, 0.05), LANGSIR, s, 1.7, 0.08);
    gabung.tambahDalam(p, new THREE.BoxGeometry(2.4, 0.03, 0.03), ROD, 0, 2.53, 0.1);
  };
  for (const s of [-108, -144, 108, 126]) tingkap(s);

  // ---------- Sofa (Bilik Disiplin) di bawah tingkap ----------
  const SOFA = std('#2f6f8f', { roughness: 0.95 }), SOFA2 = std(new THREE.Color('#2f6f8f').offsetHSL(0, 0, 0.07).getStyle(), { roughness: 0.95 }), KAKI = std('#3a2a1e');
  const sofa = (sudut) => {
    const p = diDinding(sudut, APOTEM - 0.75);
    for (const [x, z] of [[-0.72, -0.3], [0.72, -0.3], [-0.72, 0.3], [0.72, 0.3]]) gabung.tambahDalam(p, new THREE.CylinderGeometry(0.03, 0.025, 0.1, 8), KAKI, x, 0.05, z);
    gabung.tambahDalam(p, new THREE.BoxGeometry(1.6, 0.22, 0.8), SOFA, 0, 0.21, 0);
    for (const x of [-0.38, 0.38]) gabung.tambahDalam(p, new THREE.BoxGeometry(0.74, 0.14, 0.6), SOFA2, x, 0.39, 0.07);
    gabung.tambahDalam(p, new THREE.BoxGeometry(1.6, 0.56, 0.18), SOFA, 0, 0.6, -0.31);
    for (const x of [-0.38, 0.38]) gabung.tambahDalam(p, new THREE.BoxGeometry(0.72, 0.38, 0.12), SOFA2, x, 0.62, -0.17, 0, -0.12);
    for (const x of [-0.8, 0.8]) gabung.tambahDalam(p, new THREE.BoxGeometry(0.14, 0.42, 0.8), SOFA, x, 0.4, 0);
    bayang(p.x, p.z, 2.1, 1.3, 0.5, p.ry);
    const c = Math.cos(p.ry), s = Math.sin(p.ry);
    for (const x of [-0.6, 0, 0.6]) halangan.push({ x: p.x + x * c, z: p.z - x * s, r: 0.5 });
  };
  for (const s of [-108, -144, 108]) sofa(s);

  // ---------- Lampu meja sisi ----------
  const KAYU = std('#7a5230', { roughness: 0.5 }), KROM = std('#9ca3af', { metalness: 0.8, roughness: 0.3 });
  const TUDUNG_LAMPU = new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffcf7a', emissiveIntensity: 0.9, side: THREE.DoubleSide });
  const lampuMeja = (sudut) => {
    const { x, z } = diDinding(sudut, APOTEM - 0.6);
    gabung.tambah(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 24), KAYU, x, 0.56, z);
    gabung.tambah(new THREE.CylinderGeometry(0.03, 0.03, 0.54, 8), KROM, x, 0.27, z);
    gabung.tambah(new THREE.CylinderGeometry(0.16, 0.18, 0.02, 16), KROM, x, 0.01, z);
    gabung.tambah(new THREE.CylinderGeometry(0.07, 0.09, 0.1, 16), std('#e7e5e4'), x, 0.63, z);
    gabung.tambah(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), KROM, x, 0.78, z);
    gabung.tambah(new THREE.CylinderGeometry(0.1, 0.17, 0.2, 20, 1, true), TUDUNG_LAMPU, x, 0.92, z);
    bayang(x, z, 0.8, 0.8, 0.4);
    halangan.push({ x, z, r: 0.3 });
  };
  for (const s of [-97, 117]) lampuMeja(s);

  // ---------- Pokok dalam pasu (Bilik Disiplin) ----------
  const PASU = std('#ece7df', { roughness: 0.4 }), BIBIR = std('#d6cfc4', { roughness: 0.4 }), TANAH = std('#3f2a1d');
  const DAUN = [std('#2e7d32', { roughness: 0.7 }), std('#43a047', { roughness: 0.7 }), std('#1b5e20', { roughness: 0.7 })];
  const daun = new THREE.SphereGeometry(0.17, rendah ? 6 : 10, rendah ? 5 : 8);
  const pokok = (sudut, skala = 1.25) => {
    const { x, z } = diDinding(sudut, APOTEM - 0.6), r = T.rawak(Math.round(x * 13 + z * 7) + 99);
    const k = skala;
    gabung.tambah(new THREE.CylinderGeometry(0.2 * k, 0.15 * k, 0.42 * k, 24), PASU, x, 0.21 * k, z);
    gabung.tambah(new THREE.CylinderGeometry(0.205 * k, 0.205 * k, 0.04 * k, 24), BIBIR, x, 0.42 * k, z);
    gabung.tambah(new THREE.CylinderGeometry(0.18 * k, 0.18 * k, 0.02 * k, 20), TANAH, x, 0.42 * k, z);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < 10; i++) {
      const c = (i / 9) * Math.PI * 2 + r() * 0.4, u = i === 9 ? 0 : 0.5 + r() * 0.5, d = i === 9 ? 0 : 0.28 + r() * 0.08;
      const g = daun.clone();
      const sk = i === 9 ? new THREE.Vector3(0.5, 1.4, 0.5) : new THREE.Vector3(0.45, 1.25, 0.18);
      q.setFromEuler(new THREE.Euler(u, c, 0, 'YXZ'));
      g.applyMatrix4(m4.compose(new THREE.Vector3(Math.sin(c) * Math.sin(u) * d, (i === 9 ? 0.75 : 0.5 + Math.cos(u) * d), Math.cos(c) * Math.sin(u) * d), q, sk));
      g.scale(k, k, k);
      gabung.tambah(g, DAUN[i % 3], x, 0, z);
    }
    bayang(x, z, 0.8 * k, 0.8 * k, 0.45);
    halangan.push({ x, z, r: 0.35 * k });
  };
  for (const s of [-86, -126, 90, 140]) pokok(s);

  // ---------- Pintu masuk (selatan): tikar lantai sahaja supaya kamera tidak terhalang ----------
  const tikar = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshStandardMaterial({ roughness: 0.9, map: T.papan(['PINTU MASUK'], { w: 1024, h: 256, saiz: [110], bingkai: '#3fb6c6' }, rendah) }));
  tikar.rotation.x = -Math.PI / 2; tikar.position.set(0, 0.008, R + 0.1);
  adegan.add(tikar);

  // ---------- Kaunter penyambut (kanan pintu masuk) menghadap tengah lobi ----------
  const kaunter = { x: 3.6, z: 6.6, ry: Math.atan2(-3.6, -6.6) };
  const sektor = (r1, r2, a, h) => {
    const k = new THREE.Shape(), c = -Math.PI / 2;
    k.absarc(0, 0, r2, c - a, c + a, false); k.absarc(0, 0, r1, c + a, c - a, true);
    return new THREE.ExtrudeGeometry(k, { depth: h, bevelEnabled: false, curveSegments: 20 }).rotateX(-Math.PI / 2);
  };
  gabung.tambahDalam(kaunter, sektor(1.12, 1.5, Math.PI * 0.42, 1.05), std('#7a5230', { roughness: 0.6 }), 0, 0, -0.9);
  gabung.tambahDalam(kaunter, sektor(1.05, 1.58, Math.PI * 0.44, 0.06), std('#6b4426', { roughness: 0.5 }), 0, 1.05, -0.9);
  gabung.tambahDalam(kaunter, new THREE.CylinderGeometry(1.52, 1.52, 0.03, 24, 1, true, -Math.PI * 0.42, Math.PI * 0.84), LED, 0, 0.13, -0.9);
  gabung.tambahDalam(kaunter, sektor(1.1, 1.52, Math.PI * 0.43, 0.12), GELAP, 0, 0, -0.9);
  bayang(kaunter.x, kaunter.z, 3.2, 1.8, 0.4, kaunter.ry);
  halangan.push({ x: kaunter.x, z: kaunter.z, r: 1.05 }, { x: kaunter.x + Math.sin(kaunter.ry) * -0.9, z: kaunter.z + Math.cos(kaunter.ry) * -0.9, r: 1.0 });
  const tK = T.papan(['Kaunter Penyambut', 'Selamat datang'], { w: 1024, h: 300, saiz: [96, 62], bingkai: '#e0b252' }, rendah);
  const papanK = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.44), new THREE.MeshStandardMaterial({ map: tK, emissive: '#ffffff', emissiveMap: tK, emissiveIntensity: 0.35, roughness: 0.6 }));
  papanK.position.set(kaunter.x + Math.sin(kaunter.ry) * 0.62, 0.6, kaunter.z + Math.cos(kaunter.ry) * 0.62);
  papanK.rotation.y = kaunter.ry;
  adegan.add(papanK);
  // Trofi emas di atas kaunter (Bilik Disiplin)
  const EMAS = std('#e0b252', { metalness: 0.8, roughness: 0.25 });
  for (const [w, h, y] of [[0.06, 0.12, 1.17], [0.02, 0.06, 1.26], [0.1, 0.12, 1.35]]) gabung.tambahDalam(kaunter, new THREE.CylinderGeometry(w, w * 0.7, h, 16), EMAS, -0.7, y, -0.52);

  // Hologram penyambut: figura lut sinar berimbasan di belakang kaunter
  const holo = new THREE.Group();
  const imb = T.imbasan();
  const bahanHolo = new THREE.MeshBasicMaterial({ color: '#5eead4', map: imb, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
  const tubuh = (geo, y) => { const m = new THREE.Mesh(geo, bahanHolo); m.position.y = y; holo.add(m); return m; };
  tubuh(new THREE.CylinderGeometry(0.2, 0.3, 0.7, 16, 1, true), 1.55);
  tubuh(new THREE.SphereGeometry(0.17, 16, 12), 2.07);
  tubuh(new THREE.CylinderGeometry(0.3, 0.36, 0.9, 16, 1, true), 0.95);
  const lambai = new THREE.Group(); lambai.position.set(0.24, 1.82, 0); holo.add(lambai);   // lengan melambai dari bahu
  const lengan = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.42, 8), bahanHolo); lengan.position.y = 0.2; lambai.add(lengan);
  lambai.rotation.z = -0.5;
  { const t = tubuh(new THREE.CylinderGeometry(0.045, 0.04, 0.5, 8), 1.58); t.position.x = -0.26; t.rotation.z = 0.12; }
  const kon = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.08, 2.0, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }));
  kon.position.y = 1.15; holo.add(kon);
  const dulang = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 24), LOGAM);
  dulang.position.y = 0.04; holo.add(dulang);
  const gelangHolo = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.34, 32).rotateX(-Math.PI / 2), nyala('#22d3ee'));
  gelangHolo.position.y = 0.085; holo.add(gelangHolo);
  holo.position.set(kaunter.x + Math.sin(kaunter.ry) * -1.25, 0, kaunter.z + Math.cos(kaunter.ry) * -1.25);
  holo.rotation.y = kaunter.ry;
  adegan.add(holo);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.44), new THREE.MeshBasicMaterial({
    map: T.papan(['Selamat datang!', 'Pilih bilik di gerbang portal'], { w: 1024, h: 300, saiz: [86, 54], latar: '#052b33', bingkai: '#22d3ee' }, rendah), transparent: true, opacity: 0.92, toneMapped: false,
  }));
  label.position.set(0, 2.55, 0); holo.add(label);

  let masa = 0;
  return {
    halangan,
    lampu,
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
