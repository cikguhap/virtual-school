// Menambah pintu keluar "Ke Sekolah Maya" pada bilik e-RPH atau Disiplin dengan menyunting terus
// index.html yang diterbitkan (tiada src untuk versi ini). Tampalan kecil sahaja:
//   1. papan tanda KELUAR di atas bukaan hadapan ruang tamu;
//   2. __<bilik>.keluarJalan() mendedahkan animasi berjalan keluar sedia ada (sama seperti Log keluar, tanpa log keluar);
//   3. butang "Keluar ke Sekolah Maya (E)" + tirai + skrip kecil sebelum </body>;
//   4. naikkan versi (kaki kad log masuk dan VERSI sw.js).
//
//   node alat/tampal-pintu-hub.mjs <erph|disiplin> <folder salinan laman> <versi baharu, cth 1.13>
//
// Gagal tanpa menulis apa-apa jika mana-mana teks sasaran tidak ditemui dengan bilangan yang dijangka.
import fs from 'node:fs';
import path from 'node:path';

const [bilik, folder, versiBaru] = process.argv.slice(2);
if (!bilik || !folder || !versiBaru) { console.error('Guna: node alat/tampal-pintu-hub.mjs <erph|disiplin> <folder> <versi>'); process.exit(1); }
const HUB = `https://cikguhap.github.io/virtual-school/?jam=1&dari=${bilik}`;
const fIndex = path.join(folder, 'index.html'), fSw = path.join(folder, 'sw.js');
let html = fs.readFileSync(fIndex, 'utf8');
let sw = fs.readFileSync(fSw, 'utf8');
if (html.includes('id="btnKeHub"')) { console.log('Sudah ditampal. Tiada perubahan.'); process.exit(0); }

function ganti(teks, cari, baru, jangka = 1) {
  const n = teks.split(cari).length - 1;
  if (n !== jangka) throw new Error(`teks sasaran ditemui ${n} kali (jangkaan ${jangka}): ${cari.slice(0, 70)}`);
  return teks.split(cari).join(baru);
}

try {
  // 1. Papan tanda: sejurus selepas papan "Selamat datang" ruang tamu (koordinat setempat bilik; hadapan z = +d/2).
  // Nama fungsi dimampatkan berbeza antara bilik: kenal pasti daripada corak papan "Selamat datang".
  const papan = /(\w+)\(\["Selamat datang ke","[^"]+"\],\{w:1024,h:320,saiz:\[70,84\]\}\);(\w+)\((\w+),3\.2,1,(\w+)\(\w+,\.35\),0,2\.5,-4\.965\),(\w+)\(/;
  const m = html.match(papan);
  if (!m) throw new Error('papan "Selamat datang" ruang tamu tidak ditemui');
  const [, gs, nn, g, ar, ot] = m;
  const ujung = m[0].slice(0, -(ot.length + 1));
  html = ganti(html, ujung, ujung + `${nn}(${g},1.2,.36,${ar}(${gs}(["KELUAR","Ke Sekolah Maya"],{latar:"#052e16",bingkai:"#4ade80",saiz:[130,64]}),.55),0,2.25,4.85,Math.PI),`
    + `${ot}(${g},.07,2.45,.07,"#4ade80",-.95,1.22,4.85),${ot}(${g},.07,2.45,.07,"#4ade80",.95,1.22,4.85),${ot}(${g},1.97,.07,.07,"#4ade80",0,2.45,4.85),`);

  // 2. Dedahkan animasi berjalan keluar sedia ada (fungsi yang dipanggil oleh butang Log keluar).
  const keluar = html.match(/async function (\w+)\(\)\{if\(!\w+\|\|\w+!=="main"\)return;\w+\(\),\w+="keluar"/);
  if (!keluar) throw new Error('fungsi berjalan keluar tidak ditemui');
  const objUji = html.match(/window\.(__\w+)=\{(?=[^}]{0,120}kawasan:\(\)=>)/);
  if (!objUji) throw new Error('objek ujian window.__<bilik> tidak ditemui');
  html = ganti(html, objUji[0], `window.${objUji[1]}={keluarJalan:()=>${keluar[1]}(),`);

  // 3. Butang, tirai, gaya dan skrip.
  html = ganti(html, '<nav id="bawah"', `<button id="btnKeHub" class="btn utama" type="button" hidden>Keluar ke Sekolah Maya <small>(E)</small></button>
<div id="tiraiHub" hidden><p>Ke Sekolah Maya…</p></div>
<nav id="bawah"`);
  html = ganti(html, '</head>', `<style>
#btnKeHub{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(140px + env(safe-area-inset-bottom,0px));z-index:12;display:flex;flex-direction:column;align-items:center;line-height:1.2;padding:10px 18px}
@media (pointer:coarse){#btnKeHub{bottom:calc(235px + env(safe-area-inset-bottom,0px))}}
#btnKeHub small{font-weight:500;opacity:.75;font-size:11px}
#btnKeHub[hidden],#tiraiHub[hidden]{display:none}
#tiraiHub{position:fixed;inset:0;z-index:60;background:#04121c;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .5s}
#tiraiHub.nampak{opacity:1}
#tiraiHub p{color:#5ef3ff;font:600 18px system-ui,sans-serif;letter-spacing:.04em}
</style>
</head>`);
  html = ganti(html, '</body>', `<script>
/* Pintu keluar ke Sekolah Maya: berjalan keluar bukaan hadapan ruang tamu, kemudian buka jam di hub. Sesi kekal (sessionStorage). */
(function () {
  var HUB = ${JSON.stringify(HUB)};
  var uji = function () { return window[${JSON.stringify(objUji[1])}]; };
  var b = document.getElementById('btnKeHub'), t = document.getElementById('tiraiHub'), sibuk = false;
  function dekat() {
    var e = uji(); if (!e || sibuk) return false;
    try { if (e.mod() !== 'main' || e.kawasan() !== 'tamu') return false; var p = e.pos(); return !!p && Math.abs(p.x) < 1.6 && p.z > 3.9; } catch (x) { return false; }
  }
  setInterval(function () { var d = dekat(); if (b.hidden === d) b.hidden = !d; }, 150);
  async function pergi() {
    if (sibuk || !dekat()) return; sibuk = true; b.hidden = true;
    try { await uji().keluarJalan(); } catch (x) { /* teruskan */ }
    t.hidden = false; requestAnimationFrame(function () { t.classList.add('nampak'); });
    setTimeout(function () { location.assign(HUB); }, 650);
  }
  b.addEventListener('click', pergi);
  addEventListener('keydown', function (e) {
    if ((e.key === 'e' || e.key === 'E') && !e.repeat && !b.hidden && !(e.target && e.target.closest && e.target.closest('input, textarea'))) { e.preventDefault(); pergi(); }
  });
  addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
  window.__keHub = pergi;
})();
</script>
</body>`);

  // 4. Versi.
  const kaki = html.match(/<span class="versi">Versi ([\d.]+)<\/span>/g) || [];
  if (!kaki.length) throw new Error('label versi kaki tidak ditemui');
  html = html.replace(/<span class="versi">Versi [\d.]+<\/span>/g, `<span class="versi">Versi ${versiBaru}</span>`);
  const v = sw.match(/(VERSI\s*=\s*')([a-z]+-)([\d.]+)(')/);
  if (!v) throw new Error('VERSI sw.js tidak ditemui');
  sw = ganti(sw, v[0], v[1] + v[2] + versiBaru + v[4]);
  console.log(`Ditampal ${bilik}: fungsi keluar ${keluar[1]}, objek ${objUji[1]}, kaki ${kaki.length}x -> ${versiBaru}, sw ${v[2]}${v[3]} -> ${v[2]}${versiBaru}`);
} catch (e) { console.error('GAGAL: ' + e.message + '\nTiada fail ditulis.'); process.exit(1); }

fs.writeFileSync(fIndex, html);
fs.writeFileSync(fSw, sw);
