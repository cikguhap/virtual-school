// Observatori Terumbu: kubah kaca di dasar laut Semporna.
import * as T from 'three';
import { tekstur, hdri, bahan, cahaya, jejaring, kotak, banyak, rawak, papan, susunGerbang, pintuCahaya, pantulan, pokokPasu, matahari, lampu, rata, labelBilik, warnaBilik } from './alat.js';
import { kelengkapan } from './perabot.js';

const PI = Math.PI;
const V = (x, y, z) => new T.Vector3(x, y, z);

export async function terumbu(s, bilik) {
  s.environment = await hdri('lobby'); s.environmentIntensity = 0.2; s.background = new T.Color('#0b5c78'); s.fog = new T.FogExp2('#0d6785', 0.03);
  const [kau, kon, konN] = await Promise.all([tekstur('kaustik.webp', { ulang: [3, 3], warna: false }), tekstur('konkrit.webp', { ulang: [5, 5] }), tekstur('konkrit-n.webp', { ulang: [5, 5], warna: false })]);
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
  const L = new T.TorusGeometry(R, 0.085, 10, 60, PI); s.add(banyak(L, keluli, Array.from({ length: 9 }, (_, i) => ({ p: [0, 0, 0], r: [0, i / 9 * PI, 0] }))));
  for (const a of [0.3, 0.62, 0.95, 1.25]) { const g = jejaring(new T.TorusGeometry(Math.cos(a) * R, 0.06, 8, 90), keluli, 0, Math.sin(a) * R, 0); g.rotation.x = PI / 2; s.add(g); }
  const gl = jejaring(new T.TorusGeometry(R, 0.24, 14, 90), tembaga, 0, 0.12, 0); gl.rotation.x = PI / 2; s.add(gl, rata(jejaring(new T.RingGeometry(R - 0.62, R - 0.55, 90), cahaya('#a8fbff', 2), 0, 0.012, 0, false)));
  s.add(jejaring(new T.SphereGeometry(R, 48, 24, 0, PI * 2, 0, PI / 2), new T.MeshPhysicalMaterial({ color: '#bff4ff', roughness: 0.03, transparent: true, opacity: 0.07, side: T.BackSide, depthWrite: false }), 0, 0, 0, false));
  // Dasar laut, batu dan karang
  const r = rawak(31), dg = new T.PlaneGeometry(130, 130, 90, 90), da = dg.attributes.position; for (let i = 0; i < da.count; i++) { const x = da.getX(i), y = da.getY(i), d = Math.hypot(x, y); da.setZ(i, d < 12 ? -0.35 : (Math.sin(x * 0.21) * Math.cos(y * 0.17) * 1.1 + Math.sin(x * 0.7 + y * 0.5) * 0.18 + Math.max(0, d - 15) * 0.09)); } dg.computeVertexNormals();
  s.add(rata(jejaring(dg, kaustik(bahan({ color: '#b9ab86', roughness: 1 }), 1.7, 0.09))));
  const batu = [], cabang = [], kipas = [], otak = [], C = ['#e0745c', '#d9a24a', '#b4629b', '#7a6bc4', '#e7c5a5', '#4f9d8d'];
  for (let i = 0; i < 120; i++) {
    const a = r() * PI * 2, d = 12 + r() * 13, x = Math.sin(a) * d, z = -Math.cos(a) * d, y = Math.max(0, d - 15) * 0.09, w = C[(r() * 6) | 0], k = 0.6 + r() * 1.3;
    if (r() < 0.45) batu.push({ p: [x, y, z], r: [r() * 3, r() * 6, r() * 3], s: [k * 1.4, k, k * 1.2], w: '#6d6a5b' });
    if (i % 3 === 0) for (let q = 0; q < 18; q++) cabang.push({ p: [x + (r() - 0.5) * 0.5, y + 0.1, z + (r() - 0.5) * 0.5], r: [(r() - 0.5) * 1.7, r() * 6, (r() - 0.5) * 1.7], s: [k, k * (0.7 + r() * 0.8), k], w });
    else if (i % 3 === 1) otak.push({ p: [x, y + 0.1, z], r: [0, r() * 6, 0], s: [k, k * 0.72, k], w }); else for (let q = 0; q < 3; q++) kipas.push({ p: [x + r() * 0.8, y, z + r() * 0.8], r: [0, r() * 6, (r() - 0.5) * 0.4], s: k * 1.35, w });
  }
  const ks = (o = {}) => kaustik(bahan({ roughness: 0.9, ...o }), 1.0);
  const bg = new T.IcosahedronGeometry(1, 3), ba = bg.attributes.position; for (let i = 0; i < ba.count; i++) { const v = V(ba.getX(i), ba.getY(i), ba.getZ(i)), n = 1 + 0.16 * Math.sin(v.x * 4 + 1) * Math.sin(v.y * 5) + 0.09 * Math.sin(v.z * 9 + v.x * 6); ba.setXYZ(i, v.x * n, v.y * n, v.z * n); } bg.computeVertexNormals();
  const cy = new T.CylinderGeometry(0.035, 0.075, 1, 7); cy.translate(0, 0.5, 0);
  const og = new T.SphereGeometry(0.85, 36, 22), oa = og.attributes.position; for (let i = 0; i < oa.count; i++) { const v = V(oa.getX(i), oa.getY(i), oa.getZ(i)), n = 1 + 0.035 * Math.sin(v.x * 30 + 3 * Math.sin(v.z * 9)) * Math.cos(v.y * 20 + 3 * Math.sin(v.x * 8)); oa.setXYZ(i, v.x * n, v.y * n, v.z * n); } og.computeVertexNormals();
  const kg = new T.CircleGeometry(0.9, 22, 0.25, PI - 0.5), ka = kg.attributes.position; for (let i = 1; i < ka.count; i++) { const q = 1 + 0.14 * Math.sin(i * 2.3); ka.setXYZ(i, ka.getX(i) * q, ka.getY(i) * q, 0.1 * Math.sin(i * 0.9)); } kg.computeVertexNormals();
  s.add(banyak(bg, ks(), batu), banyak(cy, ks(), cabang), banyak(og, ks(), otak), banyak(kg, ks({ side: T.DoubleSide }), kipas));
  // Kawanan ikan
  const ig = new T.SphereGeometry(0.16, 16, 10); ig.scale(0.38, 0.72, 1.55); const ek = new T.BufferGeometry(); ek.setAttribute('position', new T.Float32BufferAttribute([0, 0, -0.2, 0, 0.13, -0.42, 0, -0.13, -0.42], 3)); ek.computeVertexNormals();
  const N = 170, info = Array.from({ length: N }, (_, i) => ({ k: i % 3, a: r() * 1.3, R: 13 + r() * 3.4, y: 2.4 + (i % 3) * 1.9 + r() * 1.6, s: 0.7 + r() * 0.8, f: r() * 6 })), im = bahan({ roughness: 0.3, metalness: 0.35 }), ik = [banyak(ig, im, info.map((q) => ({ p: [0, 0, 0], w: ['#ffd34d', '#c9e4ee', '#5fa8ff'][q.k] })), false), banyak(ek, bahan({ side: T.DoubleSide, roughness: 0.4 }), info.map((q) => ({ p: [0, 0, 0], w: ['#ffd34d', '#c9e4ee', '#5fa8ff'][q.k] })), false)], o = new T.Object3D();
  ik.forEach((j) => { j.frustumCulled = false; s.add(j); });
  ik[0].userData.gerak = (t) => { info.forEach((q, i) => { const d = q.k === 1 ? -1 : 1, a = q.a + q.k * 2.1 + 2.3 + d * t * (0.05 + q.k * 0.012); o.position.set(Math.sin(a) * q.R, q.y + Math.sin(t * 0.7 + q.f) * 0.18, Math.cos(a) * q.R); o.rotation.set(0, a + d * PI / 2 + Math.sin(t * 5 + q.f) * 0.09, 0); o.scale.setScalar(q.s); o.updateMatrix(); ik[0].setMatrixAt(i, o.matrix); ik[1].setMatrixAt(i, o.matrix); }); ik[0].instanceMatrix.needsUpdate = ik[1].instanceMatrix.needsUpdate = true; };
  // Pintu kedap bulat
  const pintu = susunGerbang(s, bilik, {}, (g, b) => {
    g.add(jejaring(new T.TorusGeometry(1.36, 0.17, 18, 72), tembaga, 0, 1.55, 0), jejaring(new T.TorusGeometry(1.18, 0.026, 8, 72), cahaya(warnaBilik(b), 3), 0, 1.55, 0.12, false), kotak(2.3, 0.3, 0.95, keluli, 0, 0.12, 0));
    g.add(banyak(new T.CylinderGeometry(0.045, 0.045, 0.08, 8), keluli, Array.from({ length: 16 }, (_, i) => ({ p: [Math.cos(i / 16 * PI * 2) * 1.36, 1.55 + Math.sin(i / 16 * PI * 2) * 1.36, 0.17], r: [PI / 2, 0, 0] }))));
    const c = pintuCahaya(new T.CircleGeometry(1.19, 60), warnaBilik(b), 0.46); c.position.y = 1.55; g.add(c, kotak(2.2, 0.58, 0.08, keluli, 0, 3.4, 0.02)); const t = labelBilik(b, { terang: 1.4 }); t.position.set(0, 3.4, 0.07); g.add(t); g.scale.setScalar(0.92);
  });
  const nama = papan([['Virtual School', 124, 0.34], ['SMK Bugaya II, Semporna', 60, 0.82, 500]], 5, 0.95, { terang: 1.7 }); nama.position.set(0, 4.75, -7.4); nama.layers.set(1); s.add(nama);
  lampu(s, '#ffe6c8', 15, 1.6, 3, 3.4, 8); lampu(s, '#8ff0ff', 12, -3, 3.4, 0, 8);
  const lengkap = kelengkapan(s, bilik, pintu, {
    pasu: (b) => pokokPasu(b, 1.2, '#7d5a36'), kaki: keluli, tempat: bahan({ color: '#1f6f78', roughness: 0.9 }), alas: 0.12, jalur: '#a8fbff', meja: { badan: tembaga, atas: bahan({ color: '#0f3a45', roughness: 0.35, metalness: 0.3 }), garis: '#a8fbff', tulis: '#ffffff', model: '#9fc9cc' },
  });
  return { bloom: [0.26, 0.6, 1.25], dedahan: 0.98, cat: 0.24, isi: ['#ffe9d2', 1.0], pintu, ...lengkap, pantulan: p, matahari: surya, lampuKecil: [], kameraBoleh: (x, y, z) => lengkap.kameraBoleh(x, y, z) && Math.hypot(x, z) < 9.9, ehap: { badan: '#eef6f4', aksen: '#39e0d0' } };
}
