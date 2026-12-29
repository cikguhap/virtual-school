// Stesen Orbit dengan model headless Blender (aset/lobi-orbit.glb): dek pemerhatian di atas Bumi.
// Kedudukan pintu, halangan, tempat duduk dan had kamera sama dengan orbit.js.
import * as T from 'three';
import { tekstur, hdri, bahan, cahaya, jejaring, kotak, banyak, susunGerbang, pintuCahaya, pantulan, matahari, lampu, rata, labelBilik, warnaBilik } from './alat.js';
import { kelengkapan } from './perabot.js';
import { REPLIKA } from './pusat.js';
import { muatModel } from './model-blender.js';
import { kosmik } from './alam-kosmik.js';
import { panel, dalamStesen, pasuStesen } from './stesen.js';

const PI = Math.PI;

export async function orbit(s, bilik, { ringan = false } = {}) {
  s.environment = await hdri('studio'); s.environmentIntensity = 0.17; s.background = new T.Color('#010204');
  const [bumi, awan, MB] = await Promise.all([tekstur('bumi.webp'), tekstur('awan.webp'), muatModel(ringan, 'orbit')]);
  const putih = bahan({ color: '#a9b0b7', roughness: 0.34, metalness: 0.12 }), kelabu = bahan({ color: '#6d747c', roughness: 0.42, metalness: 0.65 }), gelap = bahan({ color: '#1d2126', roughness: 0.35, metalness: 0.7 });
  const pl = panel(12, { n: 4, dasar: 128, ragam: 14, bolong: 0.05 }), pd = panel(27, { n: 4, dasar: 172, ragam: 18, bolong: 0.2 }); for (const x of [pl.map, pl.bump]) x.repeat.set(5, 5); for (const x of [pd.map, pd.bump]) x.repeat.set(18, 0.5);
  s.add(rata(jejaring(new T.CircleGeometry(12, 72), bahan({ map: pl.map, bumpMap: pl.bump, bumpScale: 0.6, color: '#7d8894', roughness: 0.36, metalness: 0.35 }))));
  const p = pantulan(new T.CircleGeometry(12, 72), { kuat: 0.5, kabur: 0.012 }); s.add(p);
  s.add(rata(jejaring(new T.RingGeometry(3.05, 3.12, 90), cahaya('#cfeaff', 2.4), 0, 0.012, 0, false)));
  // Rusuk melengkung dari lantai ke gelang siling
  const b = new T.Shape(); const luar = [], dalam = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * PI / 2; luar.push([Math.cos(a) * 9 + 3, Math.sin(a) * 6.4]); dalam.push([Math.cos(a) * 8.5 + 3, Math.sin(a) * 5.95]); }
  b.moveTo(...luar[0]); luar.slice(1).forEach((p) => b.lineTo(...p)); dalam.reverse().forEach((p) => b.lineTo(...p));
  const rg = new T.ExtrudeGeometry(b, { depth: 0.34, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }); rg.translate(0, 0, -0.17);
  const rusuk = []; for (let i = 0; i < 12; i++) rusuk.push({ p: [0, 0, 0], r: [0, (i + 0.5) / 12 * PI * 2, 0] }); s.add(MB.banyak('rusuk', rusuk), MB.satu('gelang'));
  const gg = rg.clone(); gg.scale(0.993, 0.993, 0.09); s.add(banyak(gg, cahaya('#dff1ff', 1.7), rusuk.map((q) => ({ ...q })), false));
  const siling = jejaring(new T.CircleGeometry(2.9, 48), cahaya('#e8f4ff', 1.15), 0, 6.5, 0, false); siling.rotation.x = PI / 2; s.add(siling);
  // Kaca kubah dan panel dinding bawah
  const lat = new T.LatheGeometry(luar.map((p) => new T.Vector2(p[0], p[1])), 72); s.add(jejaring(lat, new T.MeshPhysicalMaterial({ color: '#9fc4e6', roughness: 0.05, transparent: true, opacity: 0.07, side: T.BackSide }), 0, 0, 0, false));
  s.add(jejaring(new T.CylinderGeometry(11.8, 11.95, 1, 72, 1, true), bahan({ map: pd.map, bumpMap: pd.bump, bumpScale: 1.5, roughness: 0.42, metalness: 0.25, side: T.DoubleSide }), 0, 0.5, 0));
  // Bumi dengan awan dan atmosfera; Sabah menghadap stesen
  const G = new T.Group(); G.position.set(9, -4.5, -62);
  const dunia = jejaring(new T.SphereGeometry(27, 96, 64), bahan({ map: bumi, roughness: 0.75 }), 0, 0, 0, false), aw = jejaring(new T.SphereGeometry(27.25, 96, 64), bahan({ color: '#fff', alphaMap: awan, transparent: true, roughness: 1, depthWrite: false }), 0, 0, 0, false);
  dunia.rotation.set(-0.72, -PI / 2 - 126 * PI / 180, 0); G.add(dunia, aw); aw.userData.gerak = (t) => { aw.rotation.y = t * 0.004; };
  for (const [R, sisi, k, p] of [[27.35, T.FrontSide, 1.1, 3.2], [28.9, T.BackSide, 1.7, 3.4]]) G.add(jejaring(new T.SphereGeometry(R, 96, 64), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: sisi, blending: T.AdditiveBlending, uniforms: { k: { value: k }, p: { value: p } },
    vertexShader: 'varying vec3 n,v;varying float h;void main(){n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);h=normal.x*-.62+normal.y*.55+normal.z*.56;gl_Position=projectionMatrix*q;}',
    fragmentShader: `uniform float k,p;varying vec3 n,v;varying float h;void main(){float d=${sisi === T.FrontSide ? '1.-abs(dot(n,v))' : 'abs(dot(n,v))*2.4'};gl_FragColor=vec4(vec3(.22,.5,1.)*pow(max(d,1e-4),p)*k*smoothstep(-.25,.5,h),1.);}` }), 0, 0, 0, false));
  s.add(G); const alam = kosmik(s, G, 27, ringan);
  const surya = matahari(s, '#fff6ea', 1.7, -26, 22, 20, 14); lampu(s, '#dcedff', 16, 0, 5.4, 0.5, 13);
  // Pintu kedap heksagon
  const hx = (R) => { const h = new T.Shape(); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * PI * 2; h[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R * 1.12); } h.closePath(); return h; };
  const pintu = susunGerbang(s, bilik, {}, (g, bl) => {
    const l2 = hx(1.33); l2.holes.push(hx(1.27)); const n = jejaring(new T.ExtrudeGeometry(l2, { depth: 0.05, bevelEnabled: false }), cahaya(warnaBilik(bl), 2.6), 0, 1.68, 0.22, false);
    const c = pintuCahaya(new T.ShapeGeometry(hx(1.28)), warnaBilik(bl), 0.42); c.position.y = 1.68; g.add(MB.satu('gerbang'), n, c);
    const t = labelBilik(bl, { terang: 1.35 }); t.position.set(0, 3.8, 0.285); t.scale.setScalar(0.95); g.add(t); g.scale.setScalar(0.92);
  });
  const podium = (b) => pasuStesen(b, putih, gelap), konsol = dalamStesen(s, putih, gelap, kelabu);
  const lengkap = kelengkapan(s, bilik, pintu, {
    lantai: { r: 11 }, kamera: { r: 11.3 }, pasu: podium, kaki: kelabu, tempat: bahan({ color: '#dfe5ea', roughness: 0.35 }), alas: 0.1, jalur: '#bfe8ff', pusat: { badan: putih, tepi: gelap, garis: '#8fdcff', holo: '#6fd2ff', tinggi: 2.35, replika: REPLIKA.orbit(bumi, awan) },
  });
  // Bangku dan pentas tengah: ganti bentuk kotak dengan model; kedudukan dan halangan daripada kelengkapan() kekal
  for (const o of s.children.filter((o) => o.isGroup && Math.abs(Math.abs(o.position.x) - 7.05) < 1e-3 && o.position.z === 1.75)) { o.clear(); o.add(MB.satu('bangku'), kotak(2.72, 0.018, 0.5, cahaya('#bfe8ff', 2.2), 0, 0.262, 0, false)); }
  const pt = lengkap.meja.g; pt.remove(pt.children[0]); pt.add(MB.satu('pentas'));
  lengkap.halangan.push(...konsol);
  return { bloom: [0.22, 0.5, 1.1], dedahan: 0.95, cat: 0.24, isi: ['#f4f8ff', 1.2], pintu, ...lengkap, pantulan: p, matahari: surya, lampuKecil: [], alam, ehap: { badan: '#f4f7fa', aksen: '#5fd0ff' } };
}
