// Menambah pautan "Sekolah Maya" pada bar atas muka depan modul Matematik T4/T5 (shell sahaja;
// kandungan bab tidak disentuh) dan menaikkan VERSI service worker supaya peranti menerima kemas kini.
//
//   node alat/tampal-matematik.mjs <folder repo Modul-Offline-Math-Tingkatan-4 atau -5>
//
// Selamat diulang: jika pautan sudah ada, tiada apa-apa diubah. Gagal jika anchor tidak ditemui tepat sekali.
import fs from 'node:fs';
import path from 'node:path';

const HUB = 'https://cikguhap.github.io/virtual-school/?jam=1&amp;dari=matematik';
const LABEL = 'aria-label="Keluar ke Sekolah Maya (pilih bilik lain)" title="Keluar ke Sekolah Maya"';
// Dua rupa antara muka: Pulau Matematik (T4, bar #pTop) dan shell klasik (T5, bar .tools).
const RUPA = [
  { nama: 'Pulau Matematik (bar #pTop)', anchor: '<button class="p-tb p-press" id="pNight" type="button"></button>',
    pautan: `<a class="p-tb p-press" id="hubBtn" href="${HUB}" ${LABEL} style="text-decoration:none">🏫 <span class="tl">Sekolah Maya</span></a>\n    ` },
  { nama: 'shell klasik (bar .tools)', anchor: '<button type="button" class="icon-btn" id="setBtn">',
    pautan: `<a class="icon-btn" id="hubBtn" href="${HUB}" ${LABEL} style="display:inline-flex;align-items:center;gap:4px;text-decoration:none;color:inherit"><span aria-hidden="true">🏫</span> Sekolah Maya</a>\n      ` },
];

const repo = process.argv[2];
if (!repo) { console.error('Guna: node alat/tampal-matematik.mjs <folder repo>'); process.exit(1); }
const fIndex = path.join(repo, 'index.html'), fSw = path.join(repo, 'sw.js');

let html = fs.readFileSync(fIndex, 'utf8');
if (html.includes('id="hubBtn"')) { console.log('Sudah ditampal. Tiada perubahan.'); process.exit(0); }
const rupa = RUPA.find((x) => html.includes(x.anchor));
if (!rupa) { console.error('GAGAL: tiada anchor dikenali. Struktur antara muka mungkin berubah.'); process.exit(1); }
const n = html.split(rupa.anchor).length - 1;
if (n !== 1) { console.error(`GAGAL: anchor ${rupa.nama} ditemui ${n} kali (jangkaan 1).`); process.exit(1); }
html = html.replace(rupa.anchor, () => rupa.pautan + rupa.anchor);
console.log('Rupa: ' + rupa.nama);

let sw = fs.readFileSync(fSw, 'utf8');
const m = sw.match(/(VERSI\s*=\s*')([^']+)(')/);
if (!m) { console.error('GAGAL: VERSI tidak ditemui dalam sw.js'); process.exit(1); }
const baru = m[2] + '-hub';
sw = sw.replace(m[0], m[1] + baru + m[3]);

fs.writeFileSync(fIndex, html);
fs.writeFileSync(fSw, sw);
console.log(`Ditampal: ${fIndex}\nVERSI sw.js: ${m[2]} -> ${baru}`);
