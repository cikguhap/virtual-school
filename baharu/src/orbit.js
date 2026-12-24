// Stesen Orbit: dek pemerhatian di atas Bumi.
import * as T from 'three';
import { tekstur, hdri, bahan, cahaya, jejaring, kotak, banyak, rawak, susunGerbang, pintuCahaya, pantulan, matahari, lampu, rata, labelBilik, warnaBilik } from './alat.js';
import { kelengkapan } from './perabot.js';

const PI = Math.PI;
const V = (x, y, z) => new T.Vector3(x, y, z);

export async function orbit(s, bilik) {
  s.environment = await hdri('studio'); s.environmentIntensity = 0.17; s.background = new T.Color('#010204');
  const [bumi, awan] = await Promise.all([tekstur('bumi.webp'), tekstur('awan.webp')]);
  const putih = bahan({ color: '#a9b0b7', roughness: 0.34, metalness: 0.12 }), kelabu = bahan({ color: '#6d747c', roughness: 0.42, metalness: 0.65 }), gelap = bahan({ color: '#1d2126', roughness: 0.35, metalness: 0.7 });
  s.add(rata(jejaring(new T.CircleGeometry(12, 72), bahan({ color: '#4d555e', roughness: 0.32, metalness: 0.35 }))));
  const p = pantulan(new T.CircleGeometry(12, 72), { kuat: 0.5, kabur: 0.012 }); s.add(p);
  s.add(rata(jejaring(new T.RingGeometry(3.05, 3.12, 90), cahaya('#cfeaff', 2.4), 0, 0.012, 0, false)), rata(jejaring(new T.RingGeometry(5.6, 5.64, 90), gelap, 0, 0.011, 0, false)));
  const jalur = []; for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; jalur.push({ p: [Math.sin(a) * 8.8, 0.012, Math.cos(a) * 8.8], r: [0, a, 0] }); } s.add(banyak(new T.BoxGeometry(0.03, 0.004, 6.2), gelap, jalur, false));
  // Rusuk melengkung dari lantai ke gelang siling
  const b = new T.Shape(); const luar = [], dalam = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * PI / 2; luar.push([Math.cos(a) * 9 + 3, Math.sin(a) * 6.4]); dalam.push([Math.cos(a) * 8.5 + 3, Math.sin(a) * 5.95]); }
  b.moveTo(...luar[0]); luar.slice(1).forEach((p) => b.lineTo(...p)); dalam.reverse().forEach((p) => b.lineTo(...p));
  const rg = new T.ExtrudeGeometry(b, { depth: 0.34, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }); rg.translate(0, 0, -0.17);
  const rusuk = []; for (let i = 0; i < 12; i++) rusuk.push({ p: [0, 0, 0], r: [0, (i + 0.5) / 12 * PI * 2, 0] }); s.add(banyak(rg, putih, rusuk));
  const gg = rg.clone(); gg.scale(0.993, 0.993, 0.09); s.add(banyak(gg, cahaya('#dff1ff', 1.7), rusuk.map((q) => ({ ...q })), false));
  for (const [R, y, t] of [[3.1, 6.35, 0.3], [11.95, 0.35, 0.34], [10.5, 3.6, 0.1]]) { const g = jejaring(new T.TorusGeometry(R, t, 14, 90), putih, 0, y, 0); g.rotation.x = PI / 2; s.add(g); }
  const siling = jejaring(new T.CircleGeometry(2.9, 48), cahaya('#e8f4ff', 1.5), 0, 6.4, 0, false); siling.rotation.x = PI / 2; s.add(siling);
  // Kaca kubah dan panel dinding bawah
  const lat = new T.LatheGeometry(luar.map((p) => new T.Vector2(p[0], p[1])), 72); s.add(jejaring(lat, new T.MeshPhysicalMaterial({ color: '#9fc4e6', roughness: 0.05, transparent: true, opacity: 0.07, side: T.BackSide }), 0, 0, 0, false));
  s.add(jejaring(new T.CylinderGeometry(11.8, 11.95, 1, 72, 1, true), bahan({ color: '#c3cad1', roughness: 0.4, metalness: 0.2, side: T.DoubleSide }), 0, 0.5, 0));
  // Bumi dengan awan dan atmosfera; Sabah menghadap stesen
  const G = new T.Group(); G.position.set(9, -4.5, -62);
  const dunia = jejaring(new T.SphereGeometry(27, 96, 64), bahan({ map: bumi, roughness: 0.75 }), 0, 0, 0, false), aw = jejaring(new T.SphereGeometry(27.25, 96, 64), bahan({ color: '#fff', alphaMap: awan, transparent: true, roughness: 1, depthWrite: false }), 0, 0, 0, false);
  dunia.rotation.set(-0.72, -PI / 2 - 126 * PI / 180, 0); G.add(dunia, aw); aw.userData.gerak = (t) => { aw.rotation.y = t * 0.004; };
  for (const [R, sisi, k, p] of [[27.35, T.FrontSide, 1.1, 3.2], [28.9, T.BackSide, 1.7, 3.4]]) G.add(jejaring(new T.SphereGeometry(R, 96, 64), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: sisi, blending: T.AdditiveBlending, uniforms: { k: { value: k }, p: { value: p } },
    vertexShader: 'varying vec3 n,v;varying float h;void main(){n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);h=normal.x*-.62+normal.y*.55+normal.z*.56;gl_Position=projectionMatrix*q;}',
    fragmentShader: `uniform float k,p;varying vec3 n,v;varying float h;void main(){float d=${sisi === T.FrontSide ? '1.-abs(dot(n,v))' : 'abs(dot(n,v))*2.4'};gl_FragColor=vec4(vec3(.22,.5,1.)*pow(d,p)*k*smoothstep(-.25,.5,h),1.);}` }), 0, 0, 0, false));
  s.add(G); const r = rawak(4), bt = new Float32Array(2600 * 3); for (let i = 0; i < 2600; i++) { const v = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(180); bt.set([v.x, v.y, v.z], i * 3); }
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(bt, 3)); s.add(new T.Points(bg, new T.PointsMaterial({ size: 1.5, sizeAttenuation: false, color: '#cfdcf0', transparent: true, opacity: 0.8 })));
  const surya = matahari(s, '#fff6ea', 1.7, -26, 22, 20, 14); lampu(s, '#dcedff', 16, 0, 5.4, 0.5, 13);
  // Pintu kedap heksagon
  const hx = (R) => { const h = new T.Shape(); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * PI * 2; h[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R * 1.12); } h.closePath(); return h; };
  const pintu = susunGerbang(s, bilik, {}, (g, bl) => {
    const l = hx(1.62); l.holes.push(hx(1.3)); const f = jejaring(new T.ExtrudeGeometry(l, { depth: 0.5, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }), putih, 0, 1.68, -0.25);
    const l2 = hx(1.33); l2.holes.push(hx(1.27)); const n = jejaring(new T.ExtrudeGeometry(l2, { depth: 0.05, bevelEnabled: false }), cahaya(warnaBilik(bl), 2.6), 0, 1.68, 0.27, false);
    const c = pintuCahaya(new T.ShapeGeometry(hx(1.28)), warnaBilik(bl), 0.42); c.position.y = 1.68; g.add(f, n, c, kotak(2.5, 0.14, 1.1, kelabu, 0, 0.07, 0.1));
    g.add(kotak(2.2, 0.56, 0.08, gelap, 0, 3.78, 0.25)); const t = labelBilik(bl, { terang: 1.35 }); t.position.set(0, 3.78, 0.3); g.add(t); g.scale.setScalar(0.92);
  });
  const podium = (b) => {
    const m = new T.Group(); m.add(jejaring(new T.CylinderGeometry(0.26, 0.36, 0.8, 32), putih, 0, 0.4, 0), jejaring(new T.CylinderGeometry(0.4, 0.36, 0.06, 40), gelap, 0, 0.83, 0));
    const c = jejaring(new T.TorusGeometry(0.39, 0.01, 8, 48), cahaya('#8fdcff', 2.4), 0, 0.87, 0, false); c.rotation.x = PI / 2;
    const gl = jejaring(new T.IcosahedronGeometry(0.24, 2), new T.MeshBasicMaterial({ color: new T.Color('#7fd6ff').multiplyScalar(1.2), wireframe: true, transparent: true, opacity: 0.4 }), 0, 1.28, 0, false); gl.userData.gerak = (t) => { gl.rotation.y = t * 0.4 * (b % 2 ? 1 : -1); }; m.add(c, gl); return m;
  };
  const lengkap = kelengkapan(s, bilik, pintu, {
    pasu: podium, kaki: kelabu, tempat: bahan({ color: '#dfe5ea', roughness: 0.35 }), alas: 0.1, jalur: '#bfe8ff', meja: { badan: putih, atas: gelap, garis: '#8fdcff', tulis: '#ffffff', model: '#c9d6e2' },
  });
  return { bloom: [0.22, 0.5, 1.1], dedahan: 0.95, cat: 0.24, isi: ['#f4f8ff', 1.2], pintu, ...lengkap, pantulan: p, matahari: surya, lampuKecil: [], ehap: { badan: '#f4f7fa', aksen: '#5fd0ff' } };
}
