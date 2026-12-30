// Virtual School baharu: lima tema lobi, avatar mengikut peranan, enam gerbang, replika tengah, e-HAP dan kamera orang ketiga.
// Log masuk, bunyi, muzik, joystick dan panel dikongsi dengan lobi asal (../../src).
import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GAYA, gayaTersimpan, simpanGaya, pilihGaya } from './gaya.js';
import { buatEhap } from './ehap.js';
import { kesan } from './kesan.js';
import { TARI, LUCU } from './tari.js';
import { buatRakan } from './rakan.js';
import { buatPelajar } from './pelajar.js';
import { buatTapak } from './tapak.js';
import { sediaPasang } from '../../src/pasang.js';
import { avatarModular, LAJU_JALAN, LAJU_LARI, HAD_JALAN } from './avatar.js';
import { wataktersimpan, pemilihWatak, kongsiWatak } from './watak.js';
import { buatKawalan } from '../../src/kawalan.js';
import { buatUI } from '../../src/ui.js';
import { bunyi, NAMA_MOD, IKON_MOD } from '../../src/bunyi.js';
import { lagu } from './lagu.js';
import { semakSesi, logKeluar } from '../../src/auth.js';

const JALAN = LAJU_JALAN, LARI = LAJU_LARI, PICU = 1.0, LEPAS = 1.6, BADAN = 0.27;
const TELEFON = matchMedia('(pointer: coarse)').matches, TENANG = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (i) => document.getElementById(i), sudutKecil = (a) => Math.atan2(Math.sin(a), Math.cos(a)), lembut = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-dt * k));
const baca = (s, k) => { try { return JSON.parse(s.getItem(k)); } catch { return null; } }, tulis = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); } catch { /* storan disekat */ } };

export async function mula(sesi, kemajuan = () => {}) {
  const { semua: bilik, profil } = sesi;
  try { localStorage.removeItem('sekolah-maya-pilih'); } catch { /* storan disekat */ }

  // ---------- Pelukis dan tahap kualiti automatik (3 tertinggi, 0 paling ringan) ----------
  const ingatTahap = baca(localStorage, 'virtual-school-tahap');
  let tahap = ingatTahap?.v === 2 && Date.now() - ingatTahap.m < 7 * 864e5 ? T.MathUtils.clamp(ingatTahap.t | 0, 0, 3) : TELEFON ? 2 : 3;
  // Gaya lobi: ditanya sekali sahaja, kemudian boleh ditukar dengan butang Gaya
  const perlahan = () => tahap < 2 || (navigator.deviceMemory || 8) <= 3;
  let gaya = gayaTersimpan(); if (!gaya) { gaya = await pilihGaya({ ringan: perlahan() }); simpanGaya(gaya.id); }
  document.body.dataset.gaya = gaya.id;
  const R = new T.WebGLRenderer({ antialias: tahap < 2 || TELEFON, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping;
  const kanvas = R.domElement; document.body.prepend(kanvas);
  const s = new T.Scene(), kamera = new T.PerspectiveCamera(55, 1, 0.08, 1200); kamera.layers.enable(1);
  const komposer = new EffectComposer(R, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }));
  const silau = new UnrealBloomPass(new T.Vector2(256, 256), 0.3, 0.6, 1), bingkaiGelap = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, k: { value: 0.2 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'uniform sampler2D tDiffuse;uniform float k;varying vec2 u;void main(){vec4 c=texture2D(tDiffuse,u);vec2 d=u-.5;c.rgb*=1.-k*smoothstep(.12,.55,dot(d,d)*1.6);gl_FragColor=c;}' });
  [new RenderPass(s, kamera), silau, bingkaiGelap, new OutputPass()].forEach((p) => komposer.addPass(p));

  // ---------- Dunia dan avatar ----------
  const kunciWatak = `virtual-school-watak:${profil.id || 'tetamu'}`;
  let { pilihan, baharu } = wataktersimpan(kunciWatak, profil.peranan);
  let siapKira = 0; const siap1 = (p, teks) => p.then((v) => { kemajuan(0.1 + ++siapKira * 0.27, teks); return v; });
  const orang = new T.Group(); s.add(orang); const badan = {};
  const muatBadan = (k) => (badan[k] ??= avatarModular(k));
  async function sediaAvatar(p) { const a = await muatBadan(p.k); if (await a.pakai([p.kepala, p.baju], undefined, p.wajah) === false) return null; a.kulit(p.kulit); return a; }
  const [dunia, awal] = await Promise.all([siap1(gaya.muat().then((bina) => bina(s, bilik, { R, ringan: TELEFON || tahap < 2 })), 'Menyediakan avatar…'), siap1(sediaAvatar(pilihan), `Membina ${gaya.nama}…`)]);
  let av = awal; orang.add(av.objek);
  silau.strength = dunia.bloom[0]; silau.radius = dunia.bloom[1]; silau.threshold = dunia.bloom[2]; bingkaiGelap.uniforms.k.value = dunia.cat; R.toneMappingExposure = dunia.dedahan;
  // Cahaya muka: mengikut avatar dari arah kamera
  const isi = new T.SpotLight(dunia.isi[0], dunia.isi[1], 14, 0.34, 0.95, 0); s.add(isi, isi.target);
  const bayang = new T.Mesh(new T.CircleGeometry(0.42, 32), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){gl_FragColor=vec4(0.,0.,0.,.5*(1.-smoothstep(.1,.5,length(u))));}' }));
  bayang.rotation.x = -Math.PI / 2; bayang.renderOrder = 3; s.add(bayang);
  // Cermin laut: avatar tidak pernah kelihatan di dalamnya dan ia dikemas kini selang satu bingkai
  if (dunia.laut) { const asal = dunia.laut.onBeforeRender; let n = 0; dunia.laut.onBeforeRender = function (...a) { if (n++ % 2 && n > 4) return; const v = orang.visible; orang.visible = false; asal.apply(this, a); orang.visible = v; }; }
  const ehap = buatEhap(s, { tema: dunia.ehap, pusat: dunia.meja, profil, versi: document.querySelector('meta[name="versi"]')?.content, tenang: TENANG, bilaBuka() { window.SekolahMaya?.sembang?.tutup?.(); laju = 0; kawalan.set_semula(); setMod('ehap'); }, bilaTutup() { if (mod === 'ehap') setMod('jalan'); } });
  dunia.halangan.push(ehap.halangan);
  const gerak = []; s.traverse((o) => o.userData.gerak && gerak.push([o, o.userData.gerak]));

  function saiz() {
    const n = Math.min(devicePixelRatio, [0.75, 1, 1.25, 1.5][tahap]);
    R.setPixelRatio(n); R.setSize(innerWidth, innerHeight, false); if (tahap > 1) { komposer.setPixelRatio(n); komposer.setSize(innerWidth, innerHeight); }
    kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix();
  }
  function gunaTahap() {
    dunia.pantulan.visible = tahap > 2; if (dunia.laut) { dunia.laut.visible = tahap > 1; dunia.lautRingan.visible = tahap < 2; }
    dunia.lampuKecil.forEach((l, i) => { l.visible = tahap > 2 || (tahap > 0 && i < 4); }); const m = dunia.matahari.shadow, z = tahap > 1 ? 2048 : 1024;
    if (m.mapSize.x !== z) { m.mapSize.set(z, z); m.map?.dispose(); m.map = null; }
    dunia.alam?.tahap(tahap); R.shadowMap.autoUpdate = tahap > 0; R.shadowMap.needsUpdate = true; saiz();
  }
  addEventListener('resize', saiz); gunaTahap();

  // ---------- Keadaan pemain ----------
  let destinasi = null, tutupPeta = () => {}; let mod = 'jalan', laju = 0, belok = 0, kerusi = null, gerbang = null, gerbangLepas = null, larian = false, shift = false, langkah = 0, dekatMeja = false, lompatN = 0; const namaProfil = () => (profil.nama || profil.id || '').split(/\s+/).slice(0, 2).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  const setMod = (m) => { mod = m; document.body.dataset.mod = m; if (m !== 'jalan') { henti(); destinasi = null; } if (m !== 'jalan' && m !== 'duduk') tutupPeta(); };
  const dariId = new URLSearchParams(location.search).get('dari'), asal = dunia.pintu.find((p) => p.bilik.id === dariId), simpan = baca(sessionStorage, 'virtual-school-kedudukan');
  // Lantai dan perabot berbeza mengikut tema: kedudukan daripada tema lain, di luar lantai atau dalam halangan diabaikan
  const sah = (p) => { const o = { x: p.x, z: p.z }; dunia.batas(o); return o.x === p.x && o.z === p.z && dunia.halangan.every((h) => Math.hypot(p.x - h.x, p.z - h.z) >= h.r + BADAN - 0.01); };
  if (asal) av.letak(asal.x * 0.62, 1 + (asal.z - 1) * 0.62, Math.PI - asal.a); else if (simpan && simpan.gaya === gaya.id) { const g = dunia.pintu.find((p) => Math.hypot(simpan.x - p.x, simpan.z - p.z) < LEPAS); if (g) av.letak(g.x * 0.62, 1 + (g.z - 1) * 0.62, Math.PI - g.a); else if (sah(simpan)) av.letak(simpan.x, simpan.z, simpan.ry); else av.letak(dunia.mula.x, dunia.mula.z, dunia.mula.ry); } else av.letak(dunia.mula.x, dunia.mula.z, dunia.mula.ry);
  const K = { yaw: av.R.ry + Math.PI, pitch: 0.16, zum: 1, seret: -9e9 };
  const kawalan = buatKawalan();
  let batalPanel = null;
  const ui = buatUI(profil.peranan, () => { kawalan.set_semula(); const f = batalPanel; batalPanel = null; f?.(); });
  let toastT = 0; const maklum = (t) => { el('toast').textContent = t; el('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el('toast').hidden = true; }, 2600); };
  const tunggu = (ms) => new Promise((f) => setTimeout(f, ms));
  addEventListener('pagehide', () => { const r = kerusi ? kerusi.keluar : av.R; tulis(sessionStorage, 'virtual-school-kedudukan', { x: r.x, z: r.z, ry: av.R.ry, gaya: gaya.id }); });

  // ---------- Tarian dan silat ----------
  let rawakAkhir = '', isyaratT = 0; const tandaTari = () => el('tari-senarai').querySelectorAll('[data-id]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === av.R.tari)));
  const panelTari = (ya) => { el('tari').hidden = !ya; el('a-tari').setAttribute('aria-expanded', String(ya)); if (ya) el('tari-tutup').focus({ preventScroll: true }); };
  /** Mula menari; kamera beralih perlahan ke hadapan avatar. Berjalan, melompat atau duduk menghentikannya. */
  function tari(id) {
    if (mod !== 'jalan' || av.R.aksi) return; if (av.R.tari === id) return henti(); panelTari(false);
    if (id === 'rawak') { const c = Object.keys(LUCU).filter((k) => k !== rawakAkhir); id = rawakAkhir = c[Math.floor(Math.random() * c.length)]; maklum(`${LUCU[id]}!`); }
    kawalan.set_semula(); laju = 0; if (!av.R.tari) K.tuju = av.R.ry + 0.5; av.R.tari = id; tandaTari(); clearTimeout(isyaratT); if (id === 'lambai' || id === 'tepuk') isyaratT = setTimeout(() => { if (av.R.tari === id) henti(); }, 2600); bunyi.pilih();
  }
  function henti() {
    if (!el('tari').hidden) panelTari(false); if (!av.R.tari) return; av.R.tari = null; K.tuju = null; tandaTari();
  }
  el('tari-senarai').append(...[...TARI, ['rawak', 'Tarian rawak'], ['lambai', 'Lambai'], ['tepuk', 'Tepuk tangan']].map(([id, nama], i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = id; b.textContent = nama; b.setAttribute('aria-pressed', 'false'); if (i < 6) { b.className = 'tari'; const k = document.createElement('kbd'); k.textContent = i + 1; b.append(k); } b.addEventListener('click', () => tari(id)); return b; }));
  el('a-tari').addEventListener('click', (e) => { e.currentTarget.blur(); bunyi.klik(); if (mod === 'jalan' || mod === 'duduk') panelTari(el('tari').hidden); });
  el('tari-tutup').addEventListener('click', () => { bunyi.tutup(); panelTari(false); });
  addEventListener('keydown', (e) => { if (e.target.closest?.('input')) return; if (e.key === 'Escape' && !el('tari').hidden) panelTari(false); const n = /^Digit([1-6])$/.exec(e.code); if (n && !e.repeat && mod === 'jalan') tari(n[1] === '6' ? 'rawak' : TARI[n[1] - 1][0]); });

  // ---------- Aksi ----------
  const tekan = (id, ya) => el(id).setAttribute('aria-pressed', String(ya));
  function lompat() { if (mod !== 'jalan' || av.R.aksi) return; henti(); av.R.aksi = 'lompat'; lompatN++; bunyi.klik(); }
  function tukarLari() { larian = !larian; tekan('a-lari', larian); tekan('a-lari2', larian); el('a-lari2').textContent = larian ? 'Lari: On' : 'Lari: Off'; bunyi.klik(); }
  const ubahZum = (k) => { K.zum = T.MathUtils.clamp(K.zum * k, 0.55, 1.6); bunyi.klik(); };
  let animasi = null;                       // pergerakan ke atau dari kerusi: { dari, ke, t, ms, siap }
  const alih = (ke, ms) => new Promise((siap) => { animasi = { dari: { x: av.R.x, z: av.R.z, ry: av.R.ry }, ke, t: 0, ms, siap }; });
  async function duduk() {
    if (mod === 'duduk') return bangun(); if (mod !== 'jalan' || av.R.aksi) return;
    const k = [...dunia.kerusi].sort((a, b) => Math.hypot(a.x - av.R.x, a.z - av.R.z) - Math.hypot(b.x - av.R.x, b.z - av.R.z))[0];
    setMod('alih'); kawalan.set_semula(); laju = 0;
    const jauh = Math.hypot(k.keluar.x - av.R.x, k.keluar.z - av.R.z), arah = Math.atan2(k.keluar.x - av.R.x, k.keluar.z - av.R.z);
    if (jauh > 0.35) { av.R.ry += sudutKecil(arah - av.R.ry); await alih({ ...k.keluar, ry: arah, jalan: JALAN }, jauh / JALAN * 1000); }
    await alih({ ...k.keluar, ry: k.ry }, 420);
    kerusi = k; av.R.aksi = 'duduk'; K.tuju = k.ry + 0.55; await alih({ x: k.x, z: k.z, ry: k.ry }, 750);
    setMod('duduk'); tekan('a-duduk', true); el('a-duduk').textContent = 'Bangun';
  }
  async function bangun() {
    if (mod !== 'duduk') return; setMod('alih'); av.R.aksi = null; K.tuju = null; tekan('a-duduk', false); el('a-duduk').textContent = 'Duduk';
    await alih({ ...kerusi.keluar, ry: kerusi.ry }, 650); kerusi = null; setMod('jalan');
  }
  for (const [id, f] of [['a-lompat', () => { panelTari(false); lompat(); }], ['a-lari', tukarLari], ['a-lari2', tukarLari], ['a-duduk', () => { panelTari(false); duduk(); }], ['a-berdiri', () => { panelTari(false); henti(); bangun(); }], ['zum-masuk', () => ubahZum(0.84)], ['zum-keluar', () => ubahZum(1.19)]]) el(id).addEventListener('click', (e) => { e.currentTarget.blur(); f(); });
  addEventListener('keydown', (e) => {
    if (e.target.closest?.('input')) return; if (e.key === 'Shift') shift = true; if (e.repeat || ui.terbuka()) return;
    if (e.code === 'Space') { e.preventDefault(); lompat(); } else if (e.code === 'KeyC') duduk();
  });
  addEventListener('keyup', (e) => { if (e.key === 'Shift') shift = false; }); addEventListener('blur', () => { shift = false; });

  // ---------- Rakan masa nyata dan Sembang (guru, guru disiplin, pentadbir) ----------
  const rakan = buatRakan({ adegan: s, lokasi: 'lobi-baharu', had: [-13.5, 13.5, -13.8, 14], batas: dunia.batas, kamera, tahap: () => tahap, saya: () => ({ x: av.R.x, z: av.R.z, ry: av.R.ry, duduk: mod === 'duduk', tari: av.R.tari, lompatN, nama: pilihan.nama || namaProfil(), watak: pilihan }) });
  // Pelajar kampus (watak latar): Kampus Malam sahaja, pada peranti pengguna sendiri
  const pelajar = gaya.id === 'malam' ? buatPelajar({ adegan: s, kamera, tahap: () => tahap, saya: () => ({ x: av.R.x, z: av.R.z }), halangan: dunia.halangan }) : null;
  const tapak = pelajar ? buatTapak(s) : null, pejalan = []; if (pelajar) dunia.alam.jasad.orang = () => pejalan;
  addEventListener('sm-sembang', () => { if (ehap.terbuka()) ehap.tutup(); laju = 0; kawalan.set_semula(); });
  window.SekolahMaya?.sembang?.semak?.();

  // ---------- Gerbang ----------
  function bukaGerbang(g) {
    const b = g.bilik, tutup = b.jenis === 'akan-datang'; gerbang = g; gerbangLepas = g; setMod('panel'); laju = 0; kawalan.set_semula(); if (tutup) bunyi.kunci(); else bunyi.zon();
    batalPanel = () => { if (mod === 'panel') { setMod('jalan'); gerbang = null; } };
    const url = (x) => /^https:\/\//.test(x || '');
    ui.panel(b.nama, tutup ? 'Bilik ini akan dibuka kemudian.' : b.pilihan?.length ? 'Pilih tingkatan.' : 'Masuk ke bilik ini?',
      tutup ? [] : b.pilihan?.length ? b.pilihan.filter((p) => url(p.url)).map((p) => ({ nama: p.nama, buat: () => masuk(p.url) })) : url(b.url) ? [{ nama: 'Masuk', buat: () => masuk(b.url) }] : []);
  }
  async function masuk(url) {
    if (mod !== 'panel') return; batalPanel = null; ui.tutup(); setMod('pindah'); bunyi.masuk(); muzik.pudar(); bunyiSuasana.pudar();
    const g = gerbang; el('silau').style.setProperty('--sinar', g.bilik.warna); av.R.ry += sudutKecil(Math.PI - g.a - av.R.ry);
    alih({ x: g.x + Math.sin(g.a) * 0.5, z: g.z - Math.cos(g.a) * 0.5, ry: Math.PI - g.a, jalan: JALAN }, 1000); await tunggu(250); el('silau').classList.add('ya'); await tunggu(TENANG ? 100 : 850); location.assign(url);
  }
  /** Panel mesej di lobi (tiada akses, pasang aplikasi). */
  function mesej(tajuk, teks, tindakan = []) { setMod('panel'); laju = 0; kawalan.set_semula(); batalPanel = () => { if (mod === 'panel') setMod('jalan'); }; ui.panel(tajuk, teks, tindakan); }
  const pasang = sediaPasang((...a) => { if (mod === 'jalan') mesej(...a); });
  addEventListener('pageshow', (e) => { if (!e.persisted) return; el('silau').classList.remove('ya'); ui.tutup(); animasi = null; gerbang = null; const g = gerbangLepas; if (g) av.letak(g.x * 0.62, 1 + (g.z - 1) * 0.62, Math.PI - g.a); setMod('jalan'); });

  // ---------- Pergi ke… : senarai bilik; avatar berjalan sendiri ke gerbang sambil mengelak perabot ----------
  { const kumpul = el('peta'), papar = (ya) => { if (kumpul.hidden === !ya) return; kumpul.hidden = !ya; if (ya) el('peta-tutup').focus({ preventScroll: true }); }; tutupPeta = () => papar(false);
    const tambah = (nama, nota, warna, buat) => { const b = document.createElement('button'), a = document.createElement('span'), i = document.createElement('i'), n = document.createElement('small'); b.type = 'button'; b.className = 'peta-btn'; i.style.background = warna; a.append(i, nama); n.textContent = nota; b.append(a, n); b.addEventListener('click', () => { bunyi.pilih(); papar(false); buat(); }); el('peta-isi').append(b); };
    for (const p of dunia.pintu) tambah(p.bilik.nama, p.bilik.jenis === 'akan-datang' ? 'Akan dibuka kemudian' : 'Berjalan ke gerbang', p.bilik.warna || '#e6b566', async () => { if (mod === 'duduk') await bangun(); if (mod !== 'jalan') return; henti(); gerbangLepas = null; destinasi = { p, t: 0 }; K.seret = -9e9; });
    tambah('e-HAP', 'Bertanya kepada robot pembantu', '#5cd6ee', async () => { if (mod === 'duduk') await bangun(); if (mod === 'jalan') ehap.buka(); });
    el('btn-peta').addEventListener('click', (e) => { e.currentTarget.blur(); if (mod !== 'jalan' && mod !== 'duduk') return; bunyi.klik(); panelTari(false); papar(kumpul.hidden); }); el('peta-tutup').addEventListener('click', () => { bunyi.tutup(); papar(false); });
    kumpul.addEventListener('click', (e) => { if (e.target === kumpul) papar(false); }); addEventListener('keydown', (e) => { if (e.key === 'Escape') papar(false); }); }
  /** Arah jalan ke destinasi: terus, atau menyusur tepi halangan yang berada di hadapan. */
  function arahDestinasi(r, dt) {
    const p = destinasi.p, dx = p.x - r.x, dz = p.z - r.z, d = Math.hypot(dx, dz); destinasi.t += dt; if (d < 0.35 || destinasi.t > 16) { destinasi = null; bukaGerbang(p); return null; }
    let a = Math.atan2(dx, dz), dekat = 9; const x = dx / d, z = dz / d; for (const h of dunia.halangan) { const ex = h.x - r.x, ez = h.z - r.z, maju = ex * x + ez * z, sisi = ex * z - ez * x, m = h.r + BADAN + 0.12; if (maju > 0 && maju < d && maju - m < 1.4 && Math.abs(sisi) < m && maju < dekat) { dekat = maju; const j = Math.hypot(ex, ez), pusat = Math.atan2(ex, ez), buka = Math.asin(Math.min(1, m / Math.max(j, m))) + (j < m ? 0.25 : 0); destinasi.sisi ??= sisi > 0 ? -1 : 1; a = pusat + destinasi.sisi * buka; } }
    if (dekat === 9) destinasi.sisi = undefined; return a;
  }

  // ---------- Gaya lobi ----------
  const bunyiSuasana = kesan(gaya.id, dunia.alam, () => ({ x: av.R.x, z: av.R.z }), () => K.yaw, { pelajar, berpayung: () => av.R.payung }), muzik = lagu(gaya.id);
  el('butang-gaya').addEventListener('click', async (e) => {
    e.currentTarget.blur(); if (mod !== 'jalan') return; bunyi.klik(); laju = 0; kawalan.set_semula(); setMod('gaya');
    const g = await pilihGaya({ semasa: gaya, ringan: perlahan() }); if (!g || g.id === gaya.id) { setMod('jalan'); return; }
    // Muat semula halaman supaya memori grafik gaya lama dilepaskan sepenuhnya; log masuk dan kedudukan kekal
    simpanGaya(g.id); setMod('pindah'); el('pemuatan').hidden = false; el('status-muat').textContent = `Menukar kepada ${g.nama}…`; el('bar-muat').style.width = '4%'; requestAnimationFrame(() => el('pemuatan').classList.remove('siap')); await tunggu(TENANG ? 50 : 500); location.replace(`${location.pathname}?paparan=3d`);
  });

  // ---------- Pemilih watak ----------
  const pemilih = pemilihWatak({
    async cuba(p) { const a = await sediaAvatar(p); if (!a) return; if (a !== av) { a.letak(av.R.x, av.R.z, av.R.ry); orang.remove(av.objek); av = a; orang.add(av.objek); } R.shadowMap.needsUpdate = true; },
    simpan(p) { pilihan = p; tulis(localStorage, kunciWatak, p); kongsiWatak(p); bunyi.simpan(); lukisNama(); }, tutup() { setMod('jalan'); K.yaw = av.R.ry + Math.PI; K.pitch = 0.16; K.zum = 1; mulaBantuan(); },
  });
  function bukaWatak(kali1 = false) { if (mod !== 'jalan') return; laju = 0; av.R.aksi = null; kawalan.set_semula(); K.yaw = av.R.ry; K.pitch = 0.04; setMod('watak'); pemilih.buka(pilihan, kali1); }
  el('butang-watak').addEventListener('click', (e) => { e.currentTarget.blur(); bunyi.klik(); bukaWatak(); });

  // ---------- Bar atas ----------
  const lukisNama = () => { el('pengguna').textContent = pilihan.nama || namaProfil(); }; lukisNama();
  const bb = el('butang-bunyi'), lukisBunyi = () => { const m = bunyi.mod(); bb.textContent = IKON_MOD[m]; bb.setAttribute('aria-label', NAMA_MOD[m]); bb.title = NAMA_MOD[m]; }; lukisBunyi();
  bb.addEventListener('click', () => { bb.blur(); bunyi.kitar(); lukisBunyi(); bunyi.klik(); });
  el('butang-keluar').addEventListener('click', async (e) => { const b = e.currentTarget; b.disabled = true; b.textContent = 'Log keluar…'; try { await logKeluar(); } finally { location.replace(`${location.pathname}?keluar=1`); } });
  if (!sesi.baruMasuk) semakSesi().then((p) => { if (!p) location.replace(`${location.pathname}?sebab=tamat`); else if (p.peranan !== profil.peranan || JSON.stringify(p.bilik) !== JSON.stringify(profil.bilik)) location.reload(); }).catch(() => { /* luar talian */ });
  let bantuT = 0; function mulaBantuan() { const b = el('bantuan'); if (baca(localStorage, 'virtual-school-bantuan')) { b.hidden = true; return; } b.textContent = TELEFON ? 'Gerakkan joystick untuk berjalan dan seret skrin untuk melihat. Berjalan ke dalam gerbang untuk masuk bilik.' : 'W A S D untuk berjalan, Shift lari, Space lompat, C duduk. Seret untuk melihat.'; clearTimeout(bantuT); bantuT = setTimeout(() => { b.classList.add('pudar'); tulis(localStorage, 'virtual-school-bantuan', 1); }, 9000); }

  // ---------- Seret, cubit dan roda ----------
  const pemancar = new T.Raycaster(), ketik = { x: 0, y: 0, t: 0 }; pemancar.layers.enableAll();
  function tekanDunia(x, y) { if (mod !== 'jalan' && mod !== 'duduk') return; pemancar.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), kamera); if (mod === 'jalan' && pemancar.intersectObject(ehap.kena, false).length) ehap.buka(); }
  kanvas.addEventListener('pointerdown', (e) => { Object.assign(ketik, { x: e.clientX, y: e.clientY, t: performance.now() }); });
  kanvas.addEventListener('pointerup', (e) => { if (jari.size === 1 && performance.now() - ketik.t < 450 && Math.hypot(e.clientX - ketik.x, e.clientY - ketik.y) < 10) tekanDunia(e.clientX, e.clientY); });
  const jari = new Map(); let cubit = 0;
  kanvas.addEventListener('pointerdown', (e) => { jari.set(e.pointerId, [e.clientX, e.clientY]); cubit = 0; try { kanvas.setPointerCapture(e.pointerId); } catch { /* penunjuk sudah tamat */ } });
  const lepas = (e) => { jari.delete(e.pointerId); cubit = 0; }; kanvas.addEventListener('pointerup', lepas); kanvas.addEventListener('pointercancel', lepas);
  kanvas.addEventListener('pointermove', (e) => {
    const a = jari.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; a[0] = e.clientX; a[1] = e.clientY; K.seret = performance.now(); K.tuju = null;
    if (jari.size === 1) { K.yaw -= dx * 0.0055; K.pitch = T.MathUtils.clamp(K.pitch + dy * 0.004, -0.12, 0.6); }
    else { const [p, q] = [...jari.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (cubit) K.zum = T.MathUtils.clamp(K.zum * cubit / d, 0.55, 1.6); cubit = d; }
  });
  kanvas.addEventListener('wheel', (e) => { K.zum = T.MathUtils.clamp(K.zum * (1 + e.deltaY * 0.0008), 0.55, 1.6); }, { passive: true });

  // ---------- Kamera ----------
  const tuju = new T.Vector3(av.R.x, 1.4, av.R.z), pos = new T.Vector3(), sasar = new T.Vector3(); let jarak = 4;
  function kemasKamera(dt, terus) {
    const tegak = kamera.aspect < 1, wk = mod === 'watak', q = terus ? 1 : 1 - Math.exp(-dt * 9), cp = Math.cos(K.pitch), ax = Math.sin(K.yaw) * cp, ay = Math.sin(K.pitch), az = Math.cos(K.yaw) * cp;
    if (K.tuju != null) K.yaw += sudutKecil(K.tuju - K.yaw) * (1 - Math.exp(-dt * 2.5));
    // Pemilih watak: avatar berada di ruang kosong di sebelah panel
    const sisi = wk && !tegak ? 0.85 : 0; sasar.set(av.R.x + Math.cos(K.yaw) * sisi, wk ? (tegak ? 0.28 : 0.98) : mod === 'duduk' ? 0.95 : 1.42, av.R.z - Math.sin(K.yaw) * sisi); tuju.lerp(sasar, q);
    let d = wk ? (tegak ? 4.7 : 3.7) : (tegak ? 3.9 : 3.7) * K.zum;
    for (let i = 0; i < 40 && d > 0.9 && (!dunia.kameraBoleh(tuju.x + ax * d, tuju.y + ay * d, tuju.z + az * d, av.R.x, av.R.z) || (!wk && tuju.y + ay * d < 2.1 && Math.hypot(tuju.x + ax * d - dunia.meja.x, tuju.z + az * d - dunia.meja.z) < 1.3)); i++) d -= 0.12;
    jarak = terus || d < jarak ? d : lembut(jarak, d, 4, dt);
    pos.set(tuju.x + ax * jarak, Math.max(0.3, tuju.y + ay * jarak), tuju.z + az * jarak);
    kamera.position.copy(pos); kamera.lookAt(tuju);
    const f = wk ? 44 : tegak ? 62 : 48; if (Math.abs(f - kamera.fov) > 0.02) { kamera.fov = f; kamera.updateProjectionMatrix(); }
    av.objek.visible = kamera.position.distanceTo(tuju) > 0.55; bayang.visible = tahap === 0 && av.objek.visible;
    isi.intensity = lembut(isi.intensity, dunia.isi[1] * (wk || mod === 'duduk' ? dunia.isi[2] || 1.1 : 1), 4, dt);
    isi.position.set(av.R.x + Math.sin(K.yaw + 0.35) * 5.6, 3, av.R.z + Math.cos(K.yaw + 0.35) * 5.6); isi.target.position.set(av.R.x, 1.1, av.R.z); bayang.position.set(av.R.x, 0.02, av.R.z);
  }

  // ---------- Satu langkah ----------
  let berpayung = false;
  function kemas(dt, t) {
    const r = av.R; let mahuLaju = 0; belok = 0;
    if (animasi) {
      const m = animasi; m.t = Math.min(1, m.t + dt * 1000 / Math.max(m.ms, 1)); const k = m.ke.jalan ? m.t : T.MathUtils.smoothstep(m.t, 0, 1);
      r.x = T.MathUtils.lerp(m.dari.x, m.ke.x, k); r.z = T.MathUtils.lerp(m.dari.z, m.ke.z, k); r.ry = m.dari.ry + sudutKecil(m.ke.ry - m.dari.ry) * k; mahuLaju = m.ke.jalan && m.t < 1 ? m.ke.jalan : 0; laju = mahuLaju;
      if (m.t >= 1) { animasi = null; m.siap(); }
    } else if (mod === 'jalan' || mod === 'duduk') {
      const a = ui.terbuka() ? { x: 0, z: 0 } : kawalan.arah(), kuat = Math.hypot(a.x, a.z); if (kuat > 0) destinasi = null; const ad = destinasi && mod === 'jalan' ? arahDestinasi(r, dt) : null;
      if (kuat > 0 && mod === 'duduk') bangun();
      else if (kuat > 0) {
        const c = Math.cos(K.yaw), n = Math.sin(K.yaw), dx = a.x * c + a.z * n, dz = -a.x * n + a.z * c, arah = Math.atan2(dx, dz);
        if (r.tari || !el('tari').hidden) henti();
        belok = sudutKecil(arah - r.ry); r.ry += belok * (1 - Math.exp(-dt * 9)); mahuLaju = (larian || shift ? LARI : JALAN) * Math.max(0.45, kuat) * Math.max(0.25, Math.cos(Math.min(1.4, Math.abs(belok))));
        if (performance.now() - K.seret > 900) K.yaw -= a.x * 0.85 * dt;   // kamera mengekori belokan
      } else if (ad != null) { belok = sudutKecil(ad - r.ry); r.ry += belok * (1 - Math.exp(-dt * 7)); mahuLaju = (larian || shift ? LARI : JALAN) * Math.max(0.3, Math.cos(Math.min(1.4, Math.abs(belok)))); if (performance.now() - K.seret > 900) K.yaw += sudutKecil(r.ry + Math.PI - K.yaw) * (1 - Math.exp(-dt * 1.8)); }
      laju = lembut(laju, mahuLaju, mahuLaju > laju ? 7 : 11, dt); if (laju < 0.03) laju = 0;
      if (laju) {
        const o = { x: r.x + Math.sin(r.ry) * laju * dt, z: r.z + Math.cos(r.ry) * laju * dt };
        for (let u = 0; u < 2; u++) for (const h of dunia.halangan) { const ex = o.x - h.x, ez = o.z - h.z, d = Math.hypot(ex, ez), m = h.r + BADAN; if (d < m && d > 1e-6) { o.x = h.x + ex / d * m; o.z = h.z + ez / d * m; } }
        dunia.batas(o); const g = Math.hypot(o.x - r.x, o.z - r.z); laju = Math.min(laju, Math.max(g / Math.max(dt, 1e-3), 0.3)); r.x = o.x; r.z = o.z;
      }
      if (mod === 'jalan') {
        let dekat = null, j = 9; for (const p of dunia.pintu) { const d = Math.hypot(r.x - p.x, r.z - p.z); if (d < j) { j = d; dekat = p; } }
        if (gerbangLepas && Math.hypot(r.x - gerbangLepas.x, r.z - gerbangLepas.z) > LEPAS) gerbangLepas = null;
        if (dekat && j < PICU && Math.hypot(r.x, r.z - 1) < 8 && dekat !== gerbangLepas && !av.R.aksi) bukaGerbang(dekat); bunyi.dengung(1 - (j - PICU) / 3);
      }
    } else laju = lembut(laju, 0, 11, dt);
    if (laju && av.R.aksi !== 'lompat') { const l0 = langkah; langkah += laju * dt / (laju > HAD_JALAN ? 1.6 : 1.4); if (Math.floor(langkah * 2) !== Math.floor(l0 * 2)) bunyi.langkah('jubin'); }
    // Payung: dibuka apabila hujan turun (Kampus Malam), ditutup apabila reda; dua ambang supaya tidak buka tutup berulang
    const lebat = dunia.alam?.cuaca?.hujan || 0; if (lebat > 0.2) berpayung = true; else if (lebat < 0.12) berpayung = false;
    av.R.payung = berpayung && mod !== 'watak';
    av.R.tenang = mod === 'watak'; av.kemas(dt, t, { laju, belok }); dunia.meja.g.visible = mod !== 'watak'; dunia.meja.kemas(r.x, r.z, TENANG ? 0 : t); ehap.kemas(dt, t, r, kamera); rakan.kemas(dt, t, berpayung); pelajar?.kemas(dt, t, berpayung, mod !== 'watak'); bunyiSuasana.kemas(dt);
    if (tapak) {      // tapak kaki pada lantai basah atau bersalji: pengguna, rakan dan pelajar
      pejalan.length = 0; if (mod !== 'watak') { if (!r.aksi && !r.tari) pejalan.push(['saya', r.x, r.z]); for (const q of rakan.senarai()) if (q.aksi !== 'duduk') pejalan.push([q.id, q.x, q.z]); for (const o of pelajar.pejalan()) pejalan.push([o, o.x, o.z]); }
      tapak.kemas(dt, pejalan, dunia.alam.cuaca.hujan, dunia.alam.tutupSalji.value);
    }
    const jm = Math.hypot(r.x - dunia.meja.x, r.z - dunia.meja.z); if (jm < 2.1 && !dekatMeja) { dekatMeja = true; bunyi.peta(); } else if (jm > 3) dekatMeja = false;
  }

  const siapKompil = async () => { kemajuan(0.8, 'Menyediakan cahaya…'); kemas(0.016, 0); kemasKamera(0.016, true); try { await R.compileAsync(s, kamera); } catch { /* dikompil semasa dilukis */ } };
  const lukis = (dt, t) => { for (const [o, f] of gerak) if (o.visible) f(TENANG ? 1 : t, dt); if (tahap > 1) komposer.render(dt); else R.render(s, kamera); };
  await siapKompil(); lukis(0.016, 0); kemajuan(1, 'Sedia');

  // Kualiti automatik: purata masa bingkai; turun satu tahap jika di bawah kira-kira 30 bingkai sesaat
  let kira = 0, jumlah = 0, rehat = 1.5;   // rehat dalam saat: abaikan sentakan selepas mula dan selepas tukar tahap
  function ukur(dt) {
    if (document.hidden || dt > 3) return; if (rehat > 0) { rehat -= dt; return; }
    jumlah += dt; kira++; if (kira < 45 && jumlah < 2.5) return; const p = jumlah / kira; kira = jumlah = 0;
    if (p > 0.0335 && tahap > 0) { tahap--; tulis(localStorage, 'virtual-school-tahap', { t: tahap, m: Date.now(), v: 2 }); gunaTahap(); rehat = 1.5; if (tahap === 1 && gaya.id !== 'orbit') maklum('Lobi terasa perlahan? Tekan Tema Lobi dan cuba Stesen Orbit.'); }
  }
  const jam = new T.Clock();
  if (!window.__UJI) R.setAnimationLoop(() => { const d = jam.getDelta(), dt = Math.min(d, 0.05); kemas(dt, jam.elapsedTime); kemasKamera(dt); lukis(dt, jam.elapsedTime); ukur(d); });
  setMod('jalan'); muzik.mula();
  if (asal) maklum(`Anda baru dari ${asal.bilik.nama}.`);
  if (baharu) bukaWatak(true);
  else {
    if (!baca(localStorage, 'sekolah-maya-watak')) kongsiWatak(pilihan);
    mulaBantuan();
    if (sesi.sebab === 'tiada-akses' && sesi.kembali) mesej('MAAF, TIADA AKSES', '');
    else if (sesi.appLama) mesej('Sekolah Maya kini satu aplikasi', 'Aplikasi bilik lama tidak digunakan lagi. Pasang aplikasi dari lobi ini, kemudian buang aplikasi lama dari skrin utama.', pasang.boleh() ? [{ nama: 'Pasang aplikasi', buat: () => { ui.tutup(); pasang.pasang(); } }] : []);
  }
  // Cangkuk ujian (tiada data peribadi)
  let masaUji = 0;
  window.__vs = {
    pelajar, tapak, keadaan: () => ({ mod, laju: +laju.toFixed(2), x: +av.R.x.toFixed(2), z: +av.R.z.toFixed(2), ry: +av.R.ry.toFixed(2), aksi: av.R.aksi, tari: av.R.tari || null, tahap }), K, tahap: (t) => { tahap = t; gunaTahap(); }, dunia, R, ehap, rakan, s, kamera, muzik, kesan: bunyiSuasana, letak: (...a) => { av.letak(...a); K.yaw = a[2] + Math.PI; },
    langkah: (n = 1, dt = 1 / 30, papar = true) => { for (let i = 0; i < n; i++) { masaUji += dt; kemas(dt, masaUji); kemasKamera(dt); } if (papar) lukis(dt, masaUji); }, segi: () => { R.info.autoReset = false; R.info.reset(); lukis(0.03, masaUji); const i = { ...R.info.render }; R.info.autoReset = true; return i; },
  };
}
