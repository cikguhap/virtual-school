// Meja peta hologram di tengah atrium: model kecil sekolah (garis + isian lut sinar) berputar
// perlahan, dengan penanda berwarna bagi setiap bilik pada arah gerbangnya (seperti kompas).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { std, nyala } from './lobi.js';

const TINGGI_MEJA = 0.95;

export function binaPeta(adegan, pintu, { kurangGerak, gabung }) {
  // Gaya Bilik Disiplin: logam gelap berkilat, kaca gelap dan lis LED cyan; hologram tidak ditone-map.
  const LOGAM = std('#1e293b', { metalness: 0.75, roughness: 0.3 });
  const KACA = new THREE.MeshStandardMaterial({ color: '#0b1f36', roughness: 0.15, metalness: 0.4, emissive: '#0e7490', emissiveIntensity: 0.35 });
  const SIAN = nyala('#22d3ee');

  // Meja: tapak, tiang dan permukaan kaca bercahaya (digabungkan)
  gabung.tambah(new THREE.CylinderGeometry(0.9, 1.1, 0.12, 40), LOGAM, 0, 0.06, 0);
  gabung.tambah(new THREE.CylinderGeometry(0.55, 0.75, 0.8, 40), LOGAM, 0, 0.5, 0);
  gabung.tambah(new THREE.CylinderGeometry(1.75, 1.55, 0.12, 48), LOGAM, 0, TINGGI_MEJA - 0.06, 0);
  gabung.tambah(new THREE.CylinderGeometry(1.77, 1.77, 0.05, 48, 1, true), SIAN, 0, TINGGI_MEJA - 0.03, 0);
  gabung.tambah(new THREE.CircleGeometry(1.65, 48), KACA, 0, TINGGI_MEJA + 0.004, 0, 0, -Math.PI / 2);
  gabung.tambah(new THREE.RingGeometry(1.32, 1.38, 48), SIAN, 0, TINGGI_MEJA + 0.008, 0, 0, -Math.PI / 2);
  gabung.tambah(new THREE.RingGeometry(0.55, 0.58, 40), SIAN, 0, TINGGI_MEJA + 0.008, 0, 0, -Math.PI / 2);

  // Model sekolah: bangunan sebagai kotak (isian lut sinar + garis tepi)
  const bangunan = [
    [0, 0.12, -0.32, 0.9, 0.24, 0.22],      // blok pentadbiran
    [-0.48, 0.09, 0.05, 0.2, 0.18, 0.62],    // blok kelas kiri
    [0.48, 0.09, 0.05, 0.2, 0.18, 0.62],     // blok kelas kanan
    [0, 0.07, 0.36, 0.42, 0.14, 0.18],       // dewan
    [0, 0.2, -0.32, 0.22, 0.16, 0.24],       // menara jam
  ];
  const isi = [], garis = [];
  for (const [x, y, z, w, h, d] of bangunan) {
    const b = new THREE.BoxGeometry(w, h, d).translate(x, y, z);
    isi.push(b.toNonIndexed()); garis.push(new THREE.EdgesGeometry(b));
  }
  const padang = new THREE.PlaneGeometry(0.5, 0.36).rotateX(-Math.PI / 2).translate(0, 0.005, 0.02);
  garis.push(new THREE.EdgesGeometry(padang));
  for (const [x, z] of [[-0.75, -0.45], [0.75, -0.45], [-0.75, 0.45], [0.75, 0.45]]) {
    const pokok = new THREE.ConeGeometry(0.05, 0.14, 6).translate(x, 0.07, z);
    isi.push(pokok.toNonIndexed()); garis.push(new THREE.EdgesGeometry(pokok));
  }
  for (const g of isi) { g.deleteAttribute('uv'); }
  const model = new THREE.Group();
  model.add(new THREE.Mesh(mergeGeometries(isi.map((g) => { g.deleteAttribute('normal'); return g; })),
    new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })));
  model.add(new THREE.LineSegments(mergeGeometries(garis), new THREE.LineBasicMaterial({ color: '#a5f3fc', transparent: true, opacity: 0.9, toneMapped: false })));
  model.scale.setScalar(1.6);
  model.position.y = TINGGI_MEJA + 0.22;
  adegan.add(model);

  // Pancaran projektor dan gelang imbasan yang naik
  const pancar = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.2, 1.1, 40, 1, true),
    new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }));
  pancar.position.y = TINGGI_MEJA + 0.55;
  adegan.add(pancar);
  const imbas = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.37, 48).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: '#67e8f9', transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  adegan.add(imbas);

  // Penanda bilik: pin berwarna pada arah setiap gerbang (InstancedMesh: 2 draw call)
  const pin = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.11, 0), new THREE.MeshBasicMaterial({ toneMapped: false }), pintu.length);
  const tiang = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.7, 6),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }), pintu.length);
  const m = new THREE.Matrix4(), w = new THREE.Color();
  pintu.forEach((p, i) => {
    const x = Math.sin(p.sudut) * 1.5, z = -Math.cos(p.sudut) * 1.5;
    w.set(p.bilik.jenis === 'akan-datang' ? '#64748b' : p.bilik.warna);
    m.makeTranslation(x, TINGGI_MEJA + 0.78, z); pin.setMatrixAt(i, m); pin.setColorAt(i, w);
    m.makeTranslation(x, TINGGI_MEJA + 0.35, z); tiang.setMatrixAt(i, m); tiang.setColorAt(i, w);
  });
  adegan.add(pin, tiang);

  let masa = 0;
  return {
    halangan: [{ x: 0, z: 0, r: 1.8 }],
    kemas(dt) {
      if (kurangGerak) return;
      masa += dt;
      model.rotation.y += dt * 0.25;
      const t = (masa * 0.4) % 1;
      imbas.position.y = TINGGI_MEJA + 0.02 + t * 1.1;
      imbas.material.opacity = 0.6 * (1 - t);
      pin.position.y = Math.sin(masa * 2) * 0.03;
    },
  };
}
