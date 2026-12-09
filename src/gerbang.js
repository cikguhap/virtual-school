// Gerbang portal hologram, disusun separuh bulatan di utara atrium. Semuanya dijana daripada
// config/rooms.json: bilangan, susunan (kiri ke kanan), warna, jenis dan pilihan T4/T5.
//   sedia-ada  : portal hidup berpusar perlahan
//   terhad     : portal dengan imbasan merah, ikon kunci, "Akses terhad"
//   akan-datang: panel tertutup "Akan datang"
import * as THREE from 'three';
import * as T from './tekstur.js';

export const R_GERBANG = 8.4;
const R_PINTU = R_GERBANG - 1.5;      // titik gesaan "masuk" di hadapan gerbang
const LEBAR = 2.1, TINGGI = 2.85;

const IKON = { pbs: '📊', erph: '📝', disiplin: '🛡️', matematik: '📐', 'masa-nyata': '📡' };

function subtajuk(b) {
  if (b.jenis === 'akan-datang') return 'Akan datang';
  if (b.jenis === 'terhad') return 'Akses terhad';
  if (b.pilihan?.length) return b.pilihan.map((p) => p.nama.replace('Tingkatan ', 'T')).join(' · ');
  return 'Masuk';
}

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const FRAG = `
uniform vec3 uWarna; uniform float uMasa; uniform float uTerhad; varying vec2 vUv;
void main(){
  vec2 p = vUv * 2.0 - 1.0; p.x *= ${(LEBAR / TINGGI).toFixed(3)};
  float r = length(p), a = atan(p.y, p.x);
  float pusar = sin(a * 3.0 + r * 9.0 - uMasa * 1.6) * 0.5 + 0.5;
  float riak = sin(r * 22.0 - uMasa * 3.0) * 0.5 + 0.5;
  vec3 warna = mix(uWarna * 0.35, uWarna * 1.3 + 0.15, pusar * (1.0 - r * 0.5));
  warna += vec3(0.75, 0.95, 1.0) * pow(1.0 - min(r, 1.0), 3.0) * 0.6;
  warna += uWarna * riak * 0.12;
  float tepi = max(abs(vUv.x - 0.5) * 2.0, abs(vUv.y - 0.5) * 2.0);
  float alfa = 0.78 + smoothstep(0.82, 1.0, tepi) * 0.22;
  if (uTerhad > 0.5) {
    float imb = smoothstep(0.05, 0.0, abs(vUv.y - fract(uMasa * 0.3)));
    warna = mix(warna, vec3(0.9, 0.12, 0.15), 0.35) + vec3(1.0, 0.2, 0.2) * imb;
  }
  gl_FragColor = vec4(warna, alfa);
}`;

export function binaGerbang(adegan, bilik, { rendah, kurangGerak, gabung, dari }) {
  const n = bilik.length;
  const julat = THREE.MathUtils.degToRad(Math.min(150, Math.max(0, n - 1) * 34));
  const LOGAM = new THREE.MeshLambertMaterial({ color: '#1e293b' });
  const GELAP = new THREE.MeshLambertMaterial({ color: '#0b1220' });
  const bahanWarna = new Map();
  const asas = (c) => { if (!bahanWarna.has(c)) bahanWarna.set(c, new THREE.MeshBasicMaterial({ color: c })); return bahanWarna.get(c); };
  const led = T.jalurLED(rendah ? 256 : 512);
  led.wrapS = led.wrapT = THREE.RepeatWrapping;
  const seragam = { uMasa: { value: 0 } };
  const halangan = [], pintu = [];
  let lencana = null;

  bilik.forEach((b, i) => {
    const sudut = n > 1 ? -julat / 2 + (i * julat) / (n - 1) : 0;     // dari utara; negatif = kiri
    const g = { x: Math.sin(sudut) * R_GERBANG, z: -Math.cos(sudut) * R_GERBANG, ry: -sudut };
    const tutup = b.jenis === 'akan-datang', terhad = b.jenis === 'terhad';
    const warna = tutup ? '#64748b' : b.warna;
    const W = asas(warna);

    // Rangka gerbang (digabungkan)
    for (const s of [-1, 1]) {
      gabung.tambahDalam(g, new THREE.BoxGeometry(0.34, 3.1, 0.44), LOGAM, s * 1.25, 1.55, 0);
      gabung.tambahDalam(g, new THREE.BoxGeometry(0.06, 2.95, 0.46), W, s * 1.07, 1.5, 0);
      halangan.push({ x: g.x + Math.cos(sudut) * s * 1.25, z: g.z + Math.sin(sudut) * s * 1.25, r: 0.35 });
    }
    gabung.tambahDalam(g, new THREE.BoxGeometry(2.84, 0.4, 0.44), LOGAM, 0, 3.2, 0);
    gabung.tambahDalam(g, new THREE.BoxGeometry(2.2, 0.06, 0.46), W, 0, 2.98, 0);
    gabung.tambahDalam(g, new THREE.BoxGeometry(3.0, 0.12, 1.0), GELAP, 0, 0.06, 0);
    gabung.tambahDalam(g, new THREE.BoxGeometry(3.02, 0.03, 1.02), W, 0, 0.1, 0);
    for (const x of [-0.6, 0, 0.6]) halangan.push({ x: g.x + Math.cos(sudut) * x, z: g.z + Math.sin(sudut) * x, r: 0.45 });

    const induk = new THREE.Group();
    induk.position.set(g.x, 0, g.z); induk.rotation.y = g.ry;
    adegan.add(induk);

    // Permukaan portal
    if (tutup) {
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(LEBAR, TINGGI), new THREE.MeshLambertMaterial({ map: T.panelTutup(rendah ? 512 : 1024) }));
      panel.position.y = 1.5; induk.add(panel);
    } else {
      const bahan = new THREE.ShaderMaterial({
        vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: { uWarna: { value: new THREE.Color(warna) }, uMasa: seragam.uMasa, uTerhad: { value: terhad ? 1 : 0 } },
      });
      const portal = new THREE.Mesh(new THREE.PlaneGeometry(LEBAR, TINGGI), bahan);
      portal.position.y = 1.5; induk.add(portal);
      if (terhad) {
        const k = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), new THREE.MeshBasicMaterial({ map: T.kunci(rendah ? 128 : 256), transparent: true, depthWrite: false }));
        k.position.set(0, 1.55, 0.03); induk.add(k);
      }
    }

    // Papan nama dengan ikon
    const papan = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.675), new THREE.MeshBasicMaterial({
      map: T.papan([b.nama, subtajuk(b)], { warna, ikon: IKON[b.id] || '🚪', saiz: [96, 58], sub: terhad ? '#fca5a5' : '#9fb3c8' }, rendah),
    }));
    papan.position.set(0, 3.78, 0.05); induk.add(papan);
    gabung.tambahDalam(g, new THREE.BoxGeometry(2.8, 0.76, 0.06), LOGAM, 0, 3.78, -0.01);

    // "Anda baru dari sini"
    if (dari && b.id === dari) {
      lencana = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.38), new THREE.MeshBasicMaterial({
        map: T.papan(['Anda baru dari sini'], { h: 200, latar: '#083344', warna: '#22d3ee', saiz: [92] }, rendah), transparent: true,
      }));
      lencana.position.set(0, 4.45, 0.08); induk.add(lencana);
    }

    // Laluan LED dari tengah atrium ke gerbang, dan gelang di titik masuk
    const mula = 3.75, tamat = R_GERBANG - 0.6, panjang = tamat - mula;
    const tekstur = led.clone(); tekstur.repeat.set(1, panjang / 1.2); tekstur.needsUpdate = true;
    const laluan = new THREE.Mesh(new THREE.PlaneGeometry(0.32, panjang), new THREE.MeshBasicMaterial({
      color: warna, map: tekstur, transparent: true, opacity: tutup ? 0.35 : 0.95, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    laluan.rotation.set(-Math.PI / 2, 0, -sudut);
    const tengah = (mula + tamat) / 2;
    laluan.position.set(Math.sin(sudut) * tengah, 0.009, -Math.cos(sudut) * tengah);
    adegan.add(laluan);
    const px = Math.sin(sudut) * R_PINTU, pz = -Math.cos(sudut) * R_PINTU;
    gabung.tambah(new THREE.RingGeometry(0.72, 0.84, 40), W, px, 0.011, pz, 0, -Math.PI / 2);

    pintu.push({ bilik: b, x: px, z: pz, sudut, tekstur: tutup ? null : tekstur });
  });

  // Papan arah di tengah selatan
  const arah = new THREE.Group();
  arah.position.set(-1.9, 0, 4.4); arah.rotation.y = 0.35;
  adegan.add(arah);
  gabung.tambah(new THREE.CylinderGeometry(0.06, 0.06, 2.3, 10), LOGAM, -1.9 - Math.cos(0.35) * 0.95, 1.15, 4.4 + Math.sin(0.35) * 0.95);
  const kiri = bilik.filter((_, i) => pintu[i].x < -0.5).map((b) => b.nama.replace('Bilik ', ''));
  const kanan = bilik.filter((_, i) => pintu[i].x > 0.5).map((b) => b.nama.replace('Bilik ', ''));
  const depan = bilik.filter((_, i) => Math.abs(pintu[i].x) <= 0.5).map((b) => b.nama.replace('Bilik ', ''));
  [[`◀  ${kiri.join(' · ')}`, 2.05], [`▲  ${depan.join(' · ') || 'Meja peta'}`, 1.62], [`${kanan.join(' · ')}  ▶`, 1.19]].forEach(([teks, y]) => {
    if (teks.replace(/[◀▶▲\s·]/g, '') === '') return;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.34), new THREE.MeshBasicMaterial({
      map: T.papan([teks], { h: 200, saiz: [74], latar: '#0f2236' }, rendah), side: THREE.DoubleSide,
    }));
    p.position.set(0, y, 0.04); arah.add(p);
  });
  halangan.push({ x: -1.9 - Math.cos(0.35) * 0.95, z: 4.4 + Math.sin(0.35) * 0.95, r: 0.3 }, { x: -1.9, z: 4.4, r: 0.4 });

  let masa = 0;
  return {
    pintu: pintu.map(({ bilik: b, x, z, sudut }) => ({ bilik: b, x, z, sudut })),
    halangan,
    kemas(dt) {
      if (kurangGerak) return;
      masa += dt;
      seragam.uMasa.value = masa;
      for (const p of pintu) if (p.tekstur) p.tekstur.offset.y = (p.tekstur.offset.y - dt * 0.6) % 1;
      if (lencana) lencana.position.y = 4.45 + Math.sin(masa * 2.2) * 0.06;
    },
  };
}
