// Avatar low-poly daripada bentuk asas.
import * as THREE from 'three';

export function buatAvatar() {
  const kumpulan = new THREE.Group();
  const bahan = (w) => new THREE.MeshLambertMaterial({ color: w });
  const bahagian = (geo, warna, x, y, z, induk = kumpulan) => {
    const m = new THREE.Mesh(geo, bahan(warna));
    m.position.set(x, y, z);
    m.castShadow = true;
    induk.add(m);
    return m;
  };

  bahagian(new THREE.BoxGeometry(0.6, 0.7, 0.34), '#ffffff', 0, 1.05, 0);          // baju
  bahagian(new THREE.SphereGeometry(0.28, 12, 10), '#d9a577', 0, 1.7, 0);          // kepala
  bahagian(new THREE.SphereGeometry(0.3, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#23180f', 0, 1.74, -0.02);
  for (const x of [-0.1, 0.1]) bahagian(new THREE.SphereGeometry(0.035, 6, 6), '#111111', x, 1.69, 0.265);

  // Anggota berputar pada sendi atas
  const anggota = (x, y, panjang, warna) => {
    const sendi = new THREE.Group();
    sendi.position.set(x, y, 0);
    kumpulan.add(sendi);
    bahagian(new THREE.BoxGeometry(0.2, panjang, 0.22), warna, 0, -panjang / 2, 0, sendi);
    return sendi;
  };
  const kaki = [anggota(-0.15, 0.7, 0.7, '#1e3a6e'), anggota(0.15, 0.7, 0.7, '#1e3a6e')];
  const tangan = [anggota(-0.42, 1.38, 0.62, '#d9a577'), anggota(0.42, 1.38, 0.62, '#d9a577')];

  let fasa = 0;
  const animasi = (dt, kelajuan) => {
    fasa += dt * 9 * kelajuan;
    const ayun = kelajuan > 0 ? Math.sin(fasa) * 0.7 : 0;
    kaki[0].rotation.x = ayun; kaki[1].rotation.x = -ayun;
    tangan[0].rotation.x = -ayun; tangan[1].rotation.x = ayun;
  };

  return { objek: kumpulan, animasi };
}
