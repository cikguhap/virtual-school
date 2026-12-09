// Tekstur dilukis pada canvas (tiada fail imej). Gaya diselaraskan dengan Bilik Disiplin / e-RPH:
// lantai jubin putih, permaidani corak moden, panel dinding putih bergaris litar, pintu hologram heksagon.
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

// Jubin putih 4 x 4 dengan nat kelabu dan bintik halus (seperti Ruang Tamu Bilik Disiplin).
export function lantai(s, ulang) {
  return kanvas(s, s, (g) => {
    const r = rawak(3), k = s / 4, u = s / 512;
    g.fillStyle = '#d5d9df'; g.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += k) for (let x = 0; x < s; x += k) {
      const v = (r() - 0.5) * 12;
      g.fillStyle = `rgb(${243 + v},${244 + v},${246 + v})`;
      g.fillRect(x + 3 * u, y + 3 * u, k - 6 * u, k - 6 * u);
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(90,95,100,${r() * 0.12})`; g.fillRect(x + 3 * u + r() * (k - 8 * u), y + 3 * u + r() * (k - 8 * u), 2 * u, 2 * u); }
    }
  }, { ulang });
}

// Permaidani corak moden (bulatan, separuh bulatan, segi tiga, jalur), gaya Bilik Disiplin.
export function permaidani(s, latar = '#2c3440', aksen = '#3fb6c6', biji = 31) {
  const W = s, H = Math.round(s * 0.75);
  return kanvas(W, H, (g) => {
    const r = rawak(biji), u = W / 1024, a = 256 * u;
    const warna = [aksen, '#d9c9a8', '#c8714f', '#8fa68e', '#ece6da', '#5b6b85'];
    const pilih = () => warna[Math.floor(r() * warna.length)];
    g.fillStyle = latar; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H - 1; y += a) for (let x = 0; x < W - 1; x += a) {
      const jenis = Math.floor(r() * 6), m = pilih(), n = pilih();
      g.save(); g.beginPath(); g.rect(x + 6 * u, y + 6 * u, a - 12 * u, a - 12 * u); g.clip();
      if (jenis === 0) {
        const cx = r() < 0.5 ? x + 6 * u : x + a - 6 * u, cy = r() < 0.5 ? y + 6 * u : y + a - 6 * u;
        g.fillStyle = m; g.beginPath(); g.arc(cx, cy, a * 0.82, 0, 7); g.fill();
        g.fillStyle = latar; g.beginPath(); g.arc(cx, cy, a * 0.42, 0, 7); g.fill();
      } else if (jenis === 1) {
        g.fillStyle = m; g.beginPath(); g.arc(x + a / 2, y + a, a * 0.42, Math.PI, 0); g.fill();
        g.fillStyle = n; g.beginPath(); g.arc(x + a / 2, y, a * 0.3, 0, Math.PI); g.fill();
      } else if (jenis === 2) {
        g.fillStyle = m; g.beginPath(); g.moveTo(x, y + a); g.lineTo(x + a, y); g.lineTo(x + a, y + a); g.fill();
      } else if (jenis === 3) {
        g.fillStyle = m; for (let i = 0; i < 4; i++) g.fillRect(x + (30 + i * 52) * u, y + 30 * u, 26 * u, a - 60 * u);
      } else if (jenis === 4) {
        g.strokeStyle = m; g.lineWidth = 16 * u;
        for (let i = 1; i <= 3; i++) { g.beginPath(); g.arc(x + a / 2, y + a / 2, i * 34 * u, 0, 7); g.stroke(); }
      } else {
        g.fillStyle = m; g.fillRect(x + 6 * u, y + 6 * u, a / 2 - 6 * u, a - 12 * u);
        g.fillStyle = n; g.beginPath(); g.arc(x + a / 2, y + a / 2, a * 0.26, 0, 7); g.fill();
      }
      g.restore();
    }
    for (let i = 0; i < 26000 * u * u; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'; g.fillRect(r() * W, r() * H, 2 * u, 2 * u); }
    g.strokeStyle = '#ece6da'; g.lineWidth = 10 * u; g.strokeRect(5 * u, 5 * u, W - 10 * u, H - 10 * u);
    g.strokeStyle = aksen; g.lineWidth = 4 * u; g.strokeRect(24 * u, 24 * u, W - 48 * u, H - 48 * u);
  });
}

// Panel dinding putih: sambungan panel, paras pinggang kelabu muda, garis litar halus.
export function panelDinding(s, ulang) {
  return kanvas(s, s, (g, w, h) => {
    const u = s / 512, r = rawak(5);
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#c9d2de';
    for (const x of [0, w / 2]) g.fillRect(x, 0, 4 * u, h);
    g.fillRect(0, h * 0.62, w, 4 * u);
    g.fillStyle = '#e3e9f1'; g.fillRect(0, h * 0.62 + 4 * u, w, h * 0.38 - 4 * u);
    g.strokeStyle = 'rgba(120,140,170,.35)'; g.lineWidth = 2 * u;
    for (let k = 0; k < 10; k++) {
      const x = r() * w, y = r() * h * 0.55, L = (30 + r() * 90) * u;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y); g.lineTo(x + L, y + L * 0.6); g.stroke();
      g.beginPath(); g.arc(x, y, 4 * u, 0, 7); g.stroke();
    }
  }, { ulang });
}

// Pemandangan di luar tingkap: langit, awan, bukit hijau.
export function pemandangan() {
  return kanvas(256, 256, (g, t) => {
    const n = g.createLinearGradient(0, 0, 0, t);
    n.addColorStop(0, '#9fd0f5'); n.addColorStop(0.62, '#e5f3fb'); n.addColorStop(0.63, '#7fae6a'); n.addColorStop(1, '#5d8c4c');
    g.fillStyle = n; g.fillRect(0, 0, t, t);
    g.fillStyle = '#6f9c5d'; g.beginPath(); g.moveTo(0, 165); g.quadraticCurveTo(70, 120, 140, 160); g.quadraticCurveTo(200, 135, 256, 158); g.lineTo(256, 170); g.lineTo(0, 170); g.fill();
    g.fillStyle = 'rgba(255,255,255,.85)';
    for (const [x, y, r] of [[60, 60, 30], [90, 55, 22], [180, 90, 26], [205, 86, 18]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  });
}

// Bayang lembut (bulatan) di bawah perabot, dan jalur bayang di kaki dinding.
export function bayang() {
  return kanvas(128, 128, (g, t) => {
    const e = g.createRadialGradient(t / 2, t / 2, 0, t / 2, t / 2, t / 2);
    e.addColorStop(0, 'rgba(0,0,0,.75)'); e.addColorStop(0.55, 'rgba(0,0,0,.4)'); e.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = e; g.fillRect(0, 0, t, t);
  });
}
export function bayangDinding() {
  return kanvas(4, 64, (g, w, h) => {
    const n = g.createLinearGradient(0, 0, 0, h);
    n.addColorStop(0, 'rgba(0,0,0,.32)'); n.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = n; g.fillRect(0, 0, w, h);
  });
}

// Daun pintu hologram: grid heksagon, sinar tepi, anak panah, bingkai mengikut warna bilik.
const rgba = (hex, a) => { const c = new THREE.Color(hex); return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`; };
export function holoPintu(warna, kecil = false) {
  const k = kecil ? 0.5 : 1;
  return kanvas(256 * k, 640 * k, (c) => {
    c.scale(k, k);
    const W = 256, H = 640;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(34,211,238,.5)'); g.addColorStop(0.5, rgba(warna, 0.28)); g.addColorStop(1, 'rgba(34,211,238,.45)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(165,243,252,.45)'; c.lineWidth = 2;
    const R = 26, dx = R * 1.5, dy = (R * Math.sqrt(3)) / 2;
    for (let a = 0; a * dx < W + R; a++) for (let b = -1; b * dy * 2 < H + R * 2; b++) {
      const x = a * dx, y = b * dy * 2 + (a % 2 ? dy : 0);
      c.beginPath();
      for (let i = 0; i < 6; i++) { const q = (Math.PI / 3) * i; c.lineTo(x + R * 0.95 * Math.cos(q), y + R * 0.95 * Math.sin(q)); }
      c.closePath(); c.stroke();
    }
    const e = c.createLinearGradient(0, 0, 46, 0);
    e.addColorStop(0, 'rgba(236,254,255,.95)'); e.addColorStop(1, 'rgba(236,254,255,0)');
    c.fillStyle = e; c.fillRect(0, 0, 46, H);
    c.strokeStyle = warna; c.lineWidth = 10; c.globalAlpha = 0.9; c.strokeRect(5, 5, W - 10, H - 10); c.globalAlpha = 1;
    c.fillStyle = 'rgba(236,254,255,.8)';
    for (let i = 0; i < 3; i++) {
      const y = H * 0.5 + (i - 1) * 70, x = W * 0.5;
      c.beginPath(); c.moveTo(x - 30, y - 28); c.lineTo(x + 16, y); c.lineTo(x - 30, y + 28); c.lineTo(x - 16, y); c.closePath(); c.fill();
    }
    c.fillStyle = 'rgba(255,255,255,.1)';
    for (let y = 40; y < H; y += 80) c.fillRect(20, y, W - 40, 6);
  });
}

// Jalur sapuan cahaya yang bergerak menegak di atas skrin hologram.
export function sapuan() {
  const t = kanvas(4, 256, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h);
    s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(0.44, 'rgba(255,255,255,0)'); s.addColorStop(0.5, 'rgba(255,255,255,.55)');
    s.addColorStop(0.56, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = s; g.fillRect(0, 0, w, h);
  });
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Cahaya lembut (halo) di belakang skrin hologram.
export function cahaya() {
  return kanvas(128, 128, (g, t) => {
    const e = g.createRadialGradient(t / 2, t / 2, 0, t / 2, t / 2, t / 2);
    e.addColorStop(0, 'rgba(255,255,255,1)'); e.addColorStop(0.4, 'rgba(255,255,255,.45)'); e.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = e; g.fillRect(0, 0, t, t);
  });
}

// Jalur LED bergerak (laluan lantai ke gerbang). Latar lut sinar; warna daripada bahan.
export function jalurLED(s) {
  return kanvas(Math.max(16, s / 16), s / 2, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(w * 0.1, 0, w * 0.8, h);
    for (let i = 0; i < 4; i++) {
      const y = (i / 4) * h, gr = g.createLinearGradient(0, y, 0, y + h / 4);
      gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(0.7, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,.5)');
      g.fillStyle = gr; g.fillRect(w * 0.1, y, w * 0.8, h / 4);
    }
  });
}

// Papan tanda gaya Bilik Disiplin: latar gelap, bingkai berwarna, jalur bawah pilihan, ikon pilihan.
export function papan(baris, { w = 1024, h = 300, latar = '#13233d', teks = '#ffffff', bingkai = '#38bdf8', jalur = null, ikon = '', saiz = [120, 58], sub = '#cbd5e1' } = {}, kecil = false) {
  const k = kecil ? 0.5 : 1;
  return kanvas(w * k, h * k, (g) => {
    g.scale(k, k);
    g.fillStyle = latar; g.fillRect(0, 0, w, h);
    if (jalur) { g.fillStyle = jalur; g.fillRect(28, h - 28 - h * 0.08, w - 56, h * 0.08); }
    g.strokeStyle = bingkai; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
    let x0 = w / 2, lebar = w * 0.86;
    if (ikon) {
      g.font = `${Math.round(h * 0.42)}px ${FON_EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(ikon, h * 0.46, h * (jalur ? 0.44 : 0.5));
      x0 = h * 0.8 + (w - h * 0.8) / 2; lebar = w - h * 1.0;
    }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const y = baris.length === 1 ? [h * (jalur ? 0.46 : 0.5)] : baris.length === 2 ? [h * 0.38, h * 0.68] : [h * 0.25, h * 0.5, h * 0.76];
    baris.forEach((b, i) => {
      g.fillStyle = baris.length === 3 ? (i === 2 ? sub : teks) : i ? sub : teks;
      let px = saiz[i] || saiz[saiz.length - 1];
      const tebal = baris.length === 3 ? (i === 1 ? 800 : 600) : i ? 600 : 800;
      g.font = `${tebal} ${px}px ${FON}`;
      while (px > 20 && g.measureText(b).width > lebar) { px -= 4; g.font = `${tebal} ${px}px ${FON}`; }
      g.fillText(b, x0, y[i]);
    });
  });
}

// ---------- Portal warp hologram ----------
const rgbaHex = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

// Bulatan di lantai: cincin bertanda, lengkok rune dan cahaya tengah (latar lutsinar, untuk adunan tambah).
export function cincinPortal(warna, s = 512) {
  return kanvas(s, s, (g) => {
    const c = s / 2, u = s / 512;
    const r0 = g.createRadialGradient(c, c, 0, c, c, c);
    r0.addColorStop(0, rgbaHex(warna, 0.55)); r0.addColorStop(0.55, rgbaHex(warna, 0.18)); r0.addColorStop(1, rgbaHex(warna, 0));
    g.fillStyle = r0; g.fillRect(0, 0, s, s);
    g.strokeStyle = '#ffffff'; g.lineCap = 'round';
    const lengkok = (r, w, a) => { g.lineWidth = w * u; g.globalAlpha = a; g.beginPath(); g.arc(c, c, r * u, 0, Math.PI * 2); g.stroke(); };
    lengkok(244, 7, 0.95); lengkok(226, 2, 0.6); lengkok(150, 4, 0.75); lengkok(96, 2, 0.5);
    for (let i = 0; i < 72; i++) {                 // tanda skala
      const a = (i / 72) * Math.PI * 2, p = i % 6 === 0 ? 22 : 10;
      g.lineWidth = (i % 6 === 0 ? 4 : 2) * u; g.globalAlpha = 0.85;
      g.beginPath(); g.moveTo(c + Math.cos(a) * (226 - p) * u, c + Math.sin(a) * (226 - p) * u); g.lineTo(c + Math.cos(a) * 226 * u, c + Math.sin(a) * 226 * u); g.stroke();
    }
    for (let i = 0; i < 6; i++) {                  // lengkok rune
      const a = (i / 6) * Math.PI * 2;
      g.lineWidth = 12 * u; g.globalAlpha = 0.7; g.beginPath(); g.arc(c, c, 188 * u, a + 0.12, a + 0.78); g.stroke();
      g.lineWidth = 3 * u; g.globalAlpha = 0.9; g.beginPath(); g.arc(c, c, 172 * u, a + 0.5, a + 0.98); g.stroke();
    }
    g.globalAlpha = 1;
  });
}

// Pusaran di tengah bulatan (lengan lingkaran).
export function pusaran(warna, s = 256) {
  return kanvas(s, s, (g) => {
    const c = s / 2;
    g.translate(c, c);
    for (let lengan = 0; lengan < 4; lengan++) {
      g.rotate(Math.PI / 2);
      for (let t = 0; t < 1; t += 0.01) {
        const r = t * c * 0.95, a = t * 5.2;
        g.fillStyle = rgbaHex(t < 0.15 ? '#ffffff' : warna, (1 - t) * 0.75);
        g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, (1 - t) * 10 * (s / 256) + 1.5, 0, Math.PI * 2); g.fill();
      }
    }
  });
}

// Dinding silinder hologram: garis imbasan, cahaya di bawah dan nama bilik (diulang 3 kali di sekeliling).
export function silinderNama(baris, warna, { ikon = '', redup = false } = {}, kecil = false) {
  const w = kecil ? 1024 : 2048, h = kecil ? 256 : 512, u = h / 512;
  return kanvas(w, h, (g) => {
    const tegak = g.createLinearGradient(0, 0, 0, h);
    tegak.addColorStop(0, rgbaHex(warna, 0.02)); tegak.addColorStop(0.55, rgbaHex(warna, redup ? 0.08 : 0.14)); tegak.addColorStop(1, rgbaHex(warna, redup ? 0.3 : 0.55));
    g.fillStyle = tegak; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6 * u) { g.fillStyle = rgbaHex('#ffffff', 0.05); g.fillRect(0, y, w, 2 * u); }
    g.fillStyle = rgbaHex('#ffffff', 0.5); g.fillRect(0, h - 8 * u, w, 4 * u); g.fillRect(0, 6 * u, w, 2 * u);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let k = 0; k < 3; k++) {
      const x = (k + 0.5) * (w / 3), lebar = w / 3 - 60 * u;
      let px = 92 * u; g.font = `800 ${px}px ${FON}`;
      while (px > 30 * u && g.measureText(baris[0]).width > lebar - (ikon ? 120 * u : 0)) { px -= 4 * u; g.font = `800 ${px}px ${FON}`; }
      const lebarNama = g.measureText(baris[0]).width, anjak = ikon ? 55 * u : 0;
      g.shadowColor = warna; g.shadowBlur = 24 * u; g.fillStyle = '#ffffff';
      g.fillText(baris[0], x + anjak, h * 0.42);
      if (ikon) { g.font = `${Math.round(84 * u)}px ${FON_EMOJI}`; g.fillText(ikon, x + anjak - lebarNama / 2 - 60 * u, h * 0.42); }
      if (baris[1]) { g.font = `600 ${Math.round(50 * u)}px ${FON}`; g.fillStyle = redup ? '#cbd5e1' : '#e0f2fe'; g.shadowBlur = 12 * u; g.fillText(baris[1], x, h * 0.62); }
      g.shadowBlur = 0;
    }
  }, { ulang: [1, 1] });
}

// Garis imbasan untuk hologram penyambut.
export function imbasan() {
  return kanvas(8, 64, (g, w, h) => {
    for (let y = 0; y < h; y++) { g.fillStyle = y % 4 < 2 ? 'rgbaHex(255,255,255,.95)' : 'rgbaHex(255,255,255,.35)'; g.fillRect(0, y, w, 1); }
  }, { ulang: [1, 6] });
}

// Ikon kunci + "Akses terhad" (dilukis sebagai bentuk, bukan emoji).
export function kunci(s) {
  return kanvas(s, s, (g) => {
    const u = s / 256;
    g.fillStyle = 'rgbaHex(40,4,8,.72)'; g.beginPath(); g.arc(128 * u, 100 * u, 84 * u, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#fecaca'; g.lineWidth = 12 * u;
    g.beginPath(); g.arc(128 * u, 88 * u, 26 * u, Math.PI, 0); g.lineTo(154 * u, 104 * u); g.moveTo(102 * u, 104 * u); g.lineTo(102 * u, 88 * u); g.stroke();
    g.fillStyle = '#ef4444'; g.fillRect(88 * u, 100 * u, 80 * u, 58 * u);
    g.fillStyle = '#450a0a'; g.beginPath(); g.arc(128 * u, 124 * u, 9 * u, 0, Math.PI * 2); g.fill(); g.fillRect(124 * u, 126 * u, 8 * u, 18 * u);
    g.fillStyle = '#fee2e2'; g.font = `800 ${30 * u}px ${FON}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Akses terhad', 128 * u, 218 * u);
  });
}

// Panel tertutup "Akan datang": pintu gelangsar kelabu dengan jalur amaran.
export function panelTutup(s) {
  return kanvas(s / 2, s * 0.68, (g, w, h) => {
    g.fillStyle = '#cbd5e1'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#94a3b8'; g.lineWidth = w / 64;
    for (let y = h * 0.1; y < h; y += h * 0.1) { g.beginPath(); g.moveTo(w * 0.06, y); g.lineTo(w * 0.94, y); g.stroke(); }
    g.save(); g.beginPath(); g.rect(0, h * 0.44, w, h * 0.08); g.clip();
    g.fillStyle = '#1e293b'; g.fillRect(0, h * 0.44, w, h * 0.08);
    g.fillStyle = '#f59e0b';
    for (let i = -h; i < w + h; i += w / 5) { g.beginPath(); g.moveTo(i, h * 0.52); g.lineTo(i + w / 10, h * 0.52); g.lineTo(i + w / 10 + h * 0.08, h * 0.44); g.lineTo(i + h * 0.08, h * 0.44); g.fill(); }
    g.restore();
    g.fillStyle = '#13233d'; g.font = `800 ${w * 0.13}px ${FON}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Akan datang', w / 2, h * 0.32, w * 0.9);
  });
}
