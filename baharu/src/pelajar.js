// Pelajar kampus (watak latar Kampus Malam): berkumpulan, berpasangan, solo, berbasikal dan duduk di bench.
// Semuanya rawak dan hanya pada peranti pengguna; tiada apa-apa dihantar ke rangkaian.
import * as T from 'three';
import { avatarModular, KULIT, KEPALA, PAKAIAN } from './avatar.js';
import { bahan, cahaya, kotak, jejaring } from './alat.js';
import { gelembung } from './rakan.js';

const PI = Math.PI, rnd = (a, b) => a + Math.random() * (b - a), pilih = (a) => a[(Math.random() * a.length) | 0];
const kecil = (a) => Math.atan2(Math.sin(a), Math.cos(a)), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

// ---------- Laluan (sama dengan jalan yang dilukis dalam alam-bandar.js) ----------
const NOD = { a: [-13.4, -9], b: [-13.4, 12.6], c: [0, 12.6], d: [13.4, 12.6], e: [13.4, -9], f: [-13.4, 25.6], g: [0, 25.6], h: [13.4, 25.6], i: [0, 38] };
const SAMBUNG = { a: 'b', b: 'acf', c: 'bdg', d: 'ceh', e: 'd', f: 'bg', g: 'cfhi', h: 'dg', i: 'g' };
// Bench: kedudukan, arah menghadap, dan nod laluan paling dekat
const BENCH = [[-6, 14.75, PI, 'c'], [6, 14.75, PI, 'c'], [-8, 10.75, 0, 'c'], [8, 10.75, 0, 'c'], [-2.75, 18.4, PI / 2, 'c'], [2.75, 18.4, -PI / 2, 'c'], [-7.5, 23.6, 0, 'g'], [7.5, 23.6, 0, 'g']];
const SEMBANG = ['Dah siap tugasan?', 'Jom ke perpustakaan!', 'Esok ada ujian.', 'Lapar pula, jom kantin.', 'Kelas tadi menarik.', 'Boleh pinjam nota?', 'Jumpa di makmal nanti.', 'Projek kita hampir siap.'], HUJAN = ['Hujan pula…', 'Jalan perlahan, licin.', 'Sejuk malam ini.'];
const PAYUNG = ['#c0392b', '#2563eb', '#f2b705', '#16a34a', '#7c3aed', '#e8ecf2', '#1f2430', '#ec4899', '#0ea5a4'], BEG = ['#b91c1c', '#1d4ed8', '#166534', '#2b2f38', '#a16207', '#9d174d', '#4c1d95'], KULIT_BUKU = ['#dc2626', '#2563eb', '#ca8a04', '#059669', '#e5e7eb'];
const CORAK = ['#ffffff', '#ffffff', '#ffd9d9', '#cfe0ff', '#d5f5dc', '#fff0c2', '#e6d6ff', '#c9c9d2'];
const BAJU = { lelaki: ['l-kasual', 'l-santai', 'l-luar', 'l-moden', 'l-formal', 'l-separuh'], tudung: PAKAIAN.tudung.map((p) => p[0]), rambut: ['p-blaus', 'p-sukan', 'p-overall', 'jubah-bunga'] };
/** Penunggang basikal memakai seluar sahaja. */
const BAJU_BASIKAL = { lelaki: ['l-kasual', 'l-santai', 'l-luar', 'l-moden'], rambut: ['p-sukan', 'p-blaus'] };

const std = (w, o) => bahan({ color: w, roughness: 0.6, ...o });
const silinder = (r, a, b, m) => { const d = b.clone().sub(a), j = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 8), m); j.position.copy(a).addScaledVector(d, 0.5); j.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return j; };

function bench(x, z, ry) {
  const kayu = std('#8a5a33'), besi = std('#1c2027', { roughness: 0.35, metalness: 0.7 }), g = new T.Group();
  for (let i = 0; i < 3; i++) g.add(kotak(1.7, 0.04, 0.13, kayu, 0, 0.4, -0.14 + i * 0.15));
  for (let i = 0; i < 2; i++) g.add(kotak(1.7, 0.11, 0.035, kayu, 0, 0.62 + i * 0.16, -0.26 - i * 0.025));
  for (const d of [-0.76, 0.76]) g.add(kotak(0.06, 0.4, 0.42, besi, d, 0.19, 0), kotak(0.05, 0.52, 0.05, besi, d, 0.62, -0.26));
  g.add(kotak(1.6, 0.02, 0.02, cahaya('#ffd9a0', 1.8), 0, 0.33, 0.21, false));
  g.position.set(x, 0, z); g.rotation.y = ry; return g;
}
/** Basikal: roda pada z = ±0.52, tempat duduk 0.84 m, hendal 1.0 m, engkol di (0.3, 0) berjejari 0.15. */
function basikal() {
  const g = new T.Group(), rangka = std(pilih(BEG), { metalness: 0.6, roughness: 0.3 }), hitam = std('#101216'), logam = std('#aab2bd', { metalness: 0.8, roughness: 0.3 }), roda = [];
  for (const z of [-0.52, 0.52]) {
    const r = new T.Group(); r.position.set(0, 0.31, z); r.rotation.y = PI / 2;
    r.add(new T.Mesh(new T.TorusGeometry(0.29, 0.028, 8, 28), hitam), new T.Mesh(new T.TorusGeometry(0.262, 0.008, 6, 28), cahaya('#8fd0ff', 1.6)));
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI; r.add(silinder(0.004, V(Math.cos(a) * 0.26, Math.sin(a) * 0.26, 0), V(-Math.cos(a) * 0.26, -Math.sin(a) * 0.26, 0), logam)); }
    g.add(r); roda.push(r);
  }
  const bb = V(0, 0.3, 0), duduk = V(0, 0.74, -0.2), kepala = V(0, 0.76, 0.34), belakang = V(0, 0.31, -0.52), depan = V(0, 0.31, 0.52), hendal = V(0, 1.0, 0.36);
  for (const [a, b] of [[bb, duduk], [bb, kepala], [duduk, kepala], [bb, belakang], [duduk, belakang], [kepala, depan], [kepala, hendal]]) g.add(silinder(0.02, a, b, rangka));
  g.add(silinder(0.016, V(-0.27, 1.0, 0.36), V(0.27, 1.0, 0.36), hitam), kotak(0.11, 0.05, 0.24, hitam, 0, 0.78, -0.21), kotak(0.07, 0.06, 0.04, cahaya('#fff1cf', 5), 0, 0.92, 0.42, false), kotak(0.05, 0.04, 0.02, cahaya('#ff3b30', 4), 0, 0.68, -0.34, false));
  const engkol = [0, PI].map((f, i) => { const d = i ? -1 : 1, lengan = silinder(0.012, V(), V(0, 0.15, 0), logam), pedal = kotak(0.11, 0.025, 0.08, hitam, 0, 0, 0); g.add(lengan, pedal); return { f, x: d * 0.09, lengan, pedal }; });
  g.userData.kayuh = (s, jalan) => { for (const r of roda) r.rotation.z = jalan / 0.31; for (const e of engkol) { const y = 0.3 + 0.15 * Math.sin(s + e.f), z = 0.15 * Math.cos(s + e.f); e.pedal.position.set(e.x + Math.sign(e.x) * 0.03, y, z); e.lengan.position.set(e.x, (0.3 + y) / 2, z / 2); e.lengan.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, y - 0.3, z).normalize()); } };
  return g;
}
function beg(w) {
  const m = std(w, { roughness: 0.8 }), gelap = std('#14161c'), g = new T.Group();
  const bulat = (l, t, d, r, mat, y, z) => { const s = new T.Shape(), x = l / 2 - r, v = t / 2 - r; s.absarc(x, v, r, 0, PI / 2); s.absarc(-x, v, r, PI / 2, PI); s.absarc(-x, -v, r, PI, PI * 1.5); s.absarc(x, -v, r, PI * 1.5, PI * 2);
    const G = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 4 }); G.translate(0, 0, -d / 2); return jejaring(G, mat, 0, y, z); };
  g.add(bulat(0.27, 0.34, 0.09, 0.08, m, -0.04, -0.2), bulat(0.19, 0.14, 0.03, 0.05, m, -0.11, -0.28));
  for (const d of [-1, 1]) g.add(kotak(0.035, 0.25, 0.018, gelap, d * 0.105, 0.0, 0.125), kotak(0.035, 0.018, 0.28, gelap, d * 0.105, 0.13, -0.01));
  return g;
}
const bukuTutup = () => { const g = new T.Group(); g.add(kotak(0.2, 0.26, 0.05, std(pilih(KULIT_BUKU)), 0, 0, 0), kotak(0.19, 0.245, 0.04, std('#f4f0e6'), 0.012, 0, 0)); return g; };
function bukuBuka() {
  const g = new T.Group(), kulit = std(pilih(KULIT_BUKU)), kertas = std('#f7f3ea', { emissive: '#f7f3ea', emissiveIntensity: 0.18 });
  for (const d of [-1, 1]) { const m = new T.Group(); m.add(kotak(0.15, 0.012, 0.21, kulit, d * 0.075, 0, 0), kotak(0.14, 0.012, 0.19, kertas, d * 0.072, 0.012, 0)); m.rotation.z = d * 0.16; g.add(m); }
  g.position.set(0, 0.7, 0.27); g.rotation.x = -0.55; return g;
}

/** Susunan ahli relatif kepada pusat kumpulan [sisi, depan]. */
const BENTUK = { 1: [[0, 0]], 2: [[-0.42, 0], [0.42, 0]], 3: [[-0.62, 0.1], [0.62, 0.1], [0, -0.85]], 4: [[-0.45, 0.45], [0.45, 0.45], [-0.45, -0.55], [0.45, -0.55]] };

export function buatPelajar({ adegan, kamera, tahap, saya, halangan }) {
  const semua = [], unit = [], kerusi = [], kata = [];
  const akar = new T.Group(); akar.name = 'pelajar'; adegan.add(akar);
  for (const [x, z, ry, nod] of BENCH) {
    akar.add(bench(x, z, ry));
    const s = Math.sin(ry), c = Math.cos(ry);
    for (const d of [-0.42, 0.42]) kerusi.push({ x: x + c * d, z: z - s * d, ry, nod, depan: [x + c * d + s * 0.6, z - s * d + c * 0.6], isi: null });
    for (const d of [-0.55, 0, 0.55]) halangan.push({ x: x + c * d, z: z - s * d, r: 0.36 });
  }
  const tengah = (u) => Math.atan2(NOD[u.ke][0] - u.x, NOD[u.ke][1] - u.z);
  const nodRawak = (dari, lalu) => { const c = [...SAMBUNG[dari]].filter((n) => n !== lalu); return pilih(c.length ? c : [...SAMBUNG[dari]]); };
  /** Laluan terpendek (bilangan nod) dari satu nod ke nod lain. */
  const laluan = (dari, ke) => { const q = [[dari]], lihat = new Set([dari]); while (q.length) { const p = q.shift(), n = p[p.length - 1]; if (n === ke) return p.slice(1); for (const m of SAMBUNG[n]) if (!lihat.has(m)) { lihat.add(m); q.push([...p, m]); } } return []; };

  // ---------- Membina kumpulan ----------
  // Saiz: k kumpulan, p pasangan, s solo, b basikal, d duduk (seorang atau dua). Bilangan mengikut tahap kualiti peranti.
  const RANCANG = [['s', 'p', 'b'], ['p', 'd2', 'b', 's', 's'], ['k3', 'd2', 'p', 'b', 's', 's'], ['k4', 'd2', 'p', 'd1', 'b', 'b', 's', 's', 'k3']];
  const rancang = RANCANG[Math.min(3, tahap())];
  function wujud(kod, i) {
    const jenis = kod[0], n = jenis === 'k' || jenis === 'd' ? +kod[1] : jenis === 'p' ? 2 : 1;
    const dari = pilih(Object.keys(NOD).filter((k) => k !== 'i')), ke = nodRawak(dari), f = rnd(0.1, 0.9);
    const u = { jenis, ahli: [], dari, ke, x: T.MathUtils.lerp(NOD[dari][0], NOD[ke][0], f), z: T.MathUtils.lerp(NOD[dari][1], NOD[ke][1], f), hala: 0, mod: 'jalan', baki: rnd(8, 25), laju: jenis === 'b' ? rnd(2.4, 3.2) : rnd(0.95, 1.4), laluan: [], cakap: 0, giliran: 0, sisi: jenis === 'b' ? 0.7 : rnd(-0.35, 0.35), jarakKayuh: 0 };
    if (i === 0) { Object.assign(u, { dari: 'b', ke: 'c', x: -5, z: 12.6 }); }      // satu kumpulan sentiasa kelihatan pada mulanya
    u.hala = tengah(u);
    for (let a = 0; a < n; a++) u.ahli.push(orang(u));
    unit.push(u);
    if (jenis === 'd') { const k = benchKosong(n); if (k) { duduki(u, k); u.ahli.forEach((o) => { const t = o.kerusi; o.x = t.x; o.z = t.z; o.ry = t.ry; o.duduk = true; }); u.mod = 'duduk'; u.baki = rnd(20, 70); } }
    else if (jenis !== 'b') u.ahli.forEach((o, a) => { const [x, z] = tempat(u, a); o.x = x; o.z = z; o.ry = u.hala; });
    else { u.ahli[0].x = u.x; u.ahli[0].z = u.z; u.ahli[0].ry = u.hala; }
  }
  function orang(u) {
    const basikalan = u.jenis === 'b';
    const j = basikalan ? pilih(['lelaki', 'lelaki', 'rambut']) : pilih(['lelaki', 'lelaki', 'tudung', 'tudung', 'rambut']);
    const o = { j, kepala: pilih(KEPALA[j])[0], baju: pilih((basikalan ? BAJU_BASIKAL : BAJU)[j]), kulit: pilih(KULIT.slice(0, 4)), corak: pilih(CORAK), x: 0, z: 0, ry: 0, laju: 0, duduk: false, kerusi: null, tunda: 0, tPayung: rnd(0.2, 3.5), berpayung: false,
      beg: Math.random() < (basikalan ? 0.85 : 0.65), buku: !basikalan && Math.random() < 0.35, warnaPayung: pilih(PAYUNG), lambai: 0, kump: new T.Group(), av: null, unit: u };
    akar.add(o.kump); o.kump.visible = false; semua.push(o);
    if (basikalan) { o.basikal = basikal(); o.kump.add(o.basikal); o.ponco = new T.Mesh(new T.CylinderGeometry(0.17, 0.42, 0.62, 16, 1, true), std(o.warnaPayung, { transparent: true, opacity: 0.62, side: T.DoubleSide, depthWrite: false })); o.ponco.position.set(0, 1.14, -0.06); o.ponco.rotation.x = 0.3; o.ponco.visible = false; o.kump.add(o.ponco); }
    return o;
  }
  /** Avatar dimuatkan satu demi satu di latar supaya lobi tidak tersentak. */
  async function muat() {
    for (const o of semua) {
      try {
        const a = await avatarModular(o.j === 'lelaki' ? 'L' : 'P'); await a.pakai([o.kepala, o.baju]); a.ringan(true); a.kulit(o.kulit);
        a.objek.traverse((m) => { if (m.name === 'baju' || m.name === 'lengan') [m.material].flat().forEach((x) => x.color.multiply(new T.Color(o.corak))); });
        a.letak(0, 0, 0); a.R.tenang = true; a.kemas(0, 0); a.objek.updateWorldMatrix(true, true);
        const tb = a.tulang.Spine2.getWorldPosition(V());
        const lekat = (obj, x, y, z) => { obj.position.set(tb.x + x, tb.y + y, tb.z + z); a.objek.add(obj); a.objek.updateWorldMatrix(true, true); a.tulang.Spine2.attach(obj); return obj; };
        if (o.beg) lekat(beg(pilih(BEG)), 0, 0, 0);
        if (o.buku) { o.bukuDada = lekat(bukuTutup(), 0.035, -0.06, 0.2); o.bukuDada.rotateZ(0.12); }
        o.bukuRiba = bukuBuka(); o.bukuRiba.visible = false; o.kump.add(o.bukuRiba);
        a.R.payungWarna = o.warnaPayung; a.R.sandaran = true; o.av = a; o.kump.add(a.objek);
      } catch (e) { console.warn('pelajar gagal dimuatkan', e); }
      await new Promise((f) => setTimeout(f, 40));
    }
  }

  const tempat = (u, a) => { const [s, d] = BENTUK[u.ahli.length][a], c = Math.cos(u.hala), n = Math.sin(u.hala), lebar = u.ahli.some((o) => o.berpayung) ? 1.45 : 1, px = u.x + c * u.sisi, pz = u.z - n * u.sisi; return [px + (c * s + n * d) * lebar, pz + (-n * s + c * d) * lebar]; };
  const benchKosong = (n) => { const c = []; for (let i = 0; i < kerusi.length; i += 2) { const k = [kerusi[i], kerusi[i + 1]].filter((x) => !x.isi); if (k.length >= n) c.push(k.slice(0, n)); } return c.length ? pilih(c) : null; };
  const duduki = (u, k) => u.ahli.forEach((o, i) => { o.kerusi = k[i]; k[i].isi = o; });
  const lepaskan = (u) => u.ahli.forEach((o) => { if (o.kerusi) { o.kerusi.isi = null; o.kerusi = null; } o.duduk = false; });

  /** Gerakkan seorang ke titik; memulangkan jarak yang tinggal. */
  function keTitik(o, x, z, laju, dt, hadap) {
    const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), l = Math.min(d, laju * dt);
    if (d > 0.005) { o.x += dx / d * l; o.z += dz / d * l; }
    const arah = d > 0.2 ? Math.atan2(dx, dz) : hadap; if (arah != null) o.ry += kecil(arah - o.ry) * (1 - Math.exp(-dt * 6));
    return d;
  }
  const teks = (o, hujan) => { if (kata.length >= 2 || !o.av || Math.hypot(o.x - kamera.position.x, o.z - kamera.position.z) > 17) return; const m = gelembung(pilih(hujan && Math.random() < 0.6 ? HUJAN : SEMBANG)); akar.add(m); kata.push({ m, o, t: 3.4 }); };
  /** Perbualan: seorang bercakap pada satu masa. */
  function sembang(u, dt, hujan) {
    if (u.ahli.length < 2) return;
    if ((u.cakap -= dt) < 0) { u.cakap = rnd(2.2, 5); u.giliran = (u.giliran + 1 + ((Math.random() * (u.ahli.length - 1)) | 0)) % u.ahli.length; if (Math.random() < 0.45) teks(u.ahli[u.giliran], hujan); }
  }

  function gerakUnit(u, dt, hujan) {
    const p = saya(), dekatPemain = Math.hypot(u.x - p.x, u.z - p.z) < 1.5 && Math.cos(Math.atan2(p.x - u.x, p.z - u.z) - u.hala) > 0.2;
    u.baki -= dt;
    // Hujan: semua orang terus berjalan. Yang duduk atau menuju bench bangun, perbualan berhenti tamat, tempahan bench dibatalkan.
    if (hujan) {
      if (u.hendak) { u.hendak.forEach((k) => { k.isi = null; }); u.hendak = null; u.laluan = []; }
      if (u.mod === 'duduk') u.baki = Math.min(u.baki, rnd(0.2, 2));
      else if (u.mod === 'borak') u.baki = Math.min(u.baki, rnd(0.2, 1.5));
      else if (u.mod === 'ke-bangku') { u.mod = 'bangun'; u.baki = 0; }
    }
    if (u.mod === 'jalan') {
      const [tx, tz] = NOD[u.ke], dx = tx - u.x, dz = tz - u.z, d = Math.hypot(dx, dz);
      // Beri laluan kepada pengguna; basikal turut memperlahankan diri di belakang pejalan kaki
      let v = dekatPemain ? 0 : u.laju; if (u.jenis === 'b') for (const w of unit) if (w !== u && w.mod !== 'duduk' && Math.hypot(w.x - u.x, w.z - u.z) < 2.2 && Math.cos(Math.atan2(w.x - u.x, w.z - u.z) - u.hala) > 0.7) v = Math.min(v, 1.1);
      u.hala += kecil(Math.atan2(dx, dz) - u.hala) * (1 - Math.exp(-dt * 3));
      if (d < Math.max(0.3, v * dt * 2)) { const lalu = u.dari; u.dari = u.ke; u.ke = u.laluan.length ? u.laluan.shift() : nodRawak(u.dari, lalu); if (u.hendak && u.dari === u.hendak[0].nod && !u.laluan.length) { u.mod = 'ke-bangku'; duduki(u, u.hendak); u.hendak = null; } }
      else { u.x += dx / d * v * dt; u.z += dz / d * v * dt; }
      if (u.jenis === 'b') {
        const o = u.ahli[0], c = Math.cos(u.hala), n = Math.sin(u.hala); o.x = u.x + c * u.sisi; o.z = u.z - n * u.sisi; o.ry = u.hala; u.jarakKayuh += v * dt; return;
      }
      u.ahli.forEach((o, a) => { const [x, z] = tempat(u, a); keTitik(o, x, z, v * 1.35 + 0.15, dt, u.hala); });
      sembang(u, dt, hujan);
      // Aktiviti rawak: berhenti berborak, atau pergi duduk di bench
      if (u.baki < 0 && !dekatPemain) {
        u.baki = rnd(10, 26); const r = Math.random();
        if (r < 0.35 && !hujan) { u.mod = 'borak'; u.baki = rnd(8, 20); if (u.ahli.length === 1) u.ahli[0].baca = Math.random() < 0.6; }
        else if (r < 0.7 && u.ahli.length <= 2 && !hujan) { const k = benchKosong(u.ahli.length); if (k) { k.forEach((x, i) => { x.isi = u.ahli[i]; }); u.hendak = k; u.laluan = laluan(u.ke, k[0].nod); if (!u.laluan.length && u.ke !== k[0].nod) u.laluan = []; } }
      }
    } else if (u.mod === 'borak') {
      const n = u.ahli.length, cx = u.x + Math.cos(u.hala) * u.sisi, cz = u.z - Math.sin(u.hala) * u.sisi, R = n < 2 ? 0 : (u.ahli.some((o) => o.berpayung) ? 0.85 : 0.55) + (n > 2 ? 0.1 : 0);
      u.ahli.forEach((o, a) => { const s = u.hala + a / n * PI * 2 + PI / 2; keTitik(o, cx + Math.sin(s) * R, cz + Math.cos(s) * R, 0.9, dt, n > 1 ? s + PI : u.hala + PI / 2); });
      sembang(u, dt, hujan); if (n > 1 && Math.random() < dt * 0.04) pilih(u.ahli).lambai = 1.6;
      if (u.baki < 0) { u.mod = 'jalan'; u.baki = rnd(12, 30); u.ahli.forEach((o) => { o.baca = false; }); }
    } else if (u.mod === 'ke-bangku') {
      let sampai = true; for (const o of u.ahli) { const k = o.kerusi; if (keTitik(o, k.depan[0], k.depan[1], u.laju, dt, k.ry) > 0.12 || Math.abs(kecil(k.ry - o.ry)) > 0.25) sampai = false; }
      if (sampai) { u.mod = 'duduk'; u.baki = rnd(22, 60); u.ahli.forEach((o) => { o.duduk = true; o.baca = o.buku || Math.random() < 0.4; }); }
    } else if (u.mod === 'duduk') {
      for (const o of u.ahli) keTitik(o, o.kerusi.x, o.kerusi.z, 0.8, dt, null);
      for (const o of u.ahli) o.ry = o.kerusi.ry;
      sembang(u, dt, hujan);
      if (u.baki < 0) { u.mod = 'bangun'; u.baki = 1.3; u.ahli.forEach((o) => { o.duduk = false; o.baca = false; }); }
    } else if (u.mod === 'bangun') {
      for (const o of u.ahli) { const k = o.kerusi; keTitik(o, k.depan[0], k.depan[1], 0.8, dt, k.ry); }
      if (u.baki < 0) { const nod = u.ahli[0].kerusi.nod; lepaskan(u); u.x = NOD[nod][0]; u.z = NOD[nod][1]; const o = u.ahli[0]; u.dari = nod; u.ke = nodRawak(nod);
        // Kembali ke laluan dari kedudukan semasa, bukan melompat ke nod
        const [ax, az] = NOD[nod], [bx, bz] = NOD[u.ke], L = (bx - ax) ** 2 + (bz - az) ** 2, f = T.MathUtils.clamp(((o.x - ax) * (bx - ax) + (o.z - az) * (bz - az)) / L, 0, 1); u.x = ax + (bx - ax) * f; u.z = az + (bz - az) * f; u.hala = tengah(u); u.mod = 'jalan'; u.sisi = 0; u.baki = rnd(15, 35); }
    }
  }

  const kanan = V(), titik = V();
  /** Sasaran tangan dalam ruang avatar (x: kiri positif, z: hadapan). */
  const tg = (o, p, f, t, j) => { const q = o.kump.quaternion; return { w: 1, p: o.kump.localToWorld(V(...p)), f: V(...f).normalize().applyQuaternion(q), t: V(...t).normalize().applyQuaternion(q), j }; };
  function gerakTangan(o, u) {
    const a = o.av, lain = u.ahli.length > 1 ? u.ahli[u.giliran] : null; let capai = null;
    const baca = o.baca && !o.berpayung && (o.duduk || (u.mod === 'borak' && u.ahli.length === 1));
    o.bukuRiba.visible = !!baca; if (o.bukuDada) o.bukuDada.visible = !baca && !o.duduk;
    o.kump.updateWorldMatrix(true, false);
    if (baca) {
      o.bukuRiba.position.set(0, o.duduk ? 0.72 : 1.16, o.duduk ? 0.27 : 0.3);
      const y = o.duduk ? 0.7 : 1.13, z = o.duduk ? 0.22 : 0.25; capai = { w: 1, condong: o.duduk ? 0.12 : 0, pandang: o.kump.localToWorld(V(0, y, z + 0.06)), Left: tg(o, [0.17, y, z], [-0.5, 0.2, 1], [-0.5, 0.8, -0.2], 0.3), Right: tg(o, [-0.17, y, z], [0.5, 0.2, 1], [0.5, 0.8, -0.2], 0.3) };
    } else {
      // Memandang rakan yang sedang bercakap
      if (lain && lain !== o && (u.mod !== 'jalan' || u.giliran % 2 === 0)) capai = { w: 1, pandang: titik.set(lain.x, lain.duduk ? 1.15 : 1.55, lain.z).clone() };
      if (o.bukuDada && !o.duduk) capai = { ...(capai || { w: 1 }), Left: tg(o, [0.05, a.R.jenis === 'lelaki' ? 1.07 : 1.0, 0.25], [-1, 0.15, 0.05], [0, 0.15, -1], 0.35) };
    }
    a.R.capai = capai;
  }

  let dibina = false, bingkai = 0, masa = 0;
  return {
    kemas(dt, t, hujan, papar = true) {
      akar.visible = papar; if (!papar) return;
      if (!dibina) { dibina = true; rancang.forEach(wujud); muat(); }
      bingkai++; masa += dt;
      for (const o of semua) { o.px = o.x; o.pz = o.z; }
      for (const u of unit) gerakUnit(u, dt, hujan);
      for (const o of semua) { const v = o.duduk ? 0 : Math.hypot(o.x - o.px, o.z - o.pz) / Math.max(dt, 1e-3); o.laju += ((v > 0.12 ? Math.min(v, 2.6) : 0) - o.laju) * (1 - Math.exp(-dt * 8)); if (o.laju < 0.05) o.laju = 0; }
      // Jika kualiti automatik turun, kumpulan terakhir disorokkan supaya telefon kekal lancar
      const had = [4, 7, 10, 16][Math.min(3, tahap())]; let jumlah = 0;
      for (const u of unit) { jumlah += u.ahli.length; for (const o of u.ahli) o.sorok = jumlah > had; }
      kamera.getWorldDirection(kanan);
      semua.forEach((o, i) => {
        const a = o.av; if (!a) return; const u = o.unit; if (o.sorok) { o.kump.visible = false; return; }
        // Payung dibuka dan ditutup pada masa yang berlainan bagi setiap orang
        if (hujan !== o.berpayung) { o.tPayung -= dt; if (o.tPayung < 0) { o.berpayung = hujan; o.tPayung = rnd(0.2, 3.5); } }
        const dx = o.x - kamera.position.x, dz = o.z - kamera.position.z, jauh = Math.hypot(dx, dz), belok = kecil(o.ry - o.kump.rotation.y);
        o.kump.position.set(o.x, 0, o.z); o.kump.rotation.y = o.ry; o.kump.visible = jauh > 1.1;
        o.tunda += dt;
        // Di belakang kamera atau jauh: animasi dikemas kini lebih jarang
        const belakang = jauh > 4 && (dx * kanan.x + dz * kanan.z) / jauh < 0.15, selang = belakang ? 12 : jauh > 24 ? 4 : jauh > 11 ? 2 : 1;
        if ((bingkai + i) % selang) return;
        const d = Math.min(o.tunda, 0.25); o.tunda = 0;      // had cukup besar supaya langkah watak jauh tidak perlahan berbanding pergerakannya
        if (o.basikal) {
          const engkol = -u.jarakKayuh * 1.8; o.basikal.userData.kayuh(engkol, u.jarakKayuh); a.R.basikal = engkol;      // negatif: pedal atas menolak ke hadapan o.ponco.visible = o.berpayung;
          a.kemas(d, masa, { laju: 0 }); return;
        }
        a.R.aksi = o.duduk ? 'duduk' : null; a.R.payung = o.berpayung; a.R.tari = !o.duduk && !o.berpayung && !o.bukuDada && o.lambai > 0 && o.laju < 0.1 ? 'lambai' : null; if (o.lambai > 0) o.lambai -= d;
        gerakTangan(o, u);
        a.kemas(d, masa, { laju: o.laju, belok: T.MathUtils.clamp(belok * 4, -1, 1), bercakap: u.ahli.length > 1 && u.ahli[u.giliran] === o ? 1 : 0 });
      });
      for (let i = kata.length - 1; i >= 0; i--) {
        const k = kata[i]; if ((k.t -= dt) <= 0) { k.m.removeFromParent(); k.m.material.map.dispose(); k.m.material.dispose(); k.m.geometry.dispose(); kata.splice(i, 1); continue; }
        k.m.position.set(k.o.x, (k.o.duduk ? 1.5 : k.o.berpayung ? 2.3 : 1.92) + k.m.userData.t / 2, k.o.z); k.m.quaternion.copy(kamera.quaternion);
      }
    },
    /** Pejalan kaki yang sedang di atas lantai (untuk kesan tapak kaki). */
    pejalan: () => semua.filter((o) => o.av && !o.sorok && !o.basikal && !o.duduk),
    /** Untuk ujian. */
    senarai: () => unit.map((u) => ({ jenis: u.jenis, mod: u.mod, ahli: u.ahli.map((o) => ({ x: +o.x.toFixed(1), z: +o.z.toFixed(1), sedia: !!o.av, duduk: o.duduk, payung: o.berpayung, baju: o.baju, buku: o.buku, beg: o.beg })) })), unit,
  };
}
