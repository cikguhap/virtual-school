// Sekolah Maya 2.2: tampal repo bilik PBS / e-RPH / Disiplin (yang sudah ditampal 2.0 oleh tampal-bilik.mjs).
//
//   node alat/tampal-bilik-22.mjs <pbs|erph|disiplin> <folder repo>
//
//  - salin bilik/pengawal.js, identiti-bilik.js, watak-bilik.js dan jam-bilik.js ke repo;
//  - <script src="watak-bilik.js"> dan <script src="jam-bilik.js"> dimasukkan selepas identiti-bilik.js;
//  - Disiplin: semua kawasan boleh dijelajah (Bilik Guru Disiplin tidak lagi dikunci untuk pengawas);
//  - versi index.html dan VERSI sw.js dinaikkan, fail baharu ditambah ke senarai cache sw.js.
// Selamat diulang: fail skrip sentiasa disalin semula; index.html/sw.js yang sudah ditampal 2.2 tidak diubah.
// Gagal (tanpa menulis) jika anchor tidak ditemui tepat bilangan yang dijangka.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AKAR = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const BILIK = {
  pbs: {
    kunci: 'upp_watak', format: 'pbs', keluar: '#btnLogKeluar',
    versi: [['0.9.12 \\xB7 log masuk di lobi', '0.9.13 \\xB7 Sekolah Maya 2.2', 1]], sw: ['bilik-pbs-0.9.12', 'bilik-pbs-0.9.13'], senarai: 'WAJIB',
  },
  erph: {
    kunci: 'erph_watak', format: 'erph', keluar: '#keluar2',
    versi: [['Versi 1.15<', 'Versi 1.16<', 2]], sw: ['erph-1.15', 'erph-1.16'], senarai: 'FAIL',
  },
  disiplin: {
    kunci: 'disiplin_watak', format: 'erph', keluar: '#keluar2',
    versi: [['Versi 0.9<', 'Versi 0.10<', 2]], sw: ['disiplin-0.9', 'disiplin-0.10'], senarai: 'FAIL',
    // Semua bahagian bilik boleh dimasuki dan dijelajah; had hanya pada skrin, rak dan pautan (pelayan + jam-bilik.js)
    kod: [
      ['function Mr(i){return i==="disiplin"&&window.__peranan==="pengawas"}', 'function Mr(i){return!1}'],
      ['function Ui(i,n){if(window.__peranan==="pengawas"){', 'function Ui(i,n){if(!1){'],
    ],
  },
};
const SKRIP = ['pengawal.js', 'identiti-bilik.js', 'watak-bilik.js', 'jam-bilik.js'];

const [id, repo] = process.argv.slice(2);
const k = BILIK[id];
if (!k || !repo) { console.error('Guna: node alat/tampal-bilik-22.mjs <' + Object.keys(BILIK).join('|') + '> <folder repo>'); process.exit(1); }
const gagal = (m) => { console.error('GAGAL: ' + m); process.exit(1); };
const kira = (teks, a) => teks.split(a).length - 1;

const fIndex = path.join(repo, 'index.html'), fSw = path.join(repo, 'sw.js');
let html = fs.readFileSync(fIndex, 'utf8'), sw = fs.readFileSync(fSw, 'utf8');
const sudah = html.includes('src="watak-bilik.js"');

if (!sudah) {
  const tagI = html.match(/<script src="identiti-bilik\.js"[^>]*><\/script>/g) || [];
  if (tagI.length !== 1) gagal('tag identiti-bilik.js ditemui ' + tagI.length + ' kali (jalankan tampal-bilik.mjs dahulu)');
  const tambah = `\n<script src="watak-bilik.js" data-kunci="${k.kunci}" data-format="${k.format}"></script>` +
    `\n<script src="jam-bilik.js" data-bilik="${id}" data-keluar="${k.keluar}"></script>`;
  html = html.replace(tagI[0], () => tagI[0] + tambah);
  for (const [lama, baru, n] of k.versi) { if (kira(html, lama) !== n) gagal(`versi index.html: "${lama}" ditemui ${kira(html, lama)} kali (jangkaan ${n})`); html = html.split(lama).join(baru); }
  for (const [lama, baru] of k.kod || []) { if (kira(html, lama) !== 1) gagal(`kod bilik: "${lama.slice(0, 60)}" ditemui ${kira(html, lama)} kali (jangkaan 1)`); html = html.replace(lama, () => baru); }

  if (kira(sw, `'${k.sw[0]}'`) !== 1) gagal('VERSI sw.js: tiada ' + k.sw[0]);
  sw = sw.replace(`'${k.sw[0]}'`, `'${k.sw[1]}'`);
  const m = sw.match(new RegExp(`(${k.senarai}\\s*=\\s*\\[)`));
  if (!m) gagal(`senarai ${k.senarai} tiada dalam sw.js`);
  sw = sw.replace(m[1], `${m[1]}'watak-bilik.js', 'jam-bilik.js', `);
  fs.writeFileSync(fIndex, html);
  fs.writeFileSync(fSw, sw);
  console.log(`Ditampal ${id}: VERSI sw.js ${k.sw[0]} -> ${k.sw[1]}`);
} else console.log(`${id}: index.html sudah ditampal 2.2 (tidak diubah)`);

for (const f of SKRIP) fs.copyFileSync(path.join(AKAR, 'bilik', f), path.join(repo, f));
console.log(`${id}: ${SKRIP.join(', ')} disalin`);
