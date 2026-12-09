// Gerbang portal gaya pintu hologram Bilik Disiplin / e-RPH, disusun separuh bulatan di utara lobi.
// Semuanya dijana daripada config/rooms.json: bilangan, susunan (kiri ke kanan), warna, jenis dan pilihan T4/T5.
//   sedia-ada  : dua daun hologram heksagon dengan sapuan cahaya, bingkai LED warna bilik
//   terhad     : seperti di atas, dengan imbasan merah, ikon kunci dan "Akses terhad"
//   akan-datang: pintu gelangsar tertutup "Akan datang"
import * as THREE from 'three';
import * as T from './tekstur.js';
import { std, nyala } from './lobi.js';

export const R_GERBANG = 8.4;
const R_PINTU = R_GERBANG - 1.5;      // titik gesaan "masuk" di hadapan gerbang
const S = 1.25;                       // skala pintu Bilik Disiplin untuk lobi yang lebih tinggi

const IKON = { pbs: '📊', erph: '📝', disiplin: '🛡️', matematik: '📐', 'masa-nyata': '📡' };

function subtajuk(b) {
  if (b.jenis === 'akan-datang') return 'Akan datang';
  if (b.jenis === 'terhad') return 'Akses terhad';
  if (b.pilihan?.length) return b.pilihan.map((p) => p.nama).join(' · ');
  return 'Masuk';
}

export function binaGerbang(adegan, bilik, { rendah, kurangGerak, gabung, dari }) {
  const n = bilik.length;
  const julat = THREE.MathUtils.degToRad(Math.min(150, Math.max(0, n - 1) * 34));
  const LOGAM = std('#1e293b', { metalness: 0.75, roughness: 0.3 });
  const GELAP = std('#0f172a', { metalness: 0.6, roughness: 0.3 });
  const LATAR = new THREE.MeshBasicMaterial({ color: '#0b1220' });
  const SIAN = nyala('#a5f3fc');
  const bahanWarna = new Map();
  const warnaNyala = (c) => { if (!bahanWarna.has(c)) bahanWarna.set(c, nyala(c)); return bahanWarna.get(c); };
  const tSapuan = T.sapuan(), tCahaya = T.cahaya();
  const led = T.jalurLED(rendah ? 256 : 512);
  led.wrapS = led.wrapT = THREE.RepeatWrapping;
  const sapuan = new THREE.MeshBasicMaterial({ map: tSapuan, color: '#a5f3fc', transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  const imbasMerah = new THREE.MeshBasicMaterial({ map: tSapuan, color: '#ff4d5a', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  const daunSemua = [];
  const halangan = [], pintu = [];
  let lencana = null;

  bilik.forEach((b, i) => {
    const sudut = n > 1 ? -julat / 2 + (i * julat) / (n - 1) : 0;     // dari utara; negatif = kiri
    const g = { x: Math.sin(sudut) * R_GERBANG, z: -Math.cos(sudut) * R_GERBANG, ry: -sudut };
    const tutup = b.jenis === 'akan-datang', terhad = b.jenis === 'terhad';
    const warna = tutup ? '#64748b' : b.warna;
    const W = warnaNyala(warna);
    const kotak = (w, h, d, bahan, x, y, z) => gabung.tambahDalam(g, new THREE.BoxGeometry(w * S, h * S, d * S), bahan, x * S, y * S, z * S);

    // Rangka pintu Bilik Disiplin: tiang logam, palang atas, jalur LED warna bilik dan cyan
    kotak(0.14, 2.66, 0.3, LOGAM, -1.05, 1.33, 0); kotak(0.14, 2.66, 0.3, LOGAM, 1.05, 1.33, 0);
    kotak(2.28, 0.16, 0.3, LOGAM, 0, 2.6, 0);
    kotak(0.03, 2.5, 0.02, W, -1.05, 1.25, 0.162); kotak(0.03, 2.5, 0.02, W, 1.05, 1.25, 0.162);
    kotak(0.7, 0.04, 0.02, SIAN, 0, 2.6, 0.162);
    kotak(1.9, 0.04, 0.1, SIAN, 0, 0.04, 0.02); kotak(1.9, 0.04, 0.06, SIAN, 0, 2.46, 0.02);
    for (const s of [-1, 1]) { kotak(0.2, 0.1, 0.36, LOGAM, s * 1.05, 0.05, 0); kotak(0.12, 0.04, 0.04, SIAN, s * 1.05, 0.12, 0.185); }
    kotak(1.96, 2.5, 0.04, GELAP, 0, 1.25, -0.16);                       // dinding belakang daun
    gabung.tambahDalam(g, new THREE.PlaneGeometry(1.9 * S, 2.42 * S), LATAR, 0, 1.22 * S, -0.13 * S);
    // Tapak bercahaya di hadapan pintu
    kotak(2.6, 0.06, 0.9, GELAP, 0, 0.03, 0.45); kotak(2.62, 0.02, 0.04, W, 0, 0.065, 0.9);
    for (const s of [-1, 1]) halangan.push({ x: g.x + Math.cos(sudut) * s * 1.05 * S, z: g.z + Math.sin(sudut) * s * 1.05 * S, r: 0.3 });
    for (const x of [-0.6, 0, 0.6]) halangan.push({ x: g.x + Math.cos(sudut) * x * S - Math.sin(sudut) * 0.05, z: g.z + Math.sin(sudut) * x * S + Math.cos(sudut) * 0.05, r: 0.42 });

    const induk = new THREE.Group();
    induk.position.set(g.x, 0, g.z); induk.rotation.y = g.ry; induk.scale.setScalar(S);
    adegan.add(induk);

    if (tutup) {
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.42), new THREE.MeshStandardMaterial({ map: T.panelTutup(rendah ? 512 : 1024), roughness: 0.6, metalness: 0.2 }));
      panel.position.set(0, 1.22, 0.02); induk.add(panel);
    } else {
      // Dua daun hologram (cermin) + sapuan cahaya, seperti pintu Bilik Disiplin
      const daun = new THREE.MeshBasicMaterial({ map: T.holoPintu(warna, rendah), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
      for (const s of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.4), daun);
        p.position.set(s * 0.45, 1.2, 0.02); p.scale.x = s; p.renderOrder = 2; induk.add(p);
        const q = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.4), terhad ? imbasMerah : sapuan);
        q.position.set(s * 0.45, 1.2, 0.026); q.renderOrder = 3; induk.add(q);
        daunSemua.push(p);
      }
      if (terhad) {
        const k = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshBasicMaterial({ map: T.kunci(rendah ? 128 : 256), transparent: true, depthWrite: false, toneMapped: false }));
        k.position.set(0, 1.3, 0.04); k.renderOrder = 4; induk.add(k);
      }
    }

    // Papan nama pintu (gaya Bilik Disiplin) dengan cahaya lembut di belakangnya
    const tPapan = T.papan([b.nama.toUpperCase(), subtajuk(b)], { w: 1024, h: 300, latar: '#0b1220', bingkai: warna, jalur: warna, ikon: IKON[b.id] || '🚪', saiz: [112, 64], sub: terhad ? '#fca5a5' : '#cbd5e1' }, rendah);
    const papan = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.56), new THREE.MeshStandardMaterial({ map: tPapan, emissive: '#ffffff', emissiveMap: tPapan, emissiveIntensity: 0.6, roughness: 0.6 }));
    papan.position.set(0, 2.97, 0.05); induk.add(papan);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.1), new THREE.MeshBasicMaterial({ map: tCahaya, color: warna, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    halo.position.set(0, 2.97, -0.02); induk.add(halo);
    kotak(1.98, 0.64, 0.04, LOGAM, 0, 2.97, 0.02);

    // "Anda baru dari sini"
    if (dari && b.id === dari) {
      lencana = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.34), new THREE.MeshBasicMaterial({
        map: T.papan(['Anda baru dari sini'], { w: 1024, h: 230, latar: '#083344', bingkai: '#22d3ee', saiz: [96] }, rendah), transparent: true, toneMapped: false,
      }));
      lencana.position.set(0, 2.15, 0.5); lencana.renderOrder = 5; induk.add(lencana);
    }

    // Laluan LED dari tepi permaidani ke gerbang, dan gelang di titik masuk
    const mula = 4.9, tamat = R_GERBANG - 0.9, panjang = tamat - mula;
    const tekstur = led.clone(); tekstur.repeat.set(1, panjang / 1.2); tekstur.needsUpdate = true;
    const laluan = new THREE.Mesh(new THREE.PlaneGeometry(0.22, panjang), new THREE.MeshBasicMaterial({
      color: warna, map: tekstur, transparent: true, opacity: tutup ? 0.4 : 0.9, depthWrite: false, toneMapped: false,
    }));
    laluan.rotation.set(-Math.PI / 2, 0, -sudut);
    const tengah = (mula + tamat) / 2;
    laluan.position.set(Math.sin(sudut) * tengah, 0.009, -Math.cos(sudut) * tengah);
    adegan.add(laluan);
    const px = Math.sin(sudut) * R_PINTU, pz = -Math.cos(sudut) * R_PINTU;
    gabung.tambah(new THREE.RingGeometry(0.72, 0.8, 40), W, px, 0.011, pz, 0, -Math.PI / 2);

    pintu.push({ bilik: b, x: px, z: pz, sudut, tekstur: tutup ? null : tekstur });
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
    pintu: pintu.map(({ bilik: b, x, z, sudut }) => ({ bilik: b, x, z, sudut })),
    halangan,
    kemas(dt) {
      if (kurangGerak) return;
      masa += dt;
      tSapuan.offset.y = (tSapuan.offset.y + dt * 0.35) % 1;
      const kelip = 0.8 + 0.06 * Math.sin(masa * 11) + 0.04 * Math.sin(masa * 37);
      for (const d of daunSemua) d.material.opacity = 0.85 * kelip;
      for (const p of pintu) if (p.tekstur) p.tekstur.offset.y = (p.tekstur.offset.y - dt * 0.6) % 1;
      if (lencana) lencana.position.y = 2.15 + Math.sin(masa * 2.2) * 0.05;
    },
  };
}
