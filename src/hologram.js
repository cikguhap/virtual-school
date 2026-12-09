// Kesan avatar lenyap bergaya hologram: berkelip, garis imbasan, hilang dari kaki ke kepala, zarah naik.
import * as THREE from 'three';

// Pencampuran biasa (bukan additive): latar hub cerah, additive menjadi putih.
const SIAN = new THREE.Color('#22d3ee');
const SIAN_CERAH = new THREE.Color('#a5f3fc');

function teksturImbasan() {
  const c = document.createElement('canvas');
  c.width = 4; c.height = 64;
  const g = c.getContext('2d');
  for (let y = 0; y < 64; y++) { g.fillStyle = y % 8 < 3 ? '#ffffff' : '#0e7490'; g.fillRect(0, y, 4, 1); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 6);
  return t;
}

export function buatHologram(adegan, objek, { rendah = false, kurangGerak = false } = {}) {
  const asal = new Map();
  const tambahan = [];

  function pulih() {
    for (const [m, b] of asal) m.material = b;
    asal.clear();
    for (const o of tambahan) { adegan.remove(o); o.geometry?.dispose(); o.material?.dispose(); }
    tambahan.length = 0;
    objek.visible = true;
  }

  function lenyap(tween) {
    pulih();
    const imbasan = teksturImbasan();
    const satah = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);   // simpan y >= paras
    const holo = new THREE.MeshBasicMaterial({
      color: SIAN, map: imbasan, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide, clippingPlanes: [satah],
    });
    objek.traverse((m) => { if (m.isMesh) { asal.set(m, m.material); m.material = holo; } });

    const p = objek.position;
    // Tiang cahaya dan cincin lantai
    const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.6, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: SIAN_CERAH, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    tiang.position.set(p.x, 1.3, p.z);
    const cincin = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.55, 40),
      new THREE.MeshBasicMaterial({ color: SIAN, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
    cincin.rotation.x = -Math.PI / 2; cincin.position.set(p.x, 0.02, p.z);

    // Zarah: muncul pada paras lenyap, naik ke atas
    const n = rendah ? 60 : 160;
    const kedudukan = new Float32Array(n * 3), laju = new Float32Array(n), mulaY = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 0.45;
      kedudukan[i * 3] = p.x + Math.cos(a) * r;
      kedudukan[i * 3 + 2] = p.z + Math.sin(a) * r;
      mulaY[i] = Math.random() * 1.9;
      kedudukan[i * 3 + 1] = -10;
      laju[i] = 0.8 + Math.random() * 1.6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(kedudukan, 3));
    const zarah = new THREE.Points(geo, new THREE.PointsMaterial({ color: SIAN, size: 0.07, transparent: true, opacity: 0.95, depthWrite: false }));
    for (const o of [tiang, cincin, zarah]) { adegan.add(o); tambahan.push(o); }

    const kelip = kurangGerak ? 250 : 650, hilang = kurangGerak ? 500 : 1300;
    return tween(kelip, (t) => {
      holo.opacity = 0.4 + 0.45 * Math.abs(Math.sin(t * 38));
      imbasan.offset.y = -t * 3;
      satah.constant = 0;
      tiang.material.opacity = 0.22 * t;
      cincin.scale.setScalar(1 + t * 0.6);
    }).then(() => tween(hilang, (t) => {
      const paras = t * 2.1;                                // dari kaki hingga atas kepala
      satah.constant = -paras;
      holo.opacity = 0.75 * (1 - t * 0.3);
      imbasan.offset.y = -3 - t * 6;
      tiang.material.opacity = 0.22 * (1 - t);
      cincin.scale.setScalar(1.6 + t * 1.4); cincin.material.opacity = 0.9 * (1 - t);
      for (let i = 0; i < n; i++) {
        const lahir = mulaY[i] / 2.1;                       // zarah lahir apabila paras melepasinya
        kedudukan[i * 3 + 1] = t < lahir ? -10 : mulaY[i] + (t - lahir) * laju[i] * (hilang / 1000);
      }
      geo.attributes.position.needsUpdate = true;
      zarah.material.opacity = 0.95 * (1 - t * 0.7);
    })).then(() => { objek.visible = false; });
  }

  return { lenyap, pulih };
}
