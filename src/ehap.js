// e-HAP: robot hologram terapung yang meronda di lobi (rupa sama seperti e-HAP Bilik PBS: watak.js mod terapung).
// Tekan robot untuk berbual: salam pengenalan, butang soalan lazim dan kotak tanya kata kunci (ehap-ilmu.js).
import * as THREE from 'three';
import { buatWatak } from './watak.js';
import { bunyi } from './bunyi.js';
import { jawab, jawabId, salamPertama, SOALAN_LAZIM } from './ehap-ilmu.js';

const R_RONDA = 4.3;        // laluan rondaan: bulatan di sekeliling meja peta, di dalam laluan LED portal
const LAJU = 0.55;          // m/s
const el = (id) => document.getElementById(id);

export function buatEhap(adegan, { profil, versi, kurangGerak, buka: bilaBuka, tutup: bilaTutup }) {
  const w = buatWatak({ jantina: 'L', terapung: true, baju: '#1d4ed8', kulit: '#cbd5e1', nama: 'e-HAP', label2: 'Tekan untuk bertanya', warnaLabel: '#0e7490' });
  // Lampu disko watak.js tidak digunakan di lobi (had lampu kualiti tinggi)
  const lampu = []; w.g.traverse((o) => { if (o.isLight) lampu.push(o); }); lampu.forEach((l) => l.parent.remove(l));
  // Tapak projektor hologram di lantai
  const gelang = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 32).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  gelang.position.y = 0.015; w.g.add(gelang);
  // Sasaran tekan (tidak dilukis): silinder besar supaya mudah ditekan di telefon
  const sasaran = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 2.1, 10), new THREE.MeshBasicMaterial());
  sasaran.position.y = 1.15; sasaran.visible = false; w.g.add(sasaran);
  adegan.add(w.g);

  const ctxJawab = () => ({ peranan: profil.peranan, nama: (profil.nama || '').split(/\s+/).slice(0, 2).join(' '), versi });
  let sudut = Math.PI * 0.25, arah = 1, rehat = 2, gerakT = 0, berbual = false, masa = 0;
  const halangan = { x: 0, z: 0, r: 0.45 };
  const letak = () => { w.g.position.set(Math.sin(sudut) * R_RONDA, 0, -Math.cos(sudut) * R_RONDA); halangan.x = w.g.position.x; halangan.z = w.g.position.z; };
  letak();
  w.g.rotation.y = sudut + Math.PI / 2;

  // ---------- Panel sembang ----------
  const panel = el('ehap'), log = el('ehap-log'), borang = el('ehap-borang'), input = el('ehap-input'), lazim = el('ehap-lazim');
  let pernahSalam = false;
  function mesej(teks, dari) {
    const p = document.createElement('p');
    p.className = 'eh-msj ' + (dari === 'saya' ? 'eh-saya' : 'eh-robot');
    p.textContent = teks;
    log.append(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }
  function balas(teks) {
    const t = mesej('…', 'robot'); t.classList.add('eh-taip');
    setTimeout(() => { t.textContent = teks; t.classList.remove('eh-taip'); log.scrollTop = log.scrollHeight; bunyi.pilih(); }, kurangGerak ? 0 : 350);
  }
  lazim.replaceChildren(...SOALAN_LAZIM.map((s) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = s.label; b.dataset.id = s.id;
    b.addEventListener('click', () => { bunyi.klik(); mesej(s.label, 'saya'); balas(jawabId(s.id, ctxJawab())); });
    return b;
  }));
  borang.addEventListener('submit', (e) => {
    e.preventDefault();
    const teks = input.value.trim().slice(0, 160);
    if (!teks) return;
    input.value = '';
    mesej(teks, 'saya');
    balas(jawab(teks, ctxJawab()).teks);
  });
  function tutup() {
    if (!berbual) return;
    berbual = false; panel.hidden = true; bunyi.tutup();
    w.cakap('Mod rondaan diaktifkan semula. Bip!', 3);
    rehat = 1.5;
    bilaTutup();
  }
  el('ehap-tutup').addEventListener('click', tutup);
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); tutup(); } });

  function buka() {
    if (berbual) return;
    berbual = true;
    bunyi.buka();
    w.cakap('Bip bup! Ada soalan?', 3);
    panel.hidden = false;
    if (!pernahSalam) { pernahSalam = true; mesej(salamPertama(ctxJawab()), 'robot'); }
    if (matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
    bilaBuka();
  }

  return {
    sasaran,
    halangan,
    buka, tutup,
    terbuka: () => berbual,
    get kedudukan() { return w.g.position; },
    kemas(dt, avatarPos) {
      masa += dt;
      if (berbual && avatarPos) {
        // Berhenti dan menghadap pengguna
        const ry = Math.atan2(avatarPos.x - w.g.position.x, avatarPos.z - w.g.position.z);
        let d = ry - w.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
        w.g.rotation.y += d * Math.min(1, dt * 5);
        w.anim(dt, 0, masa);
        return;
      }
      let laju = 0;
      if (kurangGerak) { w.anim(dt, 0, masa); return; }
      if (rehat > 0) rehat -= dt;
      else {
        // Jangan melanggar pengguna: tunggu jika avatar berada di hadapan
        const hadapan = sudut + arah * 0.25;
        const hx = Math.sin(hadapan) * R_RONDA, hz = -Math.cos(hadapan) * R_RONDA;
        if (avatarPos && Math.hypot(avatarPos.x - hx, avatarPos.z - hz) < 1.0) { rehat = 1.2; }
        else {
          sudut += arah * (LAJU / R_RONDA) * dt; letak(); laju = LAJU;
          const sasarRy = sudut + (arah > 0 ? Math.PI / 2 : -Math.PI / 2);
          let d = sasarRy - w.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
          w.g.rotation.y += d * Math.min(1, dt * 4);
          gerakT += dt;
          if (gerakT > 11 + Math.random() * 6) { gerakT = 0; rehat = 2.5 + Math.random() * 2; if (Math.random() < 0.3) arah = -arah; }
        }
      }
      gelang.material.opacity = 0.45 + Math.sin(masa * 3) * 0.12;
      w.anim(dt, laju, masa);
    },
  };
}
