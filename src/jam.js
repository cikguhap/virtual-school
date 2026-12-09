// Jam hi-tech di pergelangan tangan (paparan orang pertama) dan menu pilihan bilik.
import * as THREE from 'three';
import { bunyi } from './bunyi.js';

const SIAN = '#5ef3ff';

// Kedudukan kumpulan tangan dalam ruang kamera
const REHAT = { pos: new THREE.Vector3(-0.07, -0.2, -0.55), rot: new THREE.Euler(-0.45, 0.25, 0.35) };
const SOROK = { pos: new THREE.Vector3(-0.07, -0.8, -0.55), rot: new THREE.Euler(-0.9, 0.25, 0.35) };
const ZUM = { pos: new THREE.Vector3(0, 0, -0.2), rot: new THREE.Euler(0, 0, 0) };

function bahan(warna, lain = {}) { return new THREE.MeshLambertMaterial({ color: warna, ...lain }); }

function lukisMuka(g, masa, denyut, nama) {
  const s = 256, c = s / 2;
  g.clearRect(0, 0, s, s);
  g.fillStyle = '#04121c'; g.beginPath(); g.arc(c, c, c, 0, Math.PI * 2); g.fill();
  g.strokeStyle = SIAN; g.lineWidth = 6;
  for (let i = 0; i < 12; i++) {                          // segmen cincin
    const a = (i / 12) * Math.PI * 2 + masa / 4000;
    g.globalAlpha = i % 3 === 0 ? 1 : 0.35;
    g.beginPath(); g.arc(c, c, 112, a, a + 0.36); g.stroke();
  }
  g.globalAlpha = 1;
  const d = new Date();
  g.fillStyle = '#e8feff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 64px system-ui, sans-serif';
  g.fillText(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, c, c - 12);
  g.fillStyle = SIAN; g.font = 'bold 20px system-ui, sans-serif';
  let px = 20;
  const label = nama ? nama.toUpperCase() : 'SEKOLAH MAYA';
  while (px > 11 && g.measureText(label).width > 190) { px -= 1; g.font = `bold ${px}px system-ui, sans-serif`; }
  g.fillText(label, c, c + 38);
  g.globalAlpha = 0.45 + 0.55 * denyut;
  g.font = 'bold 22px system-ui, sans-serif';
  g.fillText(nama ? '◆ PORTAL ◆' : '▲ KETIK ▲', c, c + 72);
  g.globalAlpha = 1;
}

export function buatJam(kamera, bilik, { pilih, tutup }) {
  const tangan = new THREE.Group();
  tangan.visible = false;
  kamera.add(tangan);

  const kotak = (w, h, d, m, x, y, z) => {
    const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    k.position.set(x, y, z); tangan.add(k); return k;
  };
  const kulit = bahan('#d9a577');
  kotak(0.55, 0.1, 0.09, kulit, -0.24, 0, -0.05);                     // lengan bawah
  kotak(0.11, 0.12, 0.1, kulit, 0.1, 0, -0.05);                       // genggaman
  kotak(0.22, 0.145, 0.135, bahan('#ffffff'), -0.52, 0, -0.05);       // lengan baju
  kotak(0.075, 0.13, 0.11, bahan('#1b2430'), 0, 0, -0.045);           // tali jam
  kotak(0.012, 0.02, 0.012, bahan('#9aa7b8'), 0.066, 0.02, 0.012);    // butang sisi

  const bekas = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.064, 0.026, 28), bahan('#2a3442'));
  bekas.rotation.x = Math.PI / 2; bekas.position.z = 0.012; tangan.add(bekas);
  const bingkai = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.003, 6, 40), new THREE.MeshBasicMaterial({ color: SIAN }));
  bingkai.position.z = 0.026; tangan.add(bingkai);

  const kanvas = document.createElement('canvas');
  kanvas.width = kanvas.height = 256;
  const g = kanvas.getContext('2d');
  const tekstur = new THREE.CanvasTexture(kanvas);
  tekstur.colorSpace = THREE.SRGBColorSpace;
  const skrin = new THREE.Mesh(new THREE.CircleGeometry(0.054, 40), new THREE.MeshBasicMaterial({ map: tekstur }));
  skrin.position.z = 0.0262; tangan.add(skrin);

  // Sasaran ketik yang lebih besar daripada jam supaya mudah di telefon
  const sasaran = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  tangan.add(sasaran);

  let angkat = 0, zum = 0, masa = 0, lukisTerakhir = -1;
  const letak = () => {
    const a = THREE.MathUtils.smoothstep(angkat, 0, 1), z = THREE.MathUtils.smoothstep(zum, 0, 1);
    tangan.visible = angkat > 0.001;
    const p = SOROK.pos.clone().lerp(REHAT.pos, a).lerp(ZUM.pos, z);
    tangan.position.copy(p);
    if (z === 0) tangan.position.y += Math.sin(masa * 1.6) * 0.006 * a;  // ayunan kecil semasa berdiri
    const q = new THREE.Quaternion().setFromEuler(SOROK.rot)
      .slerp(new THREE.Quaternion().setFromEuler(REHAT.rot), a)
      .slerp(new THREE.Quaternion().setFromEuler(ZUM.rot), z);
    tangan.quaternion.copy(q);
  };

  // ---------- Menu hologram (HTML supaya boleh ditekan dan dibaca pembaca skrin) ----------
  const menu = document.getElementById('jam-menu');
  const senarai = document.getElementById('jam-senarai');
  const masaMenu = document.getElementById('jam-masa');
  const dari = new URLSearchParams(location.search).get('dari');
  const butang = (teks, kecil, buat, kelas = '') => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = kelas;
    b.append(teks);
    if (kecil) { const s = document.createElement('small'); s.textContent = kecil; b.append(s); }
    if (buat) b.addEventListener('click', buat); else b.disabled = true;
    return b;
  };
  for (const b of bilik) {
    const nota = b.id === dari ? 'Anda baru dari sini' : b.jenis === 'terhad' ? 'Akses terhad' : '';
    if (b.jenis === 'akan-datang') { senarai.append(butang(b.nama, 'Akan datang', null, 'tutup')); continue; }
    if (b.pilihan?.length) {
      const k = document.createElement('div'); k.className = 'kumpulan';
      const t = document.createElement('span'); t.textContent = b.nama; k.append(t);
      const baris = document.createElement('div');
      for (const p of b.pilihan) baris.append(butang(p.nama, '', () => pilih(b, p.url)));
      k.append(baris); senarai.append(k);
      continue;
    }
    senarai.append(butang(b.nama, nota, () => pilih(b, b.url), b.id === dari ? 'dari' : ''));
  }
  document.getElementById('jam-tutup').addEventListener('click', tutup);

  // Bunyi tik apabila menuding atau fokus pada butang jam
  menu.addEventListener('pointerover', (e) => { const b = e.target.closest?.('button'); if (b && b !== menu.__akhir) { menu.__akhir = b; if (!b.disabled) bunyi.tik(); } });
  menu.addEventListener('pointerout', (e) => { if (!menu.contains(e.relatedTarget)) menu.__akhir = null; });
  menu.addEventListener('focusin', (e) => { if (e.target.matches?.('button:focus-visible')) bunyi.tik(); });

  // ---------- Paparan portal: nama bilik, butang Masuk dan Batal ----------
  const portal = document.getElementById('jam-portal');
  const jpNama = document.getElementById('jp-nama'), jpSub = document.getElementById('jp-sub'), jpButang = document.getElementById('jp-butang');
  let namaMuka = null;

  const pengesan = new THREE.Raycaster();
  return {
    tangan,
    set angkat(v) { angkat = v; letak(); },
    set zum(v) { zum = v; letak(); },
    kena(ndc) { pengesan.setFromCamera(ndc, kamera); return tangan.visible && pengesan.intersectObject(sasaran).length > 0; },
    kemas(dt) {
      masa += dt;
      const s = Math.floor(masa * 4);                 // lukis semula 4 kali sesaat
      if (tangan.visible && s !== lukisTerakhir) {
        lukisTerakhir = s;
        lukisMuka(g, performance.now(), (Math.sin(masa * 4) + 1) / 2, namaMuka);
        tekstur.needsUpdate = true;
      }
      if (zum === 0) letak();
    },
    /** Nama bilik pada muka jam 3D (null = muka biasa). */
    set nama(v) { namaMuka = v; lukisTerakhir = -1; },
    bukaMenu() {
      const d = new Date();
      masaMenu.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      menu.classList.remove('mod-portal'); portal.hidden = true;
      menu.hidden = false;
      senarai.querySelector('button:not(:disabled)')?.focus();
    },
    /** Paparan portal: nama bilik + Masuk (atau Tingkatan 4 / 5) + Batal. */
    bukaPortal(b, { masuk, batal }) {
      const d = new Date();
      masaMenu.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      jpNama.textContent = b.nama;
      const tertutup = b.jenis === 'akan-datang';
      jpSub.textContent = tertutup ? 'Akan datang' : b.pilihan?.length ? 'Pilih tingkatan' : b.jenis === 'terhad' ? 'Akses terhad' : 'Masuk ke bilik ini?';
      const btn = (teks, kelas, f) => { const e = document.createElement('button'); e.type = 'button'; e.className = kelas; e.textContent = teks; e.addEventListener('click', f); return e; };
      const senaraiB = [];
      if (!tertutup) {
        if (b.pilihan?.length) for (const p of b.pilihan) senaraiB.push(btn(p.nama, 'utama', () => masuk(p.url)));
        else senaraiB.push(btn('Masuk', 'utama', () => masuk(b.url)));
      }
      senaraiB.push(btn(tertutup ? 'Tutup' : 'Batal', 'kedua', batal));
      jpButang.replaceChildren(...senaraiB);
      menu.classList.add('mod-portal'); portal.hidden = false;
      menu.hidden = false;
      senaraiB[0].focus();
    },
    tutupMenu() { menu.hidden = true; menu.classList.remove('mod-portal'); portal.hidden = true; },
    menuTerbuka: () => !menu.hidden,
  };
}
