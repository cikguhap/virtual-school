// Disalin daripada Bilik PBS (portal-pbs-smkb2, src/watak.js, v0.9.10). Jangan ubah di sini tanpa menyelaraskan sumber PBS.
import * as THREE from 'three';

const FONT = '"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0, ...o });

export const KULIT = ['#f0c8a4', '#d29a72', '#a06a48'];
export const BAJU = ['#2f5f9e', '#1f7a5a', '#8e3b6e', '#b5562a', '#4b4f63'];
export const GAYA_RAMBUT_L = ['Pendek', 'Belah tepi', 'Berpacak', 'Kerinting', 'Bertopi'];
/* 10 aksi lucu untuk "Tarian random" */
export const LUCU = { l_ayam: 'Tarian Ayam', l_robot: 'Tarian Robot', l_heli: 'Kipas Helikopter', l_bintang: 'Lompat Bintang', l_goyang: 'Goyang Pinggul', l_floss: 'Tarian Floss', l_dab: 'Gaya Dab', l_tepuk: 'Tepuk Atas Kepala', l_angguk: 'Angguk Rock', l_larian: 'Lari Setempat' };
export const GAYA_RAMBUT_P = ['Panjang lurus', 'Pendek', 'Ekor kuda', 'Sanggul', 'Tocang dua'];
export const GAYA_TUDUNG = ['Bawal', 'Labuh', 'Sarung', 'Shawl', 'Turban'];
export const USIA = { tadika: 'Tadika', rendah: 'Sekolah rendah', menengah: 'Sekolah menengah', dewasa: 'Dewasa', tua: 'Warga emas' };
const SKALA = { tadika: [0.56, 1.36], rendah: [0.72, 1.2], menengah: [0.9, 1.06], dewasa: [1, 1], tua: [0.96, 1] };
/* gaya dikodkan sebagai rentetan pendek untuk rangkaian: "r2.dewasa" / "t1.tua" */
export function kodGaya(o) { return (o.gaya === 'tudung' ? 't' : 'r') + (o.fesyen | 0) + '.' + (SKALA[o.usia] ? o.usia : 'dewasa'); }
export function nyahkodGaya(k) {
  const m = /^([rt])([0-4])\.(tadika|rendah|menengah|dewasa|tua)$/.exec(String(k || ''));
  if (!m) return { gaya: k === 'tudung' ? 'tudung' : 'rambut', fesyen: 0, usia: 'dewasa' };
  return { gaya: m[1] === 't' ? 'tudung' : 'rambut', fesyen: +m[2], usia: m[3] };
}

function labelTex(baris1, baris2, warna) {
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  c.width = 512; c.height = baris2 ? 150 : 100;
  g.font = `700 52px ${FONT}`;
  const w1 = g.measureText(baris1).width;
  g.font = `500 30px ${FONT}`;
  const w2 = baris2 ? g.measureText(baris2).width : 0;
  const w = Math.min(500, Math.max(w1, w2) + 56);
  const x = (512 - w) / 2;
  g.fillStyle = 'rgba(12,20,36,.82)';
  const r = 28, h = c.height - 8;
  g.beginPath(); g.moveTo(x + r, 4); g.arcTo(x + w, 4, x + w, 4 + h, r); g.arcTo(x + w, 4 + h, x, 4 + h, r); g.arcTo(x, 4 + h, x, 4, r); g.arcTo(x, 4, x + w, 4, r); g.fill();
  if (warna) { g.fillStyle = warna; g.fillRect(x + 22, 18, 8, h - 28); }
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `700 52px ${FONT}`; g.fillText(baris1, 256, baris2 ? 50 : 52);
  if (baris2) { g.font = `500 30px ${FONT}`; g.fillStyle = '#e0b252'; g.fillText(baris2, 256, 110); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return { t, aspek: c.width / c.height };
}

function gelembungTex(teks) {
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  c.width = 560;
  g.font = `600 34px ${FONT}`;
  const kata = String(teks).split(/\s+/); const baris = []; let cur = '';
  for (const k of kata) { const t = cur ? cur + ' ' + k : k; if (g.measureText(t).width > 470 && cur) { baris.push(cur); cur = k; } else cur = t; }
  if (cur) baris.push(cur);
  if (baris.length > 3) { baris.length = 3; baris[2] = baris[2].slice(0, 28) + '…'; }
  const lebar = Math.min(540, Math.max(...baris.map((b) => g.measureText(b).width)) + 56);
  c.height = baris.length * 44 + 60;
  g.font = `600 34px ${FONT}`;
  const x = (560 - lebar) / 2, h = c.height - 26, r = 24;
  g.fillStyle = '#ffffff'; g.strokeStyle = 'rgba(15,23,42,.25)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(x + r, 2); g.arcTo(x + lebar, 2, x + lebar, 2 + h, r); g.arcTo(x + lebar, 2 + h, x, 2 + h, r);
  g.lineTo(290, 2 + h); g.lineTo(280, c.height - 2); g.lineTo(266, 2 + h);
  g.arcTo(x, 2 + h, x, 2, r); g.arcTo(x, 2, x + lebar, 2, r); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#111827'; g.textAlign = 'center'; g.textBaseline = 'middle';
  baris.forEach((b, i) => g.fillText(b, 280, 32 + i * 44));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return { t, aspek: c.width / c.height, tinggi: c.height };
}

export function buatLabel(baris1, baris2, warna) {
  const { t, aspek } = labelTex(baris1, baris2, warna);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  const h = baris2 ? 0.3 : 0.2;
  s.scale.set(h * aspek, h, 1);
  s.renderOrder = 10;
  return s;
}

/* o: { jantina:'L'|'P', gaya:'rambut'|'tudung', fesyen:0-4, usia, spek, badan:'tegap', baju, kulit, nama, label2, warnaLabel } */
function binaRambut(kep, rambut, P, f, kulit) {
  const tambah = (m, x, y, z) => { m.position.set(x, y, z); kep.add(m); return m; };
  const topi = (phi) => { const m = new THREE.Mesh(new THREE.SphereGeometry(P ? 0.142 : 0.138, 28, 16, 0, Math.PI * 2, 0, Math.PI * phi), rambut); m.scale.set(1, 1.06, 1.03); return tambah(m, 0, 0.008, -0.004); };
  const belakang = () => tambah(new THREE.Mesh(new THREE.SphereGeometry(0.137, 24, 14, Math.PI, Math.PI, Math.PI * 0.4, Math.PI * 0.28), rambut), 0, 0, 0);
  if (!P) {
    if (f === 4) { // bertopi (topi besbol)
      topi(0.47); belakang();
      const tm = M('#1d4ed8', { roughness: 0.7 });
      const mahkota = new THREE.Mesh(new THREE.SphereGeometry(0.145, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), tm); mahkota.scale.set(1, 0.92, 1.04); tambah(mahkota, 0, 0.03, -0.005);
      const muncung = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 24, 1, false, -Math.PI / 2, Math.PI), tm); muncung.scale.set(1, 1, 1.15); muncung.rotation.x = 0.12; tambah(muncung, 0, 0.045, 0.1);
      tambah(new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), tm), 0, 0.165, 0);
      const logo = new THREE.Mesh(new THREE.CircleGeometry(0.028, 16), M('#facc15')); tambah(logo, 0, 0.1, 0.138).rotation.x = -0.45;
      return;
    }
    if (f === 2) { // berpacak
      topi(0.46); belakang();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2, r = i === 0 ? 0 : 0.06;
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.085, 6), rambut);
        c.position.set(Math.cos(a) * r, 0.15, Math.sin(a) * r - 0.01); c.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); kep.add(c);
      }
      return;
    }
    if (f === 3) { // kerinting
      topi(0.44); belakang();
      for (let i = 0; i < 26; i++) {
        const th = 0.15 + (i % 3) * 0.32, ph = (i / 26) * Math.PI * 2 * 3;
        if (Math.sin(ph) > 0.55 && th > 0.6) continue;
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), rambut);
        b.position.set(Math.cos(ph) * Math.sin(th) * 0.135, Math.cos(th) * 0.14 + 0.02, Math.sin(ph) * Math.sin(th) * 0.135 - 0.01); kep.add(b);
      }
      return;
    }
    topi(0.47); belakang();
    if (f === 1) { // belah tepi: jambul menyerong
      const j = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.15, 4, 8), rambut);
      j.rotation.z = Math.PI / 2 - 0.35; j.scale.set(1, 1, 0.55); tambah(j, 0.025, 0.1, 0.095);
      const g = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.02, 0.09), M('#3a2a20')); g.rotation.x = -0.6; tambah(g, -0.05, 0.135, 0.05);
    }
    return;
  }
  // perempuan
  if (f === 1) { // pendek (bob) paras dagu
    topi(0.52);
    const gap = 1.7;
    const bob = new THREE.Mesh(new THREE.SphereGeometry(0.152, 30, 16, Math.PI / 2 + gap / 2, Math.PI * 2 - gap, Math.PI * 0.3, Math.PI * 0.42), M(rambut.color, { side: THREE.DoubleSide, roughness: 0.6 }));
    kep.add(bob);
    const j = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.17, 4, 8), rambut); j.rotation.z = Math.PI / 2 + 0.2; j.scale.set(1, 1, 0.5); tambah(j, -0.015, 0.095, 0.1);
    return;
  }
  topi(0.52); belakang();
  if (f === 0) { // panjang lurus
    const panjang = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.26, 6, 14), rambut); panjang.scale.set(1.18, 1, 0.55); tambah(panjang, 0, -0.16, -0.065);
    for (const s of [-1, 1]) tambah(new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.18, 4, 8), rambut), 0.118 * s, -0.08, 0.02);
  } else if (f === 2) { // ekor kuda
    const ekor = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.24, 4, 10), rambut); ekor.rotation.x = 0.35; tambah(ekor, 0, -0.04, -0.17);
    tambah(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.01, 6, 12), M('#e11d48')), 0, 0.08, -0.14).rotation.x = Math.PI / 2 + 0.35;
  } else if (f === 3) { // sanggul
    tambah(new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 12), rambut), 0, 0.09, -0.135);
  } else { // tocang dua
    for (const s of [-1, 1]) {
      const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.2, 4, 8), rambut); t.rotation.z = s * 0.25; tambah(t, 0.14 * s, -0.1, -0.04);
      tambah(new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), M('#f59e0b')), 0.125 * s, 0.0, -0.04);
    }
  }
}

function binaRobot(badan, kep, logam, gelap) {
  const cahaya = (c, k = 1.6) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.3 });
  const kotakKep = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.24, 2, 2, 2), logam); kep.add(kotakKep);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.09, 0.02), M('#0f172a', { roughness: 0.15, metalness: 0.5 })); visor.position.set(0, 0.02, 0.122); kep.add(visor);
  for (const s of [-1, 1]) {
    const mata = new THREE.Mesh(new THREE.CircleGeometry(0.022, 16), cahaya('#22d3ee')); mata.position.set(0.052 * s, 0.02, 0.133); kep.add(mata);
    const telinga = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 18), gelap); telinga.rotation.z = Math.PI / 2; telinga.position.set(0.14 * s, 0, 0); kep.add(telinga);
    const lampu = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.034, 12), cahaya('#60a5fa', 1)); lampu.rotation.z = Math.PI / 2; lampu.position.set(0.142 * s, 0, 0); kep.add(lampu);
  }
  const mulut = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.012, 0.01), cahaya('#22d3ee', 1.2)); mulut.position.set(0, -0.07, 0.122); kep.add(mulut);
  const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 8), gelap); tiang.position.y = 0.18; kep.add(tiang);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 10), cahaya('#f43f5e', 1.4)); bola.position.y = 0.25; kep.add(bola);
  // panel dada bercahaya
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.02), gelap); panel.position.set(0, 1.25, 0.13); badan.add(panel);
  const teras = new THREE.Mesh(new THREE.CircleGeometry(0.035, 20), cahaya('#22d3ee')); teras.position.set(0, 1.25, 0.141); badan.add(teras);
  for (const s of [-1, 1]) { const led = new THREE.Mesh(new THREE.CircleGeometry(0.01, 10), cahaya(s < 0 ? '#4ade80' : '#facc15', 1.2)); led.position.set(0.055 * s, 1.21, 0.141); badan.add(led); }
}

function binaTudung(kep, bajuC, f) {
  const tc = bajuC.clone().offsetHSL(0, -0.1, 0.22);
  const tm = M(tc, { side: THREE.DoubleSide, roughness: 0.9 });
  const tambah = (m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); kep.add(m); return m; };
  const gap = 1.55;
  if (f === 4) { // turban: tutup kepala, simpul di depan, leher terbuka
    const atas = new THREE.Mesh(new THREE.SphereGeometry(0.158, 30, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), tm); atas.scale.set(1, 1.12, 1.05); tambah(atas, 0, 0.005, -0.005);
    const simpul = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.022, 8, 16), tm); simpul.rotation.x = -0.3; tambah(simpul, 0, 0.14, 0.09);
    tambah(new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), tm), 0, 0.06, -0.14);
    return;
  }
  tambah(new THREE.Mesh(new THREE.SphereGeometry(0.148, 30, 18, 0, Math.PI * 2, 0, Math.PI * 0.43), tm));
  tambah(new THREE.Mesh(new THREE.SphereGeometry(0.15, 30, 18, Math.PI / 2 + gap / 2, Math.PI * 2 - gap, Math.PI * 0.3, Math.PI * 0.62), tm));
  tambah(new THREE.Mesh(new THREE.SphereGeometry(0.15, 30, 18, Math.PI / 2 - gap / 2 - 0.05, gap + 0.1, Math.PI * 0.8, Math.PI * 0.2), tm));
  const ukur = { 0: [0.36, 0.255], 1: [0.62, 0.31], 2: [0.22, 0.2], 3: [0.3, 0.24] }[f] || [0.36, 0.255];
  const labuh = new THREE.Mesh(new THREE.CylinderGeometry(0.135, ukur[1], ukur[0], 28, 1, true), tm); labuh.scale.z = 0.85; tambah(labuh, 0, -0.09 - ukur[0] / 2, 0.005);
  if (f === 1) { const tepi = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.012, 6, 32), M(tc.clone().offsetHSL(0, 0, -0.12))); tepi.rotation.x = Math.PI / 2; tepi.scale.y = 0.85; tambah(tepi, 0, -0.71, 0.005); }
  if (f === 2) { const awning = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.012, 0.05), tm); awning.rotation.x = 0.25; tambah(awning, 0, 0.115, 0.13); }
  if (f === 3) { // shawl: lilitan lembut di leher + lipatan kain di bahu kanan
    const lilit = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.045, 10, 28), tm); lilit.rotation.x = Math.PI / 2 + 0.12; lilit.scale.set(1, 0.85, 1); tambah(lilit, 0, -0.21, 0.01);
    const lipat = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), tm); lipat.scale.set(0.75, 1.35, 0.35); lipat.rotation.set(Math.PI, 0, -0.25); tambah(lipat, 0.12, -0.27, 0.1);
  }
}

export function buatWatak(o) {
  const g = new THREE.Group();
  const badan = new THREE.Group();
  g.add(badan);
  const bayang = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.28, depthWrite: false }));
  bayang.rotation.x = -Math.PI / 2; bayang.position.y = 0.012; g.add(bayang);
  let label = null, labelNampak = true, labelSig = '', gelembung = null;
  const st = { kaki: [], lutut: [], tangan: [], kepala: null, pinggul: null, kain: null, fasa: 0, lambai: 0, gelembungT: 0, aksi: 'biasa', aksiT: 0, lompat: 0, s: 1, tua: false, zzz: 0 };
  function pasangLabel(nama, l2, warna) {
    const sig = nama + '|' + (l2 || '') + '|' + (warna || '');
    if (label && sig === labelSig) return;
    labelSig = sig;
    if (label) { g.remove(label); label.material.map.dispose(); label.material.dispose(); }
    label = buatLabel(nama, l2, warna);
    label.position.y = (l2 ? 2.12 : 2.02) - (1 - st.s) * 1.75; label.visible = labelNampak;
    g.add(label);
  }

  function kosongkan() {
    while (badan.children.length) {
      const c = badan.children.pop();
      c.traverse((m) => { if (m.geometry) m.geometry.dispose(); });
    }
    st.kaki = []; st.tangan = []; st.lutut = []; st.siku = [];
  }

  function binaTerapung() {
    st.terapung = true; st.s = 1; st.tua = false;
    const cahaya = (c, k = 1.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.3 });
    const biru = M('#1d4ed8', { metalness: 0.55, roughness: 0.3 });
    const biruGelap = M('#1e3a8a', { metalness: 0.6, roughness: 0.35 });
    const emas = M('#e0b252', { metalness: 0.8, roughness: 0.25, emissive: '#7a5a14', emissiveIntensity: 0.35 });
    const teras = new THREE.Group(); teras.position.y = 1.3; badan.add(teras); st.teras = teras;
    const bola = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 24), biru); teras.add(bola);
    const bawah = new THREE.Mesh(new THREE.SphereGeometry(0.305, 32, 12, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), biruGelap); teras.add(bawah);
    const jalur = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.012, 8, 40), emas); jalur.rotation.x = Math.PI / 2; jalur.position.y = 0.02; teras.add(jalur);
    // "kepala" = muka hadapan dengan satu lensa (berpusing ke arah guru)
    const muka = new THREE.Group(); teras.add(muka); st.kepala = muka;
    const bingkai = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 10, 28), emas); bingkai.position.set(0, 0.04, 0.29); muka.add(bingkai);
    const lensa = new THREE.Mesh(new THREE.CircleGeometry(0.08, 28), cahaya('#f59e0b', 1.3)); lensa.position.set(0, 0.04, 0.296); muka.add(lensa);
    const anak = new THREE.Mesh(new THREE.CircleGeometry(0.032, 20), M('#1c1917', { roughness: 0.2 })); anak.position.set(0, 0.04, 0.298); muka.add(anak); st.anak = anak;
    const kilau = new THREE.Mesh(new THREE.CircleGeometry(0.012, 12), cahaya('#ffffff', 2)); kilau.position.set(0.022, 0.065, 0.299); muka.add(kilau);
    for (const s of [-1, 1]) {
      const pod = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), biruGelap); pod.scale.set(0.7, 1, 1); pod.position.set(0.3 * s, 0.02, 0); teras.add(pod);
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), cahaya('#22d3ee', 1.6)); led.position.set(0.335 * s, 0.02, 0.02); teras.add(led);
    }
    const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.1, 8), emas); tiang.position.y = 0.34; teras.add(tiang);
    const hujung = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), cahaya('#22d3ee', 1.8)); hujung.position.y = 0.4; teras.add(hujung);
    // cincin orbit keemasan yang berputar
    const orbit = new THREE.Group(); orbit.rotation.set(0.35, 0, 0.2); teras.add(orbit); st.orbit = orbit;
    const cincin = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.018, 8, 64), emas); cincin.rotation.x = Math.PI / 2; orbit.add(cincin);
    for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), cahaya('#fde68a', 1.2)); const a = (i / 3) * Math.PI * 2; m.position.set(Math.cos(a) * 0.46, 0, Math.sin(a) * 0.46); orbit.add(m); }
    // pancaran cahaya lembut ke lantai (menunjukkan ia terapung)
    const pancar = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.9, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#67e8f9', transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide }));
    pancar.position.y = -0.62; teras.add(pancar); st.pancar = pancar;
    // lampu disko (keluar apabila e-HAP menonton tarian)
    const disko = new THREE.Group(); disko.visible = false; teras.add(disko); st.disko = disko; st.sinar = [];
    for (let i = 0; i < 8; i++) {
      const sinar = new THREE.Mesh(new THREE.ConeGeometry(0.22, 2.6, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
      sinar.geometry.translate(0, -1.3, 0);
      const pemegang = new THREE.Group(); pemegang.rotation.y = (i / 8) * Math.PI * 2; disko.add(pemegang);
      sinar.rotation.x = Math.PI / 2 + 0.55 + (i % 2) * 0.35; pemegang.add(sinar); st.sinar.push(sinar);
    }
    const bolaDisko = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 1), new THREE.MeshStandardMaterial({ color: '#e5e7eb', metalness: 1, roughness: 0.15, flatShading: true, emissive: '#ffffff', emissiveIntensity: 0.25 }));
    bolaDisko.position.y = 0.52; disko.add(bolaDisko); st.bolaDisko = bolaDisko;
    const cahayaDisko = new THREE.PointLight('#ff00ff', 0, 7, 1.6); cahayaDisko.position.y = 0.3; teras.add(cahayaDisko); st.cahayaDisko = cahayaDisko;
    st.pinggul = new THREE.Group(); badan.add(st.pinggul); st.kain = null;
    labelSig = '';
  }

  function bina(o) {
    kosongkan();
    const P = o.jantina === 'P';
    if (o.terapung) { binaTerapung(); pasangLabel(o.nama || 'Cikgu', o.label2, o.warnaLabel); return; }
    const robot = !!o.robot;
    const kulit = robot ? M('#cbd5e1', { metalness: 0.75, roughness: 0.28 }) : M(o.kulit);
    const bajuC = new THREE.Color(o.baju);
    const baju = robot ? M(bajuC, { metalness: 0.6, roughness: 0.35 }) : M(bajuC);
    const gelap = robot ? M('#475569', { metalness: 0.7, roughness: 0.3 }) : M('#262a35');
    const kasut = M('#18181b', { roughness: 0.4 });
    const usia = SKALA[o.usia] ? o.usia : 'dewasa';
    const [sk, skKep] = SKALA[usia];
    st.s = sk; st.tua = usia === 'tua';
    badan.scale.setScalar(sk); bayang.scale.setScalar(sk);
    const rambut = M(st.tua ? '#b8bcc4' : '#1c1512', { roughness: 0.6 });
    const tegap = o.badan === 'tegap'; st.tegap = tegap;
    if (tegap) badan.scale.set(sk * 1.12, sk * 1.05, sk * 1.12);
    const fesyen = Math.max(0, Math.min(4, o.fesyen | 0));

    // kaki: paha + lutut + betis (supaya boleh duduk)
    for (const s of [-1, 1]) {
      const piv = new THREE.Group(); piv.position.set((o.badan === 'tegap' ? 0.115 : 0.1) * s, 0.86, 0); badan.add(piv);
      const paha = new THREE.Mesh(new THREE.CapsuleGeometry(tegap ? 0.092 : 0.082, 0.26, 4, 12), P ? baju : gelap); paha.position.y = -0.2; piv.add(paha);
      const lutut = new THREE.Group(); lutut.position.y = -0.41; piv.add(lutut);
      const betis = new THREE.Mesh(new THREE.CapsuleGeometry(0.074, 0.27, 4, 12), P ? baju : gelap); betis.position.y = -0.19; lutut.add(betis);
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.2), kasut); sh.position.set(0, -0.39, 0.03); lutut.add(sh);
      st.kaki.push(piv); st.lutut.push(lutut);
    }
    st.pinggul = new THREE.Group(); st.pinggul.position.y = 0.88; badan.add(st.pinggul);
    if (P) {
      const kain = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.28, 0.76, 28, 1, true), M(bajuC.clone().offsetHSL(0, 0, -0.06), { side: THREE.DoubleSide }));
      kain.geometry.translate(0, -0.38, 0); st.pinggul.add(kain); st.kain = kain;
    } else {
      st.kain = null;
      // seluar sedikit lebih besar daripada baju (baju dimasukkan ke dalam seluar) supaya permukaan tidak bertindih
      const sx = tegap ? 1.3 : 1, sz = tegap ? 1.1 : 1;
      const pel = new THREE.Mesh(new THREE.CylinderGeometry(0.218, 0.2, 0.27, 24), gelap); pel.scale.set(sx, 1, 0.86 * sz); pel.position.y = 0.045; st.pinggul.add(pel);
      // tali pinggang + kepala tali pinggang
      const tali = new THREE.Mesh(new THREE.CylinderGeometry(0.226, 0.224, 0.06, 28), M('#3b2416', { roughness: 0.45 })); tali.scale.set(sx, 1, 0.87 * sz); tali.position.y = 0.155; st.pinggul.add(tali);
      const kepala = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.05, 0.016), M('#d4a72c', { metalness: 0.8, roughness: 0.25 })); kepala.position.set(0, 0.155, 0.199 * sz); st.pinggul.add(kepala);
      const lubang = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.024, 0.004), M('#3b2416')); lubang.position.set(0, 0.155, 0.208 * sz); st.pinggul.add(lubang);
    }
    // badan
    // gaya badan tegap ringkas (seperti Bilik e-RPH): silinder lebar dengan bahu bulat
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, P ? 0.48 : 0.4, 8, 20), baju);
    torso.scale.set(tegap ? 1.25 : 1, 1, tegap ? 0.9 : 0.82); torso.position.y = P ? 1.1 : 1.15; badan.add(torso);
    if (tegap) { // bahu lebar dan dada bidang
      const bahu = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.42, 6, 14), baju); bahu.rotation.z = Math.PI / 2; bahu.scale.set(1, 1, 0.8); bahu.position.y = 1.36; badan.add(bahu);
    }
    // tangan: lengan baju + lengan bawah (lelaki berlengan pendek)
    for (const s of [-1, 1]) {
      const piv = new THREE.Group(); piv.position.set((tegap ? 0.33 : 0.285) * s, 1.36, 0); badan.add(piv); st.bahu = tegap ? 0.33 : 0.285;
      const r = tegap ? 0.078 : 0.066;
      // lengan atas (sentiasa berwarna baju) + sendi siku + lengan bawah + tangan
      const atas = new THREE.Mesh(new THREE.CapsuleGeometry(r, 0.2, 4, 12), baju); atas.position.y = -0.13; piv.add(atas);
      const siku = new THREE.Group(); siku.position.y = -0.27; piv.add(siku);
      const sendi = new THREE.Mesh(new THREE.SphereGeometry(r * 0.92, 12, 10), P || robot ? baju : kulit); siku.add(sendi);
      const bawah = new THREE.Mesh(new THREE.CapsuleGeometry(r * (P || robot ? 0.9 : 0.78), 0.18, 4, 12), P || robot ? baju : kulit); bawah.position.y = -0.12; siku.add(bawah);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 10), kulit); hand.position.y = -0.27; siku.add(hand);
      st.siku.push(siku);
      piv.rotation.z = s * 0.07;
      st.tangan.push(piv);
    }
    // leher & kepala
    const leher = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.1, 12), kulit); leher.position.y = 1.5; badan.add(leher);
    const kepS = skKep * 1.12; // kepala lebih besar, gaya comel
    const kep = new THREE.Group(); kep.position.y = 1.67 + (kepS - 1) * 0.11; kep.scale.setScalar(kepS); badan.add(kep); st.kepala = kep;
    if (robot) binaRobot(badan, kep, kulit, gelap);
    else {
      const muka = new THREE.Mesh(new THREE.SphereGeometry(0.13, 28, 20), kulit); muka.scale.set(0.94, 1.06, 1); kep.add(muka);
      const hitam = M('#17130f', { roughness: 0.3 });
      for (const s of [-1, 1]) {
        const mata = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), hitam); mata.position.set(0.045 * s, 0.012, 0.117); kep.add(mata);
        const kening = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.008, 0.01), hitam); kening.position.set(0.046 * s, 0.05, 0.119); kening.rotation.z = -s * 0.12; kep.add(kening);
      }
      const hidung = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), kulit); hidung.position.set(0, -0.012, 0.129); kep.add(hidung);
      const mulut = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.006, 6, 14, Math.PI), M('#7a2e2e')); mulut.rotation.z = Math.PI; mulut.position.set(0, -0.045, 0.118); kep.add(mulut);

      if (P && o.gaya === 'tudung') binaTudung(kep, bajuC, fesyen);
      else binaRambut(kep, rambut, P, fesyen, kulit);
      if (o.spek) {
        const bingkai = M('#111827', { roughness: 0.35, metalness: 0.3 });
        for (const s of [-1, 1]) {
          const c = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 6, 18), bingkai); c.position.set(0.046 * s, 0.012, 0.128); kep.add(c);
          const k = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.004, 0.1), bingkai); k.position.set(0.12 * s, 0.018, 0.075); kep.add(k);
        }
        const jambatan = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.005, 0.005), bingkai); jambatan.position.set(0, 0.018, 0.13); kep.add(jambatan);
      }
    }
    labelSig = '';
    pasangLabel(o.nama || 'Cikgu', o.label2, o.warnaLabel);
  }
  bina(o);

  const api = {
    g,
    set: bina,
    get kepala() { return st.kepala; },
    tunjukLabel(b) { labelNampak = b; if (label) label.visible = b; },
    setLabel: pasangLabel,
    get fasa() { return st.fasa; },
    cakap(teks, saat = 5) {
      if (gelembung) { g.remove(gelembung); gelembung.material.map.dispose(); gelembung.material.dispose(); }
      const { t, aspek, tinggi } = gelembungTex(teks);
      gelembung = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
      const h = tinggi / 300; gelembung.scale.set(h * aspek, h, 1); gelembung.renderOrder = 11;
      gelembung.position.y = 2.25 - (1 - st.s) * 1.75 + h / 2 - (st.aksi === 'tidur' ? 1.2 : 0); g.add(gelembung); st.gelembungT = saat;
    },
    anim(dt, laju, t) {
      const a = 1 - Math.exp(-dt * 16);
      const L = (o, k, v) => { o[k] += (v - o[k]) * a; };
      const A = st.aksi; st.aksiT += dt; const T = st.aksiT;
      if (st.terapung) {
        const gembira = A === 'tepuk' || A !== 'biasa';
        const apung = Math.sin(t * 2.2) * 0.06 + (gembira ? Math.abs(Math.sin(T * 7)) * 0.12 : 0);
        st.teras.position.y = 1.3 + apung;
        st.orbit.rotation.y += dt * (gembira ? 7 : 1.4);
        L(badan.rotation, 'x', Math.min(0.25, laju * 0.12));
        L(badan.rotation, 'z', gembira ? Math.sin(T * 7) * 0.15 : 0);
        st.pancar.material.opacity = 0.1 + Math.sin(t * 3) * 0.03;
        bayang.scale.setScalar(0.85 - apung * 0.8);
        const kelip = (t % 4) < 0.12; st.anak.scale.setScalar(kelip ? 0.2 : 1);
        // mod disko: sinar pelbagai warna berputar + lampu bertukar warna
        st.disko.visible = gembira;
        if (gembira) {
          st.disko.rotation.y += dt * 2.2; st.bolaDisko.rotation.y -= dt * 4;
          st.sinar.forEach((m, i) => m.material.color.setHSL((T * 0.35 + i / 8) % 1, 1, 0.55));
          st.cahayaDisko.color.setHSL((T * 0.5) % 1, 1, 0.55);
          st.cahayaDisko.intensity = 2.2 + Math.sin(T * 10) * 0.6;
        } else st.cahayaDisko.intensity = 0;
        if (gelembung) { st.gelembungT -= dt; gelembung.material.opacity = Math.min(1, st.gelembungT / 0.5); if (st.gelembungT <= 0) { g.remove(gelembung); gelembung.material.map.dispose(); gelembung.material.dispose(); gelembung = null; } }
        return;
      }
      const [kK, kN] = st.kaki, [lK, lN] = st.lutut, [tK, tN] = st.tangan, kep = st.kepala, pg = st.pinggul;
      // nilai sasaran asas (berdiri)
      let by = Math.sin(t * 2) * 0.004, brx = 0, bry = 0, brz = 0;
      const kaki = [{ x: 0, y: 0, z: 0, l: 0 }, { x: 0, y: 0, z: 0, l: 0 }];
      const tgn = [{ x: 0, z: -0.07, s: -0.12 }, { x: 0, z: 0.07, s: -0.12 }];
      let kepX = 0, kepZ = 0, pgX = 0, kainS = 1, tidur = false;
      if (A === 'biasa') {
        const k = Math.min(1.45, laju / 2.2);
        st.fasa += dt * (4 + laju * 3.2);
        const s = Math.sin(st.fasa);
        kaki[0].x = s * 0.55 * k; kaki[1].x = -s * 0.55 * k;
        kaki[0].l = Math.max(0, -Math.cos(st.fasa)) * 0.8 * k; kaki[1].l = Math.max(0, Math.cos(st.fasa)) * 0.8 * k;
        tgn[0].x = -s * 0.5 * k; tgn[1].x = s * 0.5 * k;
        by += Math.abs(s) * 0.035 * Math.min(1, k);
        brx = Math.max(0, Math.min(1, (laju - 3.2) / 2)) * 0.22 + (st.tua ? 0.1 : 0);
        if (st.tua) kepX = -0.08;
      } else if (A === 'tidur') {
        // tidur mengiring gaya fetus
        tidur = true;
        by = 0.29 * st.s + Math.sin(t * 1.6) * 0.004;
        brz = -Math.PI / 2;
        for (const i of [0, 1]) { kaki[i].x = -1.55; kaki[i].l = 2.1; kaki[i].z = 0; }
        tgn[0].x = -1.35; tgn[1].x = -1.0; tgn[0].z = 0.1; tgn[1].z = -0.15;
        kepX = 0.45; pgX = 0; kainS = 0.62;
        const zz = Math.floor(T / 5);
        if (zz !== st.zzz) { st.zzz = zz; if (T > 1) api.cakap('Zzz…', 2.5); }
      } else if (A === 'duduk_sofa' || A === 'duduk_lantai') {
        const sofa = A === 'duduk_sofa';
        by = sofa ? 0.59 - 0.86 * st.s : 0.1 - 0.86 * st.s;
        for (const i of [0, 1]) { const s = i ? 1 : -1; kaki[i].x = -1.5; kaki[i].l = sofa ? 1.5 : 2.5; kaki[i].z = sofa ? 0 : s * 0.55; kaki[i].y = sofa ? 0 : s * 0.25; }
        tgn[0].x = -0.55; tgn[1].x = -0.55; tgn[0].z = -0.15; tgn[1].z = 0.15;
        pgX = -1.25; kainS = sofa ? 0.72 : 0.62; kepX = Math.sin(t * 0.7) * 0.05;
      } else if (A === 'twist') {
        const w = Math.sin(T * 8);
        by = -0.1 - 0.06 * Math.sin(T * 0.9) + Math.abs(w) * 0.02;
        bry = w * 0.5;
        for (const i of [0, 1]) { kaki[i].y = -w * 0.55; kaki[i].x = -0.25; kaki[i].l = 0.5; kaki[i].z = (i ? 1 : -1) * 0.08; }
        tgn[0].x = -1.0 + w * 0.3; tgn[1].x = -1.0 - w * 0.3; tgn[0].z = -0.35; tgn[1].z = 0.35;
        kepZ = w * 0.12;
      } else if (A === 'sumazau') {
        const f = Math.sin(T * 3);
        by = Math.abs(Math.sin(T * 1.5)) * 0.05 - 0.02;
        bry = Math.sin(T * 0.5) * 0.7;
        kaki[0].x = Math.max(0, Math.sin(T * 1.5)) * 0.3; kaki[1].x = Math.max(0, -Math.sin(T * 1.5)) * 0.3;
        kaki[0].l = kaki[0].x * 1.2; kaki[1].l = kaki[1].x * 1.2;
        tgn[0].z = -(1.35 + f * 0.22); tgn[1].z = 1.35 + f * 0.22; tgn[0].x = -0.25; tgn[1].x = -0.25;
        kepX = 0.05; kepZ = Math.sin(T * 1.5) * 0.06;
      } else if (A === 'mengalai') {
        // Pangalay/igal: lutut separuh bengkok, tangan beralun perlahan, pergelangan "lentik"
        const p = Math.sin(T * 1.6), fl = Math.sin(T * 9) * 0.06;
        by = -0.12 + Math.abs(Math.sin(T * 0.8)) * 0.02;
        brz = p * 0.06; bry = Math.sin(T * 0.4) * 0.45;
        for (const i of [0, 1]) { kaki[i].x = -0.22; kaki[i].l = 0.45; kaki[i].z = (i ? 1 : -1) * (0.06 + Math.max(0, (i ? p : -p)) * 0.08); }
        tgn[0].x = -1.1 + p * 0.45 + fl; tgn[0].z = -(0.75 - p * 0.35);
        tgn[1].x = -1.1 - p * 0.45 - fl; tgn[1].z = 0.75 + p * 0.35;
        kepZ = -p * 0.12; kepX = 0.04;
      } else if (A === 'zapin') {
        // Zapin: langkah ke depan-belakang dengan lonjak kecil, satu tangan di depan, berpusing setiap 16 kiraan
        const kir = T / 0.45, c16 = kir % 16, s = Math.sin(T * 7);
        by = -0.05 + Math.abs(s) * 0.04; brx = 0.12;
        kaki[0].x = s * 0.38; kaki[1].x = -s * 0.38; kaki[0].l = Math.max(0, -s) * 0.6; kaki[1].l = Math.max(0, s) * 0.6;
        const tukar = Math.floor(kir / 8) % 2;
        const dep = tukar ? 1 : 0, bel = 1 - dep;
        tgn[dep].x = -1.05; tgn[dep].z = (dep ? 1 : -1) * 0.15;
        tgn[bel].x = 0.45; tgn[bel].z = (bel ? 1 : -1) * 0.2;
        bry = c16 >= 14 ? ((c16 - 14) / 2) * Math.PI * 2 : 0;
        kepZ = Math.sin(T * 3.5) * 0.06;
      } else if (A === 'silat') {
        // Silat: hormat, kuda-kuda, tumbuk, tendang, pusing
        const f = T % 7;
        by = -0.18; for (const i of [0, 1]) { kaki[i].x = -0.3; kaki[i].l = 0.6; kaki[i].z = (i ? 1 : -1) * 0.32; }
        tgn[0].x = -1.2; tgn[0].z = 0.25; tgn[1].x = -0.9; tgn[1].z = -0.1;
        if (f < 1.2) { by = 0; for (const i of [0, 1]) { kaki[i].x = 0; kaki[i].l = 0; kaki[i].z = 0; } tgn[0].x = -1.35; tgn[0].z = 0.5; tgn[1].x = -1.35; tgn[1].z = -0.5; kepX = 0.25 * Math.sin((f / 1.2) * Math.PI); }
        else if (f < 2.6) { brz = Math.sin(T * 2) * 0.05; tgn[0].x = -1.2 + Math.sin(T * 2) * 0.2; tgn[1].x = -0.9 - Math.sin(T * 2) * 0.2; }
        else if (f < 3.3) { tgn[1].x = -1.6; tgn[1].z = 0.05; tgn[0].x = -0.7; brx = 0.1; }
        else if (f < 4.3) { kaki[1].x = -1.35; kaki[1].l = 0.05; kaki[1].z = 0; kaki[0].l = 0.3; by = -0.06; tgn[0].x = -1.3; tgn[1].x = 0.3; }
        else { bry = ((f - 4.3) / 2.7) * Math.PI * 2; tgn[0].x = -0.5; tgn[0].z = -1.2; tgn[1].x = -0.5; tgn[1].z = 1.2; }
      } else if (A === 'tepuk') { // bertepuk tangan (pembantu bilik)
        const c = (1 + Math.sin(T * 13)) / 2;
        tgn[0].x = -1.25; tgn[1].x = -1.25; tgn[0].z = 0.1 + c * 0.32; tgn[1].z = -(0.1 + c * 0.32);
        kepX = -0.05 + Math.sin(T * 6.5) * 0.05; by += Math.abs(Math.sin(T * 6.5)) * 0.015;
      } else if (A === 'l_ayam') {
        const f = Math.sin(T * 10), p = Math.sin(T * 5);
        by = -0.12 + Math.abs(p) * 0.04;
        for (const i of [0, 1]) { kaki[i].x = -0.4; kaki[i].l = 0.8; kaki[i].z = (i ? 1 : -1) * 0.18; }
        tgn[0].x = 0.1; tgn[1].x = 0.1; tgn[0].z = -(0.5 + f * 0.45); tgn[1].z = 0.5 + f * 0.45;
        kepX = 0.25 + p * 0.25; brx = 0.25;
      } else if (A === 'l_robot') {
        const k = Math.floor(T * 2.5) % 4;
        const sudut = [[-1.57, 0], [0, -1.57], [-1.57, -1.57], [-0.8, -2.4]][k];
        tgn[0].x = sudut[0]; tgn[1].x = sudut[1]; tgn[0].z = -0.07; tgn[1].z = 0.07;
        bry = [0.5, -0.5, 0, 0][k]; kepZ = [0.2, -0.2, 0, 0.2][k];
        kaki[k % 2].x = -0.3; kaki[k % 2].l = 0.4;
      } else if (A === 'l_heli') {
        bry = T * 7; by = Math.abs(Math.sin(T * 7)) * 0.04;
        tgn[0].z = -1.5; tgn[1].z = 1.5; tgn[0].x = 0; tgn[1].x = 0; kepZ = 0.2;
      } else if (A === 'l_bintang') {
        const c = (1 + Math.sin(T * 7)) / 2;
        by = c * 0.14;
        kaki[0].z = -0.05 - c * 0.35; kaki[1].z = 0.05 + c * 0.35;
        tgn[0].z = -(0.15 + c * 2.6); tgn[1].z = 0.15 + c * 2.6;
      } else if (A === 'l_goyang') {
        const w = Math.sin(T * 6);
        brz = w * 0.2; bry = Math.sin(T * 3) * 0.3; by = -0.05;
        for (const i of [0, 1]) { kaki[i].x = -0.2; kaki[i].l = 0.4 + (i ? w : -w) * 0.2; kaki[i].z = (i ? 1 : -1) * 0.12 - w * 0.15; }
        tgn[0].x = -0.5; tgn[1].x = -0.5; tgn[0].z = -0.75; tgn[1].z = 0.75; kepZ = -w * 0.25;
      } else if (A === 'l_floss') {
        const w = Math.sin(T * 9);
        tgn[0].z = w * 0.9; tgn[1].z = w * 0.9; tgn[0].x = 0.35 * Math.sign(w); tgn[1].x = -0.35 * Math.sign(w);
        brz = -w * 0.18; bry = -w * 0.12; kepZ = w * 0.15;
        for (const i of [0, 1]) kaki[i].z = -w * 0.12;
      } else if (A === 'l_dab') {
        const kiri = Math.floor(T / 1.1) % 2 === 0, s = kiri ? 1 : -1;
        tgn[kiri ? 1 : 0].x = -2.3; tgn[kiri ? 1 : 0].z = s * 0.9;
        tgn[kiri ? 0 : 1].x = -1.9; tgn[kiri ? 0 : 1].z = s * 1.3;
        kepX = 0.5; kepZ = -s * 0.35; bry = s * 0.3;
        for (const i of [0, 1]) { kaki[i].z = (i ? 1 : -1) * 0.12; }
      } else if (A === 'l_tepuk') {
        const c = (1 + Math.sin(T * 12)) / 2;
        tgn[0].x = -2.9; tgn[1].x = -2.9; tgn[0].z = -(0.08 + c * 0.35); tgn[1].z = 0.08 + c * 0.35;
        by = Math.abs(Math.sin(T * 6)) * 0.1; kepX = -0.2;
      } else if (A === 'l_angguk') {
        const a = Math.sin(T * 11);
        kepX = 0.15 + a * 0.35; brx = 0.1 + a * 0.08; by = -0.05;
        tgn[0].x = -1.0; tgn[0].z = 0.55; tgn[1].x = -0.6 + Math.sin(T * 22) * 0.35; tgn[1].z = 0.25;
        for (const i of [0, 1]) { kaki[i].z = (i ? 1 : -1) * 0.25; kaki[i].l = 0.2; }
      } else if (A === 'l_larian') {
        const f = T * 14, s = Math.sin(f);
        kaki[0].x = Math.max(0, s) * -1.5; kaki[1].x = Math.max(0, -s) * -1.5;
        kaki[0].l = Math.max(0, s) * 1.6; kaki[1].l = Math.max(0, -s) * 1.6;
        tgn[0].x = s * 1.1; tgn[1].x = -s * 1.1; by = Math.abs(s) * 0.05; kepZ = Math.sin(T * 3) * 0.1;
      } else if (A === 'lucu') {
        const b = Math.sin(T * 12), w = Math.sin(T * 7);
        by = -0.06 + Math.abs(b) * 0.06;
        brz = w * 0.14;
        const pusing = (T % 4) < 0.7 ? ((T % 4) / 0.7) * Math.PI * 2 : 0;
        bry = pusing;
        for (const i of [0, 1]) { kaki[i].x = -0.35; kaki[i].l = 0.7; kaki[i].z = (i ? 1 : -1) * 0.22; }
        tgn[0].z = -(0.7 + b * 0.45); tgn[1].z = 0.7 + b * 0.45; tgn[0].x = -0.35; tgn[1].x = -0.35;
        kepZ = Math.sin(T * 6) * 0.3; kepX = Math.sin(T * 12) * 0.1;
      }
      // lompat (di atas apa-apa aksi biasa)
      let naik = 0;
      if (st.lompat > 0) {
        st.lompat = Math.max(0, st.lompat - dt);
        const k = 1 - st.lompat / 0.75; naik = 4 * 0.5 * k * (1 - k);
        kaki[0].x = kaki[1].x = -0.5 * Math.sin(k * Math.PI); kaki[0].l = kaki[1].l = 1.1 * Math.sin(k * Math.PI);
        tgn[0].z = -1.0 * Math.sin(k * Math.PI) - 0.07; tgn[1].z = 1.0 * Math.sin(k * Math.PI) + 0.07;
      }
      // sendi siku mengikut aksi (nilai negatif = lengan bawah bengkok ke depan)
      const S = (a, b = a) => { tgn[0].s = a; tgn[1].s = b; };
      const os = (f, amp) => Math.sin(T * f) * amp;
      switch (A) {
        case 'biasa': S(laju > 3.2 ? -1.25 : -(0.12 + 0.4 * Math.min(1, laju / 2.5))); break;
        case 'tidur': S(-1.7, -1.4); break;
        case 'duduk_sofa': case 'duduk_lantai': S(-0.95); break;
        case 'tepuk': { // tapak tangan bertemu di depan dada (sudut dikira: tapak bersentuh pada z maksimum)
          const c = Math.pow((1 + Math.sin(T * 9)) / 2, 0.6), dalam = st.tegap ? 0.94 : 0.8;
          S(-1.3); tgn[0].x = -0.3; tgn[1].x = -0.3; tgn[0].z = 0.42 + c * (dalam - 0.42); tgn[1].z = -tgn[0].z; break;
        }
        case 'twist': S(-1.3 + os(8, 0.2), -1.3 - os(8, 0.2)); break;
        case 'sumazau': S(-0.35 + os(6, 0.25), -0.35 - os(6, 0.25)); break;
        case 'mengalai': S(-0.5 + os(4, 0.35), -0.5 - os(4, 0.35)); break;
        case 'zapin': S(-0.7 + os(5, 0.2)); break;
        case 'silat': S(-1.25, -0.9); break;
        case 'lucu': S(-0.6 + os(10, 0.5), -0.6 - os(10, 0.5)); break;
        case 'l_ayam': S(-2.2); break;
        case 'l_robot': S(tgn[0].x < -1 ? 0 : -1.57, tgn[1].x < -1 ? 0 : -1.57); break;
        case 'l_heli': case 'l_bintang': case 'l_floss': S(0); break;
        case 'l_goyang': S(-1.7); break;
        case 'l_dab': { const kiri = Math.floor(T / 1.1) % 2 === 0; S(kiri ? -2.3 : 0, kiri ? 0 : -2.3); break; }
        case 'l_tepuk': { // tepuk di atas kepala: tangan bersentuh
          const c = (1 + Math.sin(T * 12)) / 2, tutup = Math.asin(Math.min(0.95, ((st.bahu || 0.285) - 0.056) / 0.54));
          const z = tutup - 0.24 + c * 0.24;
          S(0); tgn[0].x = -2.95; tgn[1].x = -2.95; tgn[0].z = z; tgn[1].z = -z; break;
        }
        case 'l_angguk': S(-1.1, -1.4 + os(22, 0.3)); break;
        case 'l_larian': S(-1.5); break;
        default: break;
      }
      if (st.lompat > 0) S(-0.6);
      if (st.lambai > 0) { tgn[1].x = -2.5; tgn[1].z = 0.5; tgn[1].s = -0.55 + Math.sin(t * 9) * 0.45; st.lambai -= dt; }
      // terapkan (dengan pelicinan; pusingan tarian diterapkan terus)
      L(badan.position, 'y', by * (A === 'biasa' || A === 'tidur' || A.startsWith('duduk') ? 1 : st.s) + naik);
      L(badan.position, 'x', tidur ? -0.85 * st.s : 0);
      L(badan.rotation, 'x', brx); L(badan.rotation, 'z', brz);
      if (['lucu', 'twist', 'sumazau', 'mengalai', 'zapin', 'silat', 'l_heli'].includes(A)) badan.rotation.y = bry; else L(badan.rotation, 'y', bry);
      for (const i of [0, 1]) {
        const kk = st.kaki[i];
        L(kk.rotation, 'x', kaki[i].x); L(kk.rotation, 'y', kaki[i].y); L(kk.rotation, 'z', kaki[i].z);
        L(st.lutut[i].rotation, 'x', kaki[i].l);
        L(st.tangan[i].rotation, 'x', tgn[i].x);
        if ((A === 'tepuk' || A === 'l_tepuk') && T > 0.4) st.tangan[i].rotation.z = tgn[i].z; else L(st.tangan[i].rotation, 'z', tgn[i].z);
        if (st.siku[i]) L(st.siku[i].rotation, 'x', tgn[i].s);
      }
      L(kep.rotation, 'x', kepX); L(kep.rotation, 'z', kepZ);
      L(pg.rotation, 'x', pgX);
      if (st.kain) L(st.kain.scale, 'y', kainS);
      bayang.scale.set(st.s * (1 - naik * 0.6) * (tidur ? 2.2 : 1), st.s * (1 - naik * 0.6), 1);
      void kK; void kN; void lK; void lN; void tK; void tN;
      if (gelembung) { st.gelembungT -= dt; gelembung.material.opacity = Math.min(1, st.gelembungT / 0.5); if (st.gelembungT <= 0) { g.remove(gelembung); gelembung.material.map.dispose(); gelembung.material.dispose(); gelembung = null; } }
    },
    get aksi() { return st.aksi; },
    setAksi(a) { if (st.aksi !== a) { st.aksi = a; st.aksiT = 0; st.zzz = 0; } },
    lompat() { if (st.lompat <= 0) st.lompat = 0.75; },
    lambai(s = 1.6) { st.lambai = s; },
  };
  return api;
}
