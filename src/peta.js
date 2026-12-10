// Peta 3D hologram Sekolah Maya di atas meja tengah lobi: model kecil setiap bilik (bentuk tersendiri, warna bilik)
// disusun mengikut arah gerbangnya, disambung ke teras "Lobi" dengan laluan cahaya beranimasi.
// Tekan model bilik untuk masuk (main.js: kesan lenyap hologram). Bilik "akan datang" dipaparkan pudar dan kelabu.
// Draw call kecil: semua isian satu mesh (warna bucu), semua garis tepi satu mesh, semua laluan satu mesh.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { std, nyala } from './lobi.js';
import * as T from './tekstur.js';

const TINGGI_MEJA = 0.95;
const PARAS = TINGGI_MEJA + 0.1;      // tapak peta (terapung di atas kaca meja)
const R_BILIK = 1.18;                 // jarak model bilik dari pusat peta
const SKALA = 1.5;                    // saiz model bilik
const SEBAR = 2;                      // sudut peta = sudut gerbang x 2 (urutan sama, bilik tersebar mengelilingi teras)
const R_TERAS = 0.3;
const KELABU = '#64748b';

// ---------- Bentuk model (ruang setempat: tapak y = 0, menghadap +z ke pusat peta) ----------
const kotak = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
const silinder = (r, h, x = 0, y = 0, z = 0, seg = 16) => new THREE.CylinderGeometry(r, r, h, seg).translate(x, y + h / 2, z);
const skrin = (w, h, x, y, z, ry) => new THREE.BoxGeometry(w, h, 0.012).rotateY(ry).translate(x, y + h / 2, z);
const BENTUK = {
  // Bilik PBS: bangunan rendah dengan tiga rak fail di hadapannya
  pbs: () => [kotak(0.42, 0.2, 0.26, 0, 0, -0.04), kotak(0.46, 0.03, 0.3, 0, 0.2, -0.04),
    ...[-0.13, 0, 0.13].map((x) => kotak(0.09, 0.2, 0.05, x, 0, 0.14)), ...[0.06, 0.12].map((y) => kotak(0.36, 0.008, 0.06, 0, y, 0.14))],
  // Bilik e-RPH: tapak dengan tiga skrin hologram terapung
  erph: () => [kotak(0.42, 0.06, 0.3), skrin(0.24, 0.16, 0, 0.12, 0, 0), skrin(0.13, 0.11, -0.19, 0.12, 0.05, 0.5), skrin(0.13, 0.11, 0.19, 0.12, 0.05, -0.5)],
  // Bilik Disiplin bersambung dengan Bilik Pengawas (lebih kecil) melalui jambatan
  disiplin: () => [kotak(0.26, 0.3, 0.26, -0.09, 0, 0), kotak(0.3, 0.03, 0.3, -0.09, 0.3, 0), kotak(0.16, 0.18, 0.18, 0.18, 0, 0.02),
    kotak(0.12, 0.05, 0.06, 0.05, 0.1, 0.02), silinder(0.035, 0.12, 0.18, 0.18, 0.02, 10)],
  // Modul Matematik: satu blok setiap tingkatan
  blokMat: (tinggi) => [kotak(0.17, tinggi, 0.17), kotak(0.2, 0.025, 0.2, 0, tinggi), new THREE.TetrahedronGeometry(0.05).translate(0, tinggi + 0.09, 0)],
  // Ruang Masa Nyata: kubah dengan antena
  'masa-nyata': () => [new THREE.SphereGeometry(0.17, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), silinder(0.19, 0.03), silinder(0.012, 0.22, 0, 0.15, 0, 6), new THREE.SphereGeometry(0.03, 8, 6).translate(0, 0.39, 0)],
  // Portal Pentadbir: menara dengan bumbung piramid
  pentadbir: () => [kotak(0.16, 0.34, 0.16), new THREE.ConeGeometry(0.14, 0.12, 4).rotateY(Math.PI / 4).translate(0, 0.4, 0), kotak(0.3, 0.05, 0.22)],
  lain: () => [kotak(0.3, 0.22, 0.24)],
};

function warnakan(g, warna) {
  g = g.index ? g.toNonIndexed() : g;
  for (const a of ['uv', 'normal']) if (g.attributes[a]) g.deleteAttribute(a);
  const n = g.attributes.position.count, w = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { w[i * 3] = warna.r; w[i * 3 + 1] = warna.g; w[i * 3 + 2] = warna.b; }
  g.setAttribute('color', new THREE.BufferAttribute(w, 3));
  return g;
}

function teksturLaluan() {
  const c = document.createElement('canvas'); c.width = 8; c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, 'rgba(255,255,255,0)'); grad.addColorStop(0.45, 'rgba(255,255,255,1)'); grad.addColorStop(0.6, 'rgba(255,255,255,0.2)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, 0, 8, 64);
  g.fillStyle = grad; g.fillRect(0, 0, 8, 64);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function binaPeta(adegan, pintu, { kurangGerak, gabung, kecil = false }) {
  // Meja (gaya Bilik Disiplin): logam gelap, kaca bercahaya, lis LED cyan (digabungkan)
  const LOGAM = std('#1e293b', { metalness: 0.75, roughness: 0.3 });
  const KACA = new THREE.MeshStandardMaterial({ color: '#0b1f36', roughness: 0.15, metalness: 0.4, emissive: '#0e7490', emissiveIntensity: 0.35 });
  const SIAN = nyala('#22d3ee');
  gabung.tambah(new THREE.CylinderGeometry(0.9, 1.1, 0.12, 40), LOGAM, 0, 0.06, 0);
  gabung.tambah(new THREE.CylinderGeometry(0.55, 0.75, 0.8, 40), LOGAM, 0, 0.5, 0);
  gabung.tambah(new THREE.CylinderGeometry(1.75, 1.55, 0.12, 48), LOGAM, 0, TINGGI_MEJA - 0.06, 0);
  gabung.tambah(new THREE.CylinderGeometry(1.77, 1.77, 0.05, 48, 1, true), SIAN, 0, TINGGI_MEJA - 0.03, 0);
  gabung.tambah(new THREE.CircleGeometry(1.65, 48), KACA, 0, TINGGI_MEJA + 0.004, 0, 0, -Math.PI / 2);
  gabung.tambah(new THREE.RingGeometry(1.58, 1.62, 48), SIAN, 0, TINGGI_MEJA + 0.008, 0, 0, -Math.PI / 2);

  const peta = new THREE.Group(); peta.position.y = PARAS;
  adegan.add(peta);
  const isi = [], garis = [], laluan = [], sasaran = [];
  const w = new THREE.Color();
  const lukisLabel = (teks, x, y, z, pudar, skala = 1) => {
    const t = T.papan([teks], { w: 512, h: 128, saiz: [60], latar: pudar ? 'rgba(15,23,42,0.6)' : 'rgba(6,32,43,0.85)', bingkai: pudar ? '#64748b' : '#22d3ee' }, kecil);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: pudar ? 0.6 : 1, toneMapped: false, depthWrite: false }));
    s.scale.set(0.62 * skala, 0.155 * skala, 1); s.position.set(x, y, z); s.renderOrder = 7;
    peta.add(s);
  };

  // Teras "Lobi" di tengah
  w.set('#22d3ee');
  for (const g of [silinder(R_TERAS, 0.05, 0, 0, 0, 24), new THREE.CylinderGeometry(R_TERAS * 0.55, R_TERAS * 0.75, 0.12, 24).translate(0, 0.11, 0)]) {
    garis.push(warnakan(new THREE.EdgesGeometry(g, 25), w)); isi.push(warnakan(g, w));
  }
  lukisLabel('LOBI', 0, 0.36, 0, false, 0.75);

  const tempatModel = (sudut, sisi = 0) => {
    const x = Math.sin(sudut) * R_BILIK, z = -Math.cos(sudut) * R_BILIK;
    return { x: x + Math.cos(sudut) * sisi, z: z + Math.sin(sudut) * sisi, ry: -sudut };   // sisi: anjakan tangen
  };
  const tambahModel = (geos, tempat, warna, pudar, maklumat) => {
    const wg = new THREE.Color(pudar ? KELABU : warna).multiplyScalar(pudar ? 0.45 : 1);
    const m4 = new THREE.Matrix4().compose(new THREE.Vector3(tempat.x, 0, tempat.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), tempat.ry), new THREE.Vector3(SKALA, SKALA, SKALA));
    const geoBilik = [];
    for (const g of geos) {
      g.applyMatrix4(m4);
      garis.push(warnakan(new THREE.EdgesGeometry(g, 25), wg));
      geoBilik.push(warnakan(g.clone(), new THREE.Color('#ffffff')));
      isi.push(warnakan(g, wg));
    }
    // Sasaran tekan: kotak tidak dilukis, lebih besar daripada model (mudah ditekan di telefon)
    const kotakTekan = new THREE.Mesh(new THREE.BoxGeometry(maklumat.lebar || 0.62, 0.8, 0.6), new THREE.MeshBasicMaterial());
    kotakTekan.position.set(tempat.x, 0.36, tempat.z); kotakTekan.rotation.y = tempat.ry; kotakTekan.visible = false;
    peta.add(kotakTekan);
    const sorot = new THREE.Mesh(mergeGeometries(geoBilik), new THREE.MeshBasicMaterial({ color: pudar ? KELABU : warna, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    sorot.visible = false; peta.add(sorot);
    sasaran.push({ ...maklumat, objek: kotakTekan, sorot, pudar });
  };

  for (const p0 of pintu) {
    const p = { ...p0, sudut: p0.sudut * SEBAR };
    const b = p.bilik, pudar = b.jenis === 'akan-datang';
    // Laluan cahaya dari teras ke bilik (UV v mengalir keluar ke arah bilik)
    const mula = R_TERAS + 0.04, tamat = R_BILIK - 0.3, panjang = tamat - mula, tengah = (mula + tamat) / 2;
    const jalur = new THREE.PlaneGeometry(0.045, panjang).rotateX(-Math.PI / 2).rotateY(-p.sudut)
      .translate(Math.sin(p.sudut) * tengah, 0.012, -Math.cos(p.sudut) * tengah);
    const uv = jalur.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * panjang * 2.2);
    w.set(pudar ? KELABU : b.warna).multiplyScalar(pudar ? 0.4 : 1);
    const n = jalur.attributes.position.count, wl = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) wl.set([w.r, w.g, w.b], i * 3);
    jalur.setAttribute('color', new THREE.BufferAttribute(wl, 3)); jalur.deleteAttribute('normal');
    laluan.push(jalur.index ? jalur.toNonIndexed() : jalur);

    if (b.pilihan?.length) {
      // Modul Matematik: satu blok bagi setiap tingkatan, setiap satu boleh ditekan
      b.pilihan.forEach((pil, i) => {
        const sisi = (i - (b.pilihan.length - 1) / 2) * 0.36;
        const tempat = tempatModel(p.sudut, sisi);
        tambahModel(BENTUK.blokMat(0.2 + i * 0.08), tempat, b.warna, pudar, { id: pil.id, bilik: b, nama: `${b.nama} ${pil.nama}`, url: pil.url, lebar: 0.36 });
        lukisLabel('Matematik ' + pil.nama.replace('Tingkatan ', 'T'), tempat.x, 0.62 + i * 0.12, tempat.z, pudar, 0.8);
      });
    } else {
      const tempat = tempatModel(p.sudut);
      tambahModel((BENTUK[b.id] || BENTUK.lain)(), tempat, b.warna, pudar, { id: b.id, bilik: b, nama: b.nama, url: pudar ? '' : b.url });
      lukisLabel(b.id === 'disiplin' ? 'Disiplin · Pengawas' : b.nama, tempat.x, 0.72, tempat.z, pudar, 1.05);
    }
  }

  const bahanIsi = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide });
  const bahanGaris = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95, toneMapped: false });
  const tLaluan = teksturLaluan();
  const bahanLaluan = new THREE.MeshBasicMaterial({ vertexColors: true, map: tLaluan, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  peta.add(new THREE.Mesh(mergeGeometries(isi), bahanIsi));
  peta.add(new THREE.LineSegments(mergeGeometries(garis), bahanGaris));
  peta.add(new THREE.Mesh(mergeGeometries(laluan), bahanLaluan));

  // "Anda di sini": titik kuning pada peta (kedudukan pengguna di lobi, diskalakan)
  const anda = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 12), nyala('#fde047'));
  anda.position.y = 0.02; peta.add(anda);

  // Pancaran projektor dan gelang imbasan yang naik
  const pancar = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.5, 0.9, 40, 1, true),
    new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }));
  pancar.position.y = PARAS + 0.45;
  adegan.add(pancar);
  const imbas = new THREE.Mesh(new THREE.RingGeometry(1.52, 1.58, 48).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: '#67e8f9', transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  adegan.add(imbas);

  let masa = 0, sorotan = null;
  return {
    halangan: [{ x: 0, z: 0, r: 1.8 }],
    /** Sasaran tekan: { id, bilik, nama, url, objek, pudar } */
    sasaran,
    /** Serlah model yang ditekan (denyut cahaya). */
    serlah(s, ms = 650) {
      if (sorotan) sorotan.sorot.visible = false;
      sorotan = s; s.sorot.visible = true; s.mulaSorot = masa;
      return new Promise((siap) => setTimeout(siap, kurangGerak ? 150 : ms));
    },
    kemas(dt, pos) {
      masa += dt;
      if (pos) { const k = R_BILIK / 7.4; anda.position.x = THREE.MathUtils.clamp(pos.x * k, -1.5, 1.5); anda.position.z = THREE.MathUtils.clamp(pos.z * k, -1.5, 1.5); }
      if (sorotan) {
        const t = masa - sorotan.mulaSorot;
        sorotan.sorot.material.opacity = 0.9 * Math.abs(Math.sin(t * 9)) * Math.max(0, 1 - t / 1.4);
        if (t > 1.4) { sorotan.sorot.visible = false; sorotan = null; }
      }
      if (kurangGerak) return;
      tLaluan.offset.y = (tLaluan.offset.y - dt * 0.9) % 1;
      peta.position.y = PARAS + Math.sin(masa * 1.3) * 0.012;
      bahanIsi.opacity = 0.3 + Math.sin(masa * 2.1) * 0.04;
      anda.scale.setScalar(1 + Math.sin(masa * 5) * 0.25);
      const t = (masa * 0.35) % 1;
      imbas.position.y = TINGGI_MEJA + 0.02 + t * 0.9;
      imbas.material.opacity = 0.5 * (1 - t);
    },
  };
}
