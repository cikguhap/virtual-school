// Tekstur dilukis pada canvas (tiada fail imej). Saiz separuh dalam mod kualiti rendah.
import * as THREE from 'three';

export const FON = 'system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
export const FON_EMOJI = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';

export function kanvas(w, h, lukis, { ulang = null } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  lukis(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (ulang) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(ulang[0], ulang[1]); }
  return t;
}

// Penjana nombor rawak berbiji: corak sama setiap kali dimuatkan.
export function rawak(biji = 7) {
  return () => { biji = (biji + 0x6D2B79F5) | 0; let t = Math.imul(biji ^ (biji >>> 15), 1 | biji); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function lantai(s) {
  return kanvas(s, s, (g) => {
    const r = rawak(3), n = 4, k = s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = 26 + Math.floor(r() * 7);
      g.fillStyle = `rgb(${v},${v + 8},${v + 22})`;
      g.fillRect(i * k, j * k, k, k);
      const kilau = g.createLinearGradient(i * k, j * k, (i + 1) * k, (j + 1) * k);
      kilau.addColorStop(0, 'rgba(255,255,255,.05)'); kilau.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = kilau; g.fillRect(i * k, j * k, k, k);
    }
    g.strokeStyle = '#3a4d6b'; g.lineWidth = Math.max(1, s / 256);
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * k, 0); g.lineTo(i * k, s); g.moveTo(0, i * k); g.lineTo(s, i * k); g.stroke(); }
  }, { ulang: [11, 11] });
}

// Permaidani litar bercahaya (bulat), gaya Bilik e-RPH.
export function litar(s) {
  return kanvas(s, s, (g) => {
    const c = s / 2, r = rawak(11), u = s / 1024;
    const latar = g.createRadialGradient(c, c, 0, c, c, c);
    latar.addColorStop(0, '#0c2238'); latar.addColorStop(1, '#060f1c');
    g.fillStyle = latar; g.fillRect(0, 0, s, s);
    g.strokeStyle = '#22d3ee'; g.fillStyle = '#22d3ee'; g.lineCap = 'round';
    g.shadowColor = '#22d3ee'; g.shadowBlur = 10 * u;
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2 + r() * 0.05;
      let rad = c * (0.3 + r() * 0.12), x = c + Math.cos(a) * rad, y = c + Math.sin(a) * rad;
      g.lineWidth = (r() < 0.3 ? 5 : 3) * u;
      g.beginPath(); g.moveTo(x, y);
      const tamat = c * (0.78 + r() * 0.16);
      while (rad < tamat) {
        const langkah = c * (0.06 + r() * 0.1);
        rad = Math.min(tamat, rad + langkah);
        const b = a + (r() - 0.5) * 0.22;
        x = c + Math.cos(b) * rad; y = c + Math.sin(b) * rad;
        g.lineTo(x, y);
      }
      g.stroke();
      g.beginPath(); g.arc(x, y, 7 * u, 0, Math.PI * 2); g.stroke();
    }
    g.lineWidth = 6 * u;
    for (const f of [0.26, 0.92]) { g.beginPath(); g.arc(c, c, c * f, 0, Math.PI * 2); g.stroke(); }
    g.shadowBlur = 0;
  });
}

// Dinding kaca: panel kaca gelap, tiang, pemandangan bandar waktu malam.
export function dindingKaca(s) {
  return kanvas(s, s, (g) => {
    const r = rawak(5);
    const langit = g.createLinearGradient(0, 0, 0, s);
    langit.addColorStop(0, '#0a1424'); langit.addColorStop(0.6, '#13284a'); langit.addColorStop(1, '#0b1730');
    g.fillStyle = langit; g.fillRect(0, 0, s, s);
    for (let x = 0; x < s;) {                                   // bangunan dengan tingkap bercahaya
      const w = s * (0.05 + r() * 0.08), h = s * (0.15 + r() * 0.35);
      g.fillStyle = '#0a1222'; g.fillRect(x, s * 0.86 - h, w, h);
      g.fillStyle = 'rgba(253,224,140,.55)';
      for (let yy = s * 0.86 - h + 6; yy < s * 0.84; yy += s * 0.025) for (let xx = x + 4; xx < x + w - 4; xx += s * 0.02) if (r() < 0.35) g.fillRect(xx, yy, s * 0.008, s * 0.01);
      x += w + s * 0.01;
    }
    g.fillStyle = 'rgba(120,200,255,.06)';                       // kilau kaca
    for (let i = 0; i < 4; i++) { g.beginPath(); const x = r() * s; g.moveTo(x, 0); g.lineTo(x + s * 0.08, 0); g.lineTo(x - s * 0.1, s); g.lineTo(x - s * 0.18, s); g.fill(); }
    g.fillStyle = '#1c2a40'; g.fillRect(0, s * 0.86, s, s * 0.14);     // dinding bawah
    g.fillRect(0, 0, s, s * 0.1);                                      // panel atas
    g.fillStyle = '#2c3e5c';
    for (let i = 0; i <= 2; i++) g.fillRect(i * s / 2 - s * 0.008, 0, s * 0.016, s);   // tiang
    g.fillRect(0, s * 0.62, s, s * 0.01);
  }, { ulang: [12, 1] });
}

// Jalur LED bergerak (laluan lantai ke gerbang). Putih; warna daripada bahan.
export function jalurLED(s) {
  return kanvas(Math.max(16, s / 16), s / 2, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      const y = (i / 4) * h, gr = g.createLinearGradient(0, y, 0, y + h / 4);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.7, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,.2)');
      g.fillStyle = gr; g.fillRect(w * 0.2, y, w * 0.6, h / 4);
    }
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, w * 0.08, h); g.fillRect(w * 0.92, 0, w * 0.08, h);
  });
}

// Papan tanda: baris teks, ikon (emoji) dan jalur warna.
export function papan(baris, { w = 1024, h = 256, latar = '#0b1626', teks = '#ffffff', warna = '#22d3ee', ikon = '', saiz = [110, 56], sub = '#9fb3c8' } = {}, kecil = false) {
  const k = kecil ? 0.5 : 1;
  return kanvas(w * k, h * k, (g, W, H) => {
    g.scale(k, k);
    g.fillStyle = latar; g.fillRect(0, 0, w, h);
    g.fillStyle = warna; g.fillRect(0, h - 14, w, 14);
    g.strokeStyle = warna; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    let x0 = w / 2;
    g.textBaseline = 'middle';
    if (ikon) {
      g.font = `${Math.round(h * 0.48)}px ${FON_EMOJI}`; g.textAlign = 'center';
      g.fillText(ikon, h * 0.5, h * 0.47);
      x0 = h * 0.95 + (w - h * 0.95) / 2;
    }
    g.textAlign = 'center';
    const n = baris.length, jarak = h / (n + 1);
    baris.forEach((b, i) => {
      g.fillStyle = i ? sub : teks;
      g.font = `${i ? 600 : 800} ${saiz[i] || saiz[saiz.length - 1]}px ${FON}`;
      g.fillText(b, x0, jarak * (i + 1) - 4, w - (ikon ? h * 1.1 : 60));
    });
  });
}

// Dinding LED besar: teks dengan corak titik LED.
export function dindingLED(s, baris1, baris2) {
  return kanvas(s, s / 3, (g, w, h) => {
    g.fillStyle = '#02060d'; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#22d3ee'); gr.addColorStop(0.5, '#a5f3fc'); gr.addColorStop(1, '#818cf8');
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = '#22d3ee'; g.shadowBlur = h * 0.06;
    g.fillStyle = gr; g.font = `800 ${h * 0.46}px ${FON}`; g.fillText(baris1, w / 2, h * 0.38, w * 0.94);
    g.shadowBlur = h * 0.03;
    g.fillStyle = '#e2e8f0'; g.font = `600 ${h * 0.2}px ${FON}`; g.fillText(baris2, w / 2, h * 0.8, w * 0.9);
    g.shadowBlur = 0;
    const p = Math.max(3, Math.round(w / 340));                    // grid titik LED
    g.fillStyle = 'rgba(2,6,13,.55)';
    for (let x = 0; x < w; x += p) g.fillRect(x, 0, 1, h);
    for (let y = 0; y < h; y += p) g.fillRect(0, y, w, 1);
  });
}

// Garis imbasan untuk hologram penyambut.
export function imbasan() {
  return kanvas(8, 64, (g, w, h) => {
    for (let y = 0; y < h; y++) { g.fillStyle = y % 4 < 2 ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.35)'; g.fillRect(0, y, w, 1); }
  }, { ulang: [1, 6] });
}

// Ikon kunci + "Akses terhad" (dilukis sebagai bentuk, bukan emoji).
export function kunci(s) {
  return kanvas(s, s, (g) => {
    const u = s / 256;
    g.fillStyle = 'rgba(40,4,8,.72)'; g.beginPath(); g.arc(128 * u, 100 * u, 84 * u, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#fecaca'; g.lineWidth = 12 * u;
    g.beginPath(); g.arc(128 * u, 88 * u, 26 * u, Math.PI, 0); g.lineTo(154 * u, 104 * u); g.moveTo(102 * u, 104 * u); g.lineTo(102 * u, 88 * u); g.stroke();
    g.fillStyle = '#ef4444'; g.fillRect(88 * u, 100 * u, 80 * u, 58 * u);
    g.fillStyle = '#450a0a'; g.beginPath(); g.arc(128 * u, 124 * u, 9 * u, 0, Math.PI * 2); g.fill(); g.fillRect(124 * u, 126 * u, 8 * u, 18 * u);
    g.fillStyle = '#fee2e2'; g.font = `800 ${30 * u}px ${FON}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Akses terhad', 128 * u, 218 * u);
  });
}

// Panel tertutup "Akan datang" dengan jalur amaran.
export function panelTutup(s) {
  return kanvas(s / 2, s * 0.68, (g, w, h) => {
    g.fillStyle = '#1e293b'; g.fillRect(0, 0, w, h);
    g.save(); g.globalAlpha = 0.5;
    for (let i = -h; i < w + h; i += w / 5) { g.fillStyle = '#f59e0b'; g.beginPath(); g.moveTo(i, h * 0.42); g.lineTo(i + w / 10, h * 0.42); g.lineTo(i + w / 10 + h * 0.08, h * 0.5); g.lineTo(i + h * 0.08, h * 0.5); g.fill(); }
    g.restore();
    g.strokeStyle = '#475569'; g.lineWidth = w / 64;
    for (let y = h * 0.1; y < h; y += h * 0.1) { g.beginPath(); g.moveTo(w * 0.06, y); g.lineTo(w * 0.94, y); g.stroke(); }
    g.fillStyle = '#e2e8f0'; g.font = `800 ${w * 0.13}px ${FON}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Akan datang', w / 2, h * 0.32, w * 0.9);
  });
}
