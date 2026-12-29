// Observatori Terumbu dengan model headless Blender (aset/lobi-terumbu.glb): kubah kaca di dasar laut Semporna.
// Kedudukan pintu, halangan, tempat duduk dan had kamera sama dengan terumbu.js.
import * as T from 'three';
import { tekstur, hdri, bahan, cahaya, jejaring, kotak, banyak, rawak, papan, susunGerbang, pintuCahaya, pantulan, matahari, lampu, rata, labelBilik, warnaBilik } from './alat.js';
import { pokokPasu } from './pasu.js';
import { kelengkapan } from './perabot.js';
import { REPLIKA } from './pusat.js';
import { muatModel } from './model-blender.js';
import { laut, penyuReplika } from './alam-laut.js';

const PI = Math.PI;
const V = (x, y, z) => new T.Vector3(x, y, z);

export async function terumbu(s, bilik, { ringan = false } = {}) {
  s.environment = await hdri('lobby'); s.environmentIntensity = 0.2; s.background = new T.Color('#0b5c78'); s.fog = new T.FogExp2('#0d6785', 0.03);
  const [ps, kau, kon, konN, psN, MB] = await Promise.all([tekstur('h-pasir.webp', { ulang: [34, 34] }), tekstur('kaustik.webp', { ulang: [3, 3], warna: false }), tekstur('konkrit.webp', { ulang: [5, 5] }), tekstur('konkrit-n.webp', { ulang: [5, 5], warna: false }), tekstur('h-pasir-n.webp', { ulang: [34, 34], warna: false }), muatModel(ringan, 'terumbu')]);
  // Laut: kecerunan cahaya dari permukaan
  s.add(jejaring(new T.SphereGeometry(75, 40, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float t;varying vec3 p;void main(){float h=p.y;vec3 c=mix(vec3(.004,.05,.085),vec3(.02,.27,.36),smoothstep(-.25,.35,h));c=mix(c,vec3(.32,.83,.9),pow(smoothstep(.1,1.,h),1.5));float a=atan(p.x,-p.z);float s=sin(a*23.+t*.25)*sin(a*41.-t*.18)*sin(a*9.+1.);c+=vec3(.3,.6,.62)*max(0.,s)*smoothstep(.0,.75,h)*.55;gl_FragColor=vec4(c,1.);}` }), 0, 0, 0, false));
  s.children.at(-1).userData.gerak = (t) => { s.children.find((o) => o.material?.uniforms?.t && o.geometry.type === 'SphereGeometry').material.uniforms.t.value = t; };
  const kaustik = (m, k, u = 0.16) => { m.onBeforeCompile = (x) => { x.uniforms.kau = { value: kau }; x.uniforms.kt = masa; x.vertexShader = x.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nwp=(modelMatrix*wq).xyz;'); x.fragmentShader = x.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;uniform sampler2D kau;uniform float kt;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nvec2 kq=wp.xz*${u.toFixed(3)}+wp.y*.07;float kc=min(texture2D(kau,kq+kt*vec2(.013,.009)).r,texture2D(kau,kq*1.23-kt*vec2(.011,.015)).r);totalEmissiveRadiance+=diffuseColor.rgb*vec3(.55,1.,.95)*kc*${k.toFixed(2)};`); }; return m; };
  const masa = { value: 0 }, jam = new T.Object3D(); jam.userData.gerak = (t) => { masa.value = t; }; s.add(jam);
  s.add(rata(jejaring(new T.CircleGeometry(10.6, 72), kaustik(bahan({ map: kon, normalMap: konN, color: '#7f959b', roughness: 0.38 }), 2.6))));
  const p = pantulan(new T.CircleGeometry(10.6, 72), { kuat: 0.5, kabur: 0.014 }); s.add(p);
  const surya = matahari(s, '#bdf4ff', 2.3, 3, 18, 4, 13); s.add(new T.HemisphereLight('#7fdcea', '#12333c', 0.9));
  // Kubah kaca berusuk keluli
  const R = 10.6, keluli = kaustik(bahan({ color: '#39464d', roughness: 0.38, metalness: 0.75 }), 0.6), tembaga = bahan({ color: '#b98a55', roughness: 0.3, metalness: 0.95 });
  kaustik(MB.bahan.logam, 0.6); kaustik(MB.bahan.emas, 0.5); s.add(MB.banyak('rusuk', Array.from({ length: 18 }, (_, i) => ({ p: [0, 0, 0], r: [0, i / 9 * PI, 0] }))), MB.satu('gelang'));
  s.add(rata(jejaring(new T.RingGeometry(R - 0.62, R - 0.55, 90), cahaya('#a8fbff', 2), 0, 0.012, 0, false)));
  s.add(jejaring(new T.SphereGeometry(R, 48, 24, 0, PI * 2, 0, PI / 2), new T.MeshPhysicalMaterial({ color: '#bff4ff', roughness: 0.03, transparent: true, opacity: 0.07, side: T.BackSide, depthWrite: false }), 0, 0, 0, false));
  // Dasar laut, batu dan karang
  const dg = new T.PlaneGeometry(130, 130, 90, 90), da = dg.attributes.position; for (let i = 0; i < da.count; i++) { const x = da.getX(i), y = da.getY(i), d = Math.hypot(x, y); da.setZ(i, d < 12 ? -0.35 : (Math.sin(x * 0.21) * Math.cos(y * 0.17) * 1.1 + Math.sin(x * 0.7 + y * 0.5) * 0.18 + Math.max(0, d - 15) * 0.09)); } dg.computeVertexNormals();
  s.add(rata(jejaring(dg, kaustik(bahan({ map: ps, normalMap: psN, normalScale: new T.Vector2(0.8, 0.8), color: '#e6dcc0', roughness: 1 }), 1.5, 0.09))));
  const alam = await laut(s, kaustik, ringan);
  // Pintu kedap bulat
  const pintu = susunGerbang(s, bilik, {}, (g, b) => {
    g.add(MB.satu('gerbang'), jejaring(new T.TorusGeometry(1.185, 0.026, 8, 72), cahaya(warnaBilik(b), 3), 0, 1.55, 0.12, false));
    const c = pintuCahaya(new T.CircleGeometry(1.19, 60), warnaBilik(b), 0.46); c.position.y = 1.55; g.add(c); const t = labelBilik(b, { terang: 1.4 }); t.position.set(0, 3.4, 0.05); t.scale.setScalar(0.95); g.add(t); g.scale.setScalar(0.92);
  });
  const np = MB.satu('nama'); np.position.set(0, 4.75, -7.4); s.add(np);
  const nama = papan([['Virtual School', 124, 0.34], ['SMK Bugaya II, Semporna', 60, 0.82, 500]], 5, 0.95, { terang: 1.7 }); nama.position.set(0, 4.75, -7.4); nama.layers.set(1); s.add(nama);
  lampu(s, '#ffe6c8', 15, 1.6, 3, 3.4, 8); lampu(s, '#8ff0ff', 12, -3, 3.4, 0, 8);
  const lengkap = kelengkapan(s, bilik, pintu, {
    lantai: { r: 9.75 }, kamera: { r: 9.95 }, pasu: (b) => { const q = pokokPasu(b, 1.2, '#7d5a36'), a = q.children[0]; a.remove(a.children[0]); a.add(MB.satu('pasu')); return q; }, kaki: keluli, tempat: bahan({ color: '#1f6f78', roughness: 0.9 }), alas: 0.12, jalur: '#a8fbff', pusat: { badan: tembaga, garis: '#a8fbff', holo: '#7ff3ff', tinggi: 2.2, replika: REPLIKA.terumbu(alam.M, penyuReplika()) },
  });
  // Bangku dan pentas tengah: ganti bentuk kotak dengan model; kedudukan dan halangan daripada kelengkapan() kekal
  for (const o of s.children.filter((o) => o.isGroup && Math.abs(Math.abs(o.position.x) - 7.05) < 1e-3 && o.position.z === 1.75)) { o.clear(); o.add(MB.satu('bangku'), kotak(2.5, 0.018, 0.1, cahaya('#a8fbff', 2), 0, 0.34, 0, false)); }
  const pt = lengkap.meja.g; pt.remove(pt.children[0]); pt.add(MB.satu('pentas'));
  return { bloom: [0.26, 0.6, 1.25], dedahan: 0.98, cat: 0.24, isi: ['#ffe9d2', 1.0], pintu, ...lengkap, pantulan: p, matahari: surya, lampuKecil: [], alam, ehap: { badan: '#eef6f4', aksen: '#39e0d0' } };
}
