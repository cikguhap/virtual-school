// Portal warp hologram, disusun separuh bulatan di utara lobi. Setiap portal: bulatan bercahaya di lantai,
// pusaran, silinder hologram bertulis nama bilik, cincin atas dan zarah naik. Berjalan ke dalam bulatan
// membuka jam tangan (main.js).
// Semuanya dijana daripada config/rooms.json: bilangan, susunan (kiri ke kanan), warna, jenis dan pilihan T4/T5.
//   sedia-ada  : warna bilik, pusaran berputar
//   terhad     : seperti di atas, dengan ikon kunci terapung dan "Akses terhad"
//   akan-datang: kelabu dan malap, tiada pusaran, "Akan datang"
import * as THREE from 'three';
import * as T from './tekstur.js';
import { std, nyala } from './lobi.js';

export const R_PORTAL = 7.4;          // jarak pusat portal dari tengah lobi
export const JEJARI = 1.05;           // jejari silinder / bulatan portal
const TINGGI_S = 2.6;                 // tinggi silinder hologram

const IKON = { pbs: '📊', erph: '📝', disiplin: '🛡️', matematik: '📐', 'masa-nyata': '📡', pentadbir: '🗝️' };

function subtajuk(b) {
  if (b.jenis === 'akan-datang') return 'Akan datang';
  if (b.jenis === 'terhad') return 'Akses terhad';
  if (b.pilihan?.length) return b.pilihan.map((p) => p.nama).join(' · ');
  return 'Portal';
}

export function binaGerbang(adegan, bilik, { rendah, kurangGerak, gabung, dari }) {
  const n = bilik.length;
  const julat = THREE.MathUtils.degToRad(Math.min(150, Math.max(0, n - 1) * 34));
  const LOGAM = std('#1e293b', { metalness: 0.75, roughness: 0.3 });
  const GELAP = std('#0f172a', { metalness: 0.6, roughness: 0.35 });
  const tCahaya = T.cahaya();
  const led = T.jalurLED(rendah ? 256 : 512);
  led.wrapS = led.wrapT = THREE.RepeatWrapping;
  const tambah = (warna, lain = {}) => new THREE.MeshBasicMaterial({ color: warna, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, ...lain });
  const halangan = [], pintu = [], hidup = [];
  let lencana = null;

  bilik.forEach((b, i) => {
    const sudut = n > 1 ? -julat / 2 + (i * julat) / (n - 1) : 0;     // dari utara; negatif = kiri
    const x = Math.sin(sudut) * R_PORTAL, z = -Math.cos(sudut) * R_PORTAL;
    const tutup = b.jenis === 'akan-datang', terhad = b.jenis === 'terhad';
    const warna = tutup ? '#94a3b8' : b.warna;
    const W = nyala(warna);
    const induk = new THREE.Group();
    induk.position.set(x, 0, z); induk.rotation.y = -sudut;
    adegan.add(induk);

    // Tapak logam dan tepi bercahaya
    gabung.tambah(new THREE.CylinderGeometry(JEJARI + 0.22, JEJARI + 0.3, 0.08, 48), GELAP, x, 0.04, z);
    gabung.tambah(new THREE.TorusGeometry(JEJARI + 0.2, 0.025, 6, 64), W, x, 0.085, z, 0, -Math.PI / 2);
    for (let k = 0; k < 6; k++) {                        // enam pemancar di sekeliling tapak
      const a = (k / 6) * Math.PI * 2;
      gabung.tambah(new THREE.BoxGeometry(0.16, 0.14, 0.16), LOGAM, x + Math.cos(a) * (JEJARI + 0.24), 0.11, z + Math.sin(a) * (JEJARI + 0.24), -a);
      gabung.tambah(new THREE.BoxGeometry(0.06, 0.03, 0.06), W, x + Math.cos(a) * (JEJARI + 0.24), 0.19, z + Math.sin(a) * (JEJARI + 0.24), -a);
    }
    // Cahaya lembut di lantai sekeliling portal
    const pancar = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), tambah(warna, { map: tCahaya, opacity: tutup ? 0.15 : 0.32 }));
    pancar.rotation.x = -Math.PI / 2; pancar.position.y = 0.012; induk.add(pancar);

    // Bulatan di lantai + pusaran
    const cincin = new THREE.Mesh(new THREE.CircleGeometry(JEJARI + 0.12, 64), tambah(warna, { map: T.cincinPortal(warna, rendah ? 256 : 512), opacity: tutup ? 0.45 : 1 }));
    cincin.rotation.x = -Math.PI / 2; cincin.position.y = 0.092; cincin.renderOrder = 2; induk.add(cincin);
    let pusar = null;
    if (!tutup) {
      pusar = new THREE.Mesh(new THREE.CircleGeometry(JEJARI * 0.8, 48), tambah(warna, { map: T.pusaran(warna, rendah ? 128 : 256), opacity: 0.9 }));
      pusar.rotation.x = -Math.PI / 2; pusar.position.y = 0.096; pusar.renderOrder = 3; induk.add(pusar);
    }

    // Silinder hologram bertulis nama bilik (luar), tirai cahaya (dalam)
    const tNama = T.silinderNama([b.nama.toUpperCase(), subtajuk(b)], warna, { ikon: IKON[b.id] || '', redup: tutup }, rendah);
    const silinder = new THREE.Mesh(new THREE.CylinderGeometry(JEJARI, JEJARI, TINGGI_S, 64, 1, true), tambah('#ffffff', { map: tNama, opacity: tutup ? 0.6 : 0.95, side: THREE.FrontSide }));
    silinder.position.y = 0.1 + TINGGI_S / 2; silinder.renderOrder = 4; induk.add(silinder);
    const tirai = new THREE.Mesh(new THREE.CylinderGeometry(JEJARI * 0.97, JEJARI * 0.97, TINGGI_S, 48, 1, true),
      tambah(warna, { map: T.silinderNama(['', ''], warna, { redup: tutup }, true), blending: THREE.NormalBlending, opacity: tutup ? 0.35 : 0.75, side: THREE.BackSide }));
    tirai.position.y = silinder.position.y; tirai.renderOrder = 1; induk.add(tirai);
    // Cincin atas terapung
    const atas = new THREE.Mesh(new THREE.TorusGeometry(JEJARI, 0.028, 8, 64), tambah(warna, { opacity: tutup ? 0.4 : 0.95 }));
    atas.rotation.x = Math.PI / 2; atas.position.y = 0.1 + TINGGI_S + 0.08; induk.add(atas);

    // Zarah naik (tidak dilukis dalam mod kualiti rendah)
    let zarah = null;
    if (!rendah && !tutup) {
      const N = 36, pos = new Float32Array(N * 3), laju = [];
      for (let k = 0; k < N; k++) {
        const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * JEJARI * 0.85;
        pos.set([Math.cos(a) * r, Math.random() * TINGGI_S, Math.sin(a) * r], k * 3); laju.push(0.35 + Math.random() * 0.6);
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      zarah = new THREE.Points(geo, new THREE.PointsMaterial({ color: warna, size: 0.06, map: tCahaya, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      zarah.userData.laju = laju; zarah.position.y = 0.1; induk.add(zarah);
    }

    // Kunci terapung (terhad)
    let kunci = null;
    if (terhad) {
      kunci = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.kunci(rendah ? 128 : 256), transparent: true, depthWrite: false, toneMapped: false }));
      kunci.scale.setScalar(0.62); kunci.position.y = 1.45; kunci.renderOrder = 5; induk.add(kunci);
    }

    // "Anda baru dari sini"
    if (dari && b.id === dari) {
      lencana = new THREE.Sprite(new THREE.SpriteMaterial({
        map: T.papan(['Anda baru dari sini'], { w: 1024, h: 230, latar: '#083344', bingkai: '#22d3ee', saiz: [96] }, rendah), transparent: true, toneMapped: false, depthTest: false,
      }));
      lencana.scale.set(1.6, 0.36, 1); lencana.position.y = 3.25; lencana.renderOrder = 6; induk.add(lencana);
    }

    // Laluan LED dari tepi permaidani ke portal
    const mula = 4.9, tamat = R_PORTAL - JEJARI - 0.32, panjang = tamat - mula;
    const tekstur = led.clone(); tekstur.repeat.set(1, panjang / 1.2); tekstur.needsUpdate = true;
    const laluan = new THREE.Mesh(new THREE.PlaneGeometry(0.22, panjang), new THREE.MeshBasicMaterial({
      color: warna, map: tekstur, transparent: true, opacity: tutup ? 0.4 : 0.9, depthWrite: false, toneMapped: false,
    }));
    laluan.rotation.set(-Math.PI / 2, 0, -sudut);
    const tengah = (mula + tamat) / 2;
    laluan.position.set(Math.sin(sudut) * tengah, 0.009, -Math.cos(sudut) * tengah);
    adegan.add(laluan);

    // Pemancar sahaja menjadi halangan; bulatan boleh dipijak
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; halangan.push({ x: x + Math.cos(a) * (JEJARI + 0.24), z: z + Math.sin(a) * (JEJARI + 0.24), r: 0.1 }); }

    pintu.push({ bilik: b, x, z, sudut });
    hidup.push({ tutup, cincin, pusar, silinder, tirai, atas, zarah, kunci, tekstur, fasa: i * 1.3 });
  });

  // Papan arah di tengah selatan (gaya papan Bilik Disiplin, pada tiang logam)
  const arah = new THREE.Group();
  const AX = -3.3, AZ = 4.6, AR = 0.55;
  arah.position.set(AX, 0, AZ); arah.rotation.y = AR; arah.scale.setScalar(0.85);
  adegan.add(arah);
  const tx = AX - Math.cos(AR) * 0.81, tz = AZ + Math.sin(AR) * 0.81;
  gabung.tambah(new THREE.CylinderGeometry(0.05, 0.05, 1.95, 10), LOGAM, tx, 0.98, tz);
  gabung.tambah(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 16), LOGAM, tx, 0.025, tz);
  const kiri = bilik.filter((_, i) => pintu[i].x < -0.5).map((b) => b.nama.replace('Bilik ', ''));
  const kanan = bilik.filter((_, i) => pintu[i].x > 0.5).map((b) => b.nama.replace('Bilik ', ''));
  const depan = bilik.filter((_, i) => Math.abs(pintu[i].x) <= 0.5).map((b) => b.nama.replace('Bilik ', ''));
  [[`◀  ${kiri.join(' · ')}`, 2.05], [`▲  ${depan.join(' · ') || 'Meja peta'}`, 1.62], [`${kanan.join(' · ')}  ▶`, 1.19]].forEach(([teks, y]) => {
    if (teks.replace(/[◀▶▲\s·]/g, '') === '') return;
    const t = T.papan([teks], { w: 1024, h: 200, saiz: [74], latar: '#13233d', bingkai: '#38bdf8' }, rendah);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.33), new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.6, side: THREE.DoubleSide }));
    p.position.set(0, y, 0.04); arah.add(p);
  });
  halangan.push({ x: tx, z: tz, r: 0.3 }, { x: AX, z: AZ, r: 0.4 });

  let masa = 0;
  return {
    pintu,
    halangan,
    kemas(dt) {
      if (kurangGerak) return;
      masa += dt;
      for (const h of hidup) {
        const m = masa + h.fasa;
        h.cincin.rotation.z += dt * (h.tutup ? 0.05 : 0.25);
        if (h.pusar) h.pusar.rotation.z -= dt * 1.4;
        h.silinder.rotation.y += dt * 0.18;
        h.tirai.rotation.y -= dt * 0.3;
        h.silinder.material.opacity = (h.tutup ? 0.6 : 0.95) * (0.88 + 0.06 * Math.sin(m * 9) + 0.04 * Math.sin(m * 31));
        h.atas.position.y = 0.1 + TINGGI_S + 0.08 + Math.sin(m * 1.6) * 0.05;
        if (h.kunci) h.kunci.position.y = 1.45 + Math.sin(m * 2) * 0.06;
        h.tekstur.offset.y = (h.tekstur.offset.y - dt * 0.6) % 1;
        if (h.zarah) {
          const p = h.zarah.geometry.attributes.position, l = h.zarah.userData.laju;
          for (let k = 0; k < l.length; k++) { let y = p.getY(k) + l[k] * dt; if (y > TINGGI_S) y -= TINGGI_S; p.setY(k, y); }
          p.needsUpdate = true;
        }
      }
      if (lencana) lencana.position.y = 3.25 + Math.sin(masa * 2.2) * 0.05;
    },
  };
}
