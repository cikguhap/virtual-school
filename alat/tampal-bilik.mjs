// Pautan induk Sekolah Maya: tampal satu repo bilik supaya semua pengguna bermula di lobi.
//
//   node alat/tampal-bilik.mjs <pbs|erph|disiplin|matematik-t4|matematik-t5> <folder repo>
//
// Untuk setiap bilik:
//  - salin bilik/pengawal.js (dan bilik/identiti-bilik.js bagi PBS, e-RPH, Disiplin) ke repo;
//  - <script src="pengawal.js" data-bilik=... data-sorok=...> dimasukkan sebaik selepas <head>;
//  - <link rel="manifest"> dibuang (aplikasi dipasang dari lobi sahaja), butang pasang lama disembunyikan;
//  - Matematik: butang "Log keluar" di sebelah butang Sekolah Maya;
//  - versi index.html dan VERSI sw.js dinaikkan, pengawal.js ditambah ke senarai cache sw.js.
// Selamat diulang: repo yang sudah ditampal tidak diubah. Gagal (tanpa menulis) jika anchor tidak ditemui tepat sekali.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AKAR = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const KELUAR_T4 = '<button class="p-tb p-press" id="keluarBtn" type="button" onclick="SekolahMaya.keluar()" aria-label="Log keluar dari Sekolah Maya" title="Log keluar dari semua bilik">🔒 <span class="tl">Log keluar</span></button>\n    ';
const KELUAR_T5 = '<button type="button" class="icon-btn" id="keluarBtn" onclick="SekolahMaya.keluar()" aria-label="Log keluar dari Sekolah Maya" title="Log keluar dari semua bilik" style="display:inline-flex;align-items:center;gap:4px"><span aria-hidden="true">🔒</span> Log keluar</button>\n      ';

const BILIK = {
  pbs: { identiti: true, sorok: '#pasang', versi: [['0.9.11 \\xB7 log masuk sekali', '0.9.12 \\xB7 log masuk di lobi']], sw: ['bilik-pbs-0.9.11', 'bilik-pbs-0.9.12'], senarai: 'WAJIB' },
  erph: { identiti: true, sorok: '#pasangBlok', versi: [['Versi 1.14<', 'Versi 1.15<']], sw: ['erph-1.14', 'erph-1.15'], senarai: 'FAIL' },
  disiplin: { identiti: true, sorok: '#pasangBlok', versi: [['Versi 0.8<', 'Versi 0.9<']], sw: ['disiplin-0.8', 'disiplin-0.9'], senarai: 'FAIL' },
  'matematik-t4': {
    sorok: '#hapPasang', meta: 't4-lobi-1', sw: ['t4-pwa-9-hub', 't4-pwa-10-lobi'], senarai: 'WAJIB',
    keluar: [KELUAR_T4, '<button class="p-tb p-press" id="pNight" type="button"></button>'],
    tambahan: [{ fail: 'dashboard.html', sorok: '#pasangBtn,#pasangBtn2' }],
  },
  'matematik-t5': {
    meta: 't5-lobi-1', sw: ['modul-t5-v3.1-2026-11-21-hub', 'modul-t5-v3.2-2026-12-09-lobi'], senarai: 'PILIHAN',
    keluar: [KELUAR_T5, '<button type="button" class="icon-btn" id="setBtn">'],
  },
};

const [id, repo] = process.argv.slice(2);
const k = BILIK[id];
if (!k || !repo) { console.error('Guna: node alat/tampal-bilik.mjs <' + Object.keys(BILIK).join('|') + '> <folder repo>'); process.exit(1); }

const gagal = (m) => { console.error('GAGAL: ' + m); process.exit(1); };
const sekali = (teks, anchor, nama) => { const n = teks.split(anchor).length - 1; if (n !== 1) gagal(`${nama}: "${anchor.slice(0, 60)}" ditemui ${n} kali (jangkaan 1)`); };

function tampalHtml(html, sorok, nama) {
  const tag = `<script src="pengawal.js" data-bilik="${id}"${sorok ? ` data-sorok="${sorok}"` : ''}></script>`;
  const head = html.match(/<head[^>]*>/i);
  if (!head) gagal(nama + ': tiada <head>');
  html = html.replace(head[0], () => head[0] + '\n' + tag);
  // Hanya dalam <head> utama (modul Matematik mengandungi dokumen bab terbenam yang ada <head> sendiri)
  const hujung = html.indexOf('</head>');
  if (hujung < 0) gagal(nama + ': tiada </head>');
  let kepala = html.slice(0, hujung);
  const manifest = kepala.match(/[ \t]*<link rel="manifest"[^>]*>\r?\n?/g) || [];
  for (const m of manifest) kepala = kepala.replace(m, '');
  html = kepala + html.slice(hujung);
  console.log(`${nama}: pengawal dimasukkan, ${manifest.length} manifest dibuang`);
  return html;
}

const fIndex = path.join(repo, 'index.html'), fSw = path.join(repo, 'sw.js');
let html = fs.readFileSync(fIndex, 'utf8');
if (html.includes('src="pengawal.js"')) { console.log('Sudah ditampal. Tiada perubahan.'); process.exit(0); }
let sw = fs.readFileSync(fSw, 'utf8');
const lain = (k.tambahan || []).map((t) => ({ ...t, laluan: path.join(repo, t.fail), html: fs.readFileSync(path.join(repo, t.fail), 'utf8') }));

// Semua semakan dahulu, kemudian tulis
html = tampalHtml(html, k.sorok, 'index.html');
for (const t of lain) t.html = tampalHtml(t.html, t.sorok, t.fail);
for (const [lama, baru] of k.versi || []) { if (!html.includes(lama)) gagal('versi index.html: tiada ' + lama); html = html.split(lama).join(baru); }
if (k.meta) html = html.replace(/(<meta charset[^>]*>)/i, (m) => `${m}\n<meta name="versi-sekolah-maya" content="${k.meta}">`);
if (k.keluar) { sekali(html, k.keluar[1], 'anchor log keluar'); html = html.replace(k.keluar[1], () => k.keluar[0] + k.keluar[1]); }

sekali(sw, `'${k.sw[0]}'`, 'VERSI sw.js');
sw = sw.replace(`'${k.sw[0]}'`, `'${k.sw[1]}'`);
if (k.senarai) {
  const m = sw.match(new RegExp(`(${k.senarai}\\s*=\\s*\\[)`));
  if (!m) gagal(`senarai ${k.senarai} tiada dalam sw.js`);
  const awalan = /^\s*'\.\//.test(sw.slice(m.index + m[1].length)) ? './' : '';
  sw = sw.replace(m[1], `${m[1]}'${awalan}pengawal.js', `);
}

fs.writeFileSync(fIndex, html);
fs.writeFileSync(fSw, sw);
for (const t of lain) fs.writeFileSync(t.laluan, t.html);
fs.copyFileSync(path.join(AKAR, 'bilik', 'pengawal.js'), path.join(repo, 'pengawal.js'));
if (k.identiti) fs.copyFileSync(path.join(AKAR, 'bilik', 'identiti-bilik.js'), path.join(repo, 'identiti-bilik.js'));
console.log(`Ditampal ${id}: VERSI sw.js ${k.sw[0]} -> ${k.sw[1]}`);
