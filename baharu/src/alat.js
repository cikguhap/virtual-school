// Alat binaan bersama: tekstur, bahan, gerbang, tumbuhan, lantai pantulan dan avatar.
import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';

/** Alamat fail dalam baharu/aset, tidak bergantung pada alamat halaman. */
export const aset = (n) => new URL('../aset/' + n, import.meta.url).href;
const pemuat = new T.TextureLoader(), simpanan = new Map();
export function tekstur(fail, { ulang = [1, 1], warna = true, putar = 0 } = {}) {
  const k = [fail, ulang, warna, putar].join();
  if (simpanan.has(k)) return simpanan.get(k);
  const p = pemuat.loadAsync(aset(fail)).then((t) => {
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...ulang); t.rotation = putar; t.anisotropy = 8;
    if (warna) t.colorSpace = T.SRGBColorSpace;
    return t;
  });
  simpanan.set(k, p); return p;
}
export async function hdri(nama) {
  const k = 'hdri-' + nama;
  if (!simpanan.has(k)) simpanan.set(k, import(`../aset/${k}.js`).then((m) => {
    const b = atob(m.default.split(',')[1]), u = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    const d = new EXRLoader().parse(u.buffer);
    const t = new T.DataTexture(d.data, d.width, d.height, d.format, d.type);
    t.colorSpace = T.LinearSRGBColorSpace; t.minFilter = t.magFilter = T.LinearFilter; t.mapping = T.EquirectangularReflectionMapping; t.needsUpdate = true;
    return t;
  }));
  return simpanan.get(k);
}

export const bahan = (o) => new T.MeshStandardMaterial(o);
export const cahaya = (w, k = 1) => new T.MeshBasicMaterial({ color: new T.Color(w).multiplyScalar(k) });
export async function kayu(nama, ulang, o = {}) {
  const [map, normalMap] = await Promise.all([tekstur(nama + '.webp', { ulang }), tekstur(nama + '-n.webp', { ulang, warna: false })]);
  return bahan({ map, normalMap, roughness: 0.62, ...o });
}
export function jejaring(g, m, x = 0, y = 0, z = 0, bayang = true) {
  const j = new T.Mesh(g, m); j.position.set(x, y, z); j.castShadow = j.receiveShadow = bayang; return j;
}
export const kotak = (w, h, d, m, x, y, z, b) => jejaring(new T.BoxGeometry(w, h, d), m, x, y, z, b);
export function banyak(g, m, letak, bayang = true) {          // [{p, r, s, w}] -> InstancedMesh
  const j = new T.InstancedMesh(g, m, letak.length), o = new T.Object3D();
  letak.forEach((l, i) => {
    o.position.set(...l.p); o.rotation.set(...(l.r || [0, 0, 0])); if (l.s?.length) o.scale.set(...l.s); else o.scale.setScalar(l.s || 1);
    o.updateMatrix(); j.setMatrixAt(i, o.matrix); if (l.w) j.setColorAt(i, new T.Color(l.w));
  });
  j.castShadow = j.receiveShadow = bayang; j.computeBoundingSphere(); return j;
}
/** Sofa lengkung berhujung bulat. */
export function sofa(kain, kaki, a = 1.9, R = 1.5) {
  const g = new T.Group(), s = new T.Shape(); s.absarc(0, 0, R + 0.32, 0, a, false); s.absarc(Math.cos(a) * R, Math.sin(a) * R, 0.32, a, a + Math.PI, false); s.absarc(0, 0, R - 0.32, a, 0, true); s.absarc(R, 0, 0.32, Math.PI, Math.PI * 2, false);
  const b = jejaring(new T.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 5, curveSegments: 40 }), kain); b.rotation.x = -Math.PI / 2; b.position.y = 0.22;
  const k = jejaring(new T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false, curveSegments: 40 }), kaki); k.rotation.x = -Math.PI / 2; k.scale.set(0.97, 0.97, 1); g.add(b, k); return g;
}
export function rawak(b) { return () => { b = (b * 16807) % 2147483647; return b / 2147483647; }; }

export const rata = (g) => { g.rotation.x = -Math.PI / 2; return g; };
export function matahari(s, warna, kuat, x, y, z, r = 13) {
  const m = new T.DirectionalLight(warna, kuat); m.position.set(x, y, z); m.castShadow = true;
  Object.assign(m.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 60 }); m.shadow.mapSize.set(2048, 2048); m.shadow.bias = -0.0004; m.shadow.normalBias = 0.03; m.shadow.radius = 5;
  s.add(m, m.target); return m;
}
export const lampu = (s, w, k, x, y, z, j = 9) => { const l = new T.PointLight(w, k, j, 1.8); l.position.set(x, y, z); s.add(l); return l; };
const NOTA = { pbs: 'Peperiksaan dan pentaksiran', erph: 'Rancangan pengajaran', disiplin: 'Disiplin dan pengawas' };
const nota = (b) => (b.jenis === 'akan-datang' ? 'Akan datang' : b.pilihan?.length ? b.pilihan.map((p) => p.nama).join(' · ') : NOTA[b.id] || 'Masuk');
export const labelBilik = (b, o) => papan([[b.nama, 118, 0.38], [nota(b), 60, 0.76, 500]], 2, 0.5, o);
export const warnaBilik = (b) => (b.jenis === 'akan-datang' ? '#6f7885' : b.warna);

/** Papan teks lutsinar (kanvas) untuk papan tanda. */
export function teks(baris, { l = 1024, t = 256, warna = '#fff', terang = 1, latar = null } = {}) {
  const c = document.createElement('canvas'); c.width = l; c.height = t; const x = c.getContext('2d');
  if (latar) { x.fillStyle = latar; x.fillRect(0, 0, l, t); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = warna;
  baris.forEach(([s, saiz, y, tebal = 700]) => {
    let z = saiz; do { x.font = `${tebal} ${z}px "Segoe UI", Roboto, sans-serif`; z -= 2; } while (x.measureText(s).width > l * 0.94);
    x.fillText(s, l / 2, t * y);
  });
  const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 8;
  return new T.MeshBasicMaterial({ map: m, transparent: true, color: new T.Color(terang, terang, terang), depthWrite: false });
}
export function papan(baris, l, t, o = {}) {
  return jejaring(new T.PlaneGeometry(l, t), teks(baris, { l: 1024, t: Math.round(1024 * t / l), ...o }), 0, 0, 0, false);
}

/** Gerbang dalam lengkung menghadap pusat (0, pusatZ). Susunan sama bagi semua gaya. Pulangkan [{bilik, x, z, a, g}]. */
export function susunGerbang(adegan, bilik, { jejari = 8.1, sudut = 0.36, pusatZ = 1 }, bina) {
  return bilik.map((b, i) => {
    const a = (i - (bilik.length - 1) / 2) * sudut, g = new T.Group();
    g.position.set(Math.sin(a) * jejari, 0, pusatZ - Math.cos(a) * jejari); g.rotation.y = -a;
    bina(g, b, i); adegan.add(g); return { bilik: b, x: g.position.x, z: g.position.z, a, g };
  });
}
/** Permukaan gerbang: cahaya lembut beralun, bukan warna rata. */
export function pintuCahaya(geo, warna, kuat = 1) {
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: { value: 0 }, w: { value: new T.Color(warna) }, k: { value: kuat } },
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float t,k;uniform vec3 w;varying vec3 p;
      void main(){vec2 q=p.xy;float a=0.;for(int i=0;i<4;i++){float f=float(i);q+=.35*vec2(sin(q.y*1.9+t*.5+f*1.7),cos(q.x*2.1-t*.4+f));a+=.25*(.5+.5*sin(q.x*2.+q.y*1.4+f));}
      vec3 c=w*(.35+1.3*a*a)+vec3(1.)*pow(a,6.)*.5;gl_FragColor=vec4(c*k,.62+.3*a);}`,
  });
  const j = jejaring(geo, m, 0, 0, 0, false); j.userData.gerak = (t) => { m.uniforms.t.value = t; }; return j;
}

/** Pantulan lantai kabur (Reflector) di atas lantai PBR. */
export function pantulan(geo, { kuat = 0.4, kabur = 0.012, riak = 0, riakPeta = null, y = 0.006, saiz = 640 } = {}) {
  const r = new Reflector(geo, {
    textureWidth: saiz, textureHeight: saiz, clipBias: 0.003, multisample: 0,
    shader: {
      name: 'PantulanLantai',
      uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, kuat: { value: kuat }, kabur: { value: kabur }, riak: { value: riak }, peta: { value: null }, ada: { value: riakPeta ? 1 : 0 } },
      vertexShader: 'uniform mat4 textureMatrix;varying vec4 u;varying vec3 d;void main(){u=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);d=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `uniform sampler2D tDiffuse,peta;uniform float kuat,kabur,riak,ada;varying vec4 u;varying vec3 d;
        void main(){vec2 q=u.xy/u.w;float basah=1.;if(ada>.5){vec3 n=texture2D(peta,d.xz*.22).xyz*2.-1.;q+=n.xy*riak;basah=smoothstep(-.35,.4,texture2D(peta,d.xz*.035).x*2.-1.);}
        vec3 c=vec3(0.);float s=0.;for(int i=0;i<13;i++){float f=float(i);float a=f*2.4;float r=sqrt(f/13.);vec2 o=vec2(cos(a),sin(a)*1.8)*r*kabur;float g=1.-r*.6;c+=min(texture2D(tDiffuse,q+o).rgb,vec3(1.7))*g;s+=g;}
        vec3 v=normalize(cameraPosition-d);float fr=.35+.65*pow(1.-clamp(v.y,0.,1.),2.5);gl_FragColor=vec4(c/s,clamp(kuat*fr*mix(.45,1.,basah),0.,1.));}`,
    },
  });
  r.material.transparent = true; r.material.depthWrite = false; r.rotation.x = -Math.PI / 2; r.position.y = y; r.renderOrder = 1;
  if (riakPeta) r.material.uniforms.peta.value = riakPeta;
  return r;
}

// ---------- Tumbuhan ----------
function geoDaun(p, l, lentur = 0.5, nl = 4, np = 8) {
  const g = new T.PlaneGeometry(l, p, nl, np); g.translate(0, p / 2, 0); const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const v = a.getY(i) / p, u = a.getX(i) / l;
    a.setXYZ(i, a.getX(i) * Math.pow(Math.sin(Math.PI * Math.min(0.985, v * 0.9 + 0.08)), 0.8), a.getY(i) * (1 - lentur * 0.35 * v), v * v * p * lentur + Math.abs(u) * l * 0.35);
  }
  g.computeVertexNormals(); return g;
}
const hijau = ['#2f5a2c', '#3c6e35', '#4b7f3e', '#274d2a', '#5c8c45'];
export function pokokPasu(b = 7, s = 1, pasu = '#d9d4ca') {
  const g = new T.Group(), r = rawak(b), n = 34;
  g.add(jejaring(new T.LatheGeometry([[0, 0], [0.24, 0], [0.3, 0.1], [0.34, 0.5], [0.31, 0.52], [0.29, 0.46], [0, 0.46]].map((p) => new T.Vector2(...p)), 32), bahan({ color: pasu, roughness: 0.7 })));
  g.add(banyak(geoDaun(1.15, 0.24, 0.75), bahan({ side: T.DoubleSide, roughness: 0.48 }), Array.from({ length: n }, (_, i) => ({
    p: [(r() - 0.5) * 0.14, 0.44, (r() - 0.5) * 0.14], r: [0.1 + r() * 0.75 * (i / n + 0.2), r() * 6.28, 0], s: 0.6 + r() * 0.65, w: hijau[(r() * 5) | 0] }))));
  g.children[1].geometry.attributes.position.needsUpdate = true;
  g.scale.setScalar(s); return g;
}
export function pokok(b = 3, t = 4.2, jejari = 1.5, jauh = false) {   // jauh: daun ringan tanpa bayang
  const g = new T.Group(), r = rawak(b), kulit = bahan({ color: '#6d5a48', roughness: 0.95 });
  const L = new T.CatmullRomCurve3([[0, 0, 0], [0.08, t * 0.3, 0.03], [-0.05, t * 0.55, -0.04], [0.04, t * 0.8, 0]].map((p) => new T.Vector3(...p)));
  g.add(jejaring(new T.TubeGeometry(L, 14, 0.085, 9), kulit));
  const daun = [];
  for (let i = 0; i < 9; i++) {
    const a = r() * 6.28, e = new T.Vector3(Math.cos(a) * jejari * (0.35 + r() * 0.5), t * (0.72 + r() * 0.3), Math.sin(a) * jejari * (0.35 + r() * 0.5));
    g.add(jejaring(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, t * 0.5 + r() * t * 0.2, 0), e.clone().multiplyScalar(0.55).setY(e.y * 0.86), e]), 8, 0.028, 5), kulit));
    for (let k = 0; k < 170; k++) {
      const u = r() * 6.28, c = r() * 2 - 1, q = Math.cbrt(r()) * 0.75, s = Math.sqrt(1 - c * c);
      daun.push({ p: [e.x + Math.cos(u) * s * q, e.y + c * q * 0.62, e.z + Math.sin(u) * s * q], r: [r() * 3, r() * 6.28, r() * 3], s: 0.7 + r() * 0.8, w: hijau[(r() * 5) | 0] });
    }
  }
  g.add(banyak(jauh ? geoDaun(0.19, 0.09, 0.3, 2, 2) : geoDaun(0.19, 0.09, 0.3), bahan({ side: T.DoubleSide, roughness: 0.55 }), daun, !jauh)); return g;
}
export function kelapa(b = 2, t = 6) {
  const g = new T.Group(), r = rawak(b), c = 0.9 + r();
  const L = new T.CatmullRomCurve3([[0, 0, 0], [c * 0.25, t * 0.35, 0], [c * 0.7, t * 0.75, 0], [c, t, 0]].map((p) => new T.Vector3(...p)));
  g.add(jejaring(new T.TubeGeometry(L, 24, 0.13, 9), bahan({ color: '#7a6855', roughness: 1 })));
  const bilah = [], o = new T.Object3D(), v = new T.Vector3();
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4, naik = 0.55 - (i / 17) * 1.15, P = 2.5 + r() * 0.4;
    for (let k = 3; k < 34; k++) for (const s of [-1, 1]) {
      const u = k / 34, x = u * P * Math.cos(naik * 0.6), y = u * P * naik - u * u * 1.5;
      v.set(x, y, 0).applyAxisAngle(new T.Vector3(0, 1, 0), a);
      bilah.push({ p: [c + v.x, t + v.y, v.z], r: [s * (1.25 + 0.25 * r()), -s * 0 + a + s * (0.45 + u * 0.3) * -1, 0], s: [1, 0.95 * Math.sin(Math.PI * (0.12 + u * 0.8)) + 0.15, 1], w: hijau[(r() * 5) | 0] });
    }
  }
  g.add(banyak(geoDaun(0.72, 0.055, 0.35), bahan({ side: T.DoubleSide, roughness: 0.5 }), bilah)); return g;
}

