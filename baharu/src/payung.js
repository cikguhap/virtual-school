// Payung hologram: terpancar dari tapak tangan (tangkai memanjang, kemudian kanopi mengembang) dan lenyap secara terbalik.
import * as T from 'three';

const PI = Math.PI, JEJARI = 0.6, DALAM = 0.2, BILAH = 8, ATAS = new T.Vector3(0, 1, 0);
const licin = T.MathUtils.smoothstep;

/** Kubah: titik pada bilah i (boleh pecahan) dan jarak q dari puncak (0..1); tepi melengkung masuk di antara bilah. */
function titik(i, q, v = new T.Vector3()) {
  const a = i / BILAH * PI * 2, cekung = 1 - 0.07 * q * q * Math.abs(Math.sin(i * PI)), r = JEJARI * Math.sin(q * PI * 0.46) / Math.sin(PI * 0.46) * cekung;
  return v.set(Math.cos(a) * r, -DALAM * q * q, Math.sin(a) * r);
}
function geometri() {
  const N = BILAH * 6, M = 8, p = [], u = [], x = [];
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const v = titik(i / 6, j / M); p.push(v.x, v.y, v.z); u.push(i / 6, j / M); }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; x.push(a, b, a + 1, a + 1, b, b + 1); }
  const kain = new T.BufferGeometry(); kain.setAttribute('position', new T.Float32BufferAttribute(p, 3)); kain.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); kain.setIndex(x); kain.computeVertexNormals();
  const g = [], tambah = (a, b) => g.push(a.x, a.y, a.z, b.x, b.y, b.z);
  for (let i = 0; i < BILAH; i++) for (let j = 0; j < M; j++) tambah(titik(i, j / M), titik(i, (j + 1) / M));
  for (let i = 0; i < N; i++) tambah(titik(i / 6, 1), titik((i + 1) / 6, 1));
  const garis = new T.BufferGeometry(); garis.setAttribute('position', new T.Float32BufferAttribute(g, 3));
  return { kain, garis };
}
let G = null;

/** warna diberi: payung kain sebenar (pelajar); tanpa warna: payung hologram (avatar pengguna). */
export function buatPayung(warna_) {
  G ??= { ...geometri(), tangkai: new T.CylinderGeometry(0.009, 0.009, 1, 8).translate(0, 0.5, 0), bola: new T.SphereGeometry(1, 16, 12), cincin: new T.TorusGeometry(1, 0.05, 6, 40).rotateX(PI / 2) };
  if (warna_) return payungKain(warna_);
  const U = { t: { value: 0 }, k: { value: 0 } }, warna = new T.Color('#6fe6ff'), sama = { transparent: true, depthWrite: false };
  const kain = new T.Mesh(G.kain, new T.ShaderMaterial({ ...sama, side: T.DoubleSide, uniforms: { ...U, w: { value: warna } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float t,k;uniform vec3 w;varying vec2 u;void main(){float tepi=smoothstep(.82,1.,u.y),ln=.5+.5*sin(u.y*70.-t*6.),bilah=pow(abs(cos(u.x*3.14159)),40.),kilau=smoothstep(.08,0.,abs(u.y-fract(t*.35)));float a=.13+.07*ln+.35*tepi+.3*bilah+.18*kilau;a*=.93+.07*sin(t*23.)+(1.-k)*.4*sin(t*60.+u.y*40.);gl_FragColor=vec4(mix(w,vec3(1.),tepi*.5+bilah*.4+kilau*.3),clamp(a,0.,.85));\n#include <colorspace_fragment>\n}' }));
  const bahanGaris = new T.LineBasicMaterial({ ...sama, color: '#c9f7ff' }), bahanTangkai = new T.MeshBasicMaterial({ ...sama, color: '#bff3ff', opacity: 0.9 });
  const kanopi = new T.Group(); kanopi.add(kain, new T.LineSegments(G.garis, bahanGaris));
  const tangkai = new T.Mesh(G.tangkai, bahanTangkai), hujung = new T.Mesh(G.bola, bahanTangkai); hujung.scale.setScalar(0.022);
  // Pancaran pada tapak tangan semasa payung muncul atau lenyap
  const cahaya = new T.MeshBasicMaterial({ ...sama, color: '#8ff0ff', blending: T.AdditiveBlending }), inti = new T.Mesh(G.bola, cahaya), gelang = new T.Mesh(G.cincin, cahaya);
  const g = new T.Group(); g.add(tangkai, kanopi, hujung, inti, gelang); g.visible = false; g.traverse((o) => { o.frustumCulled = false; o.renderOrder = 7; });
  return susunan({ g, U, tangkai, kanopi, hujung, inti, gelang, cahaya });
}
function payungKain(w) {
  const kain = new T.Mesh(G.kain, new T.MeshStandardMaterial({ color: w, emissive: w, emissiveIntensity: 0.1, roughness: 0.55, side: T.DoubleSide }));
  const rangka = new T.MeshStandardMaterial({ color: '#2a2d33', roughness: 0.35, metalness: 0.7 });
  const kanopi = new T.Group(); kanopi.add(kain, new T.LineSegments(G.garis, new T.LineBasicMaterial({ color: '#11131a' })));
  const tangkai = new T.Mesh(G.tangkai, rangka), hujung = new T.Mesh(G.bola, rangka); hujung.scale.setScalar(0.022);
  const g = new T.Group(); g.add(tangkai, kanopi, hujung); g.visible = false; g.traverse((o) => { o.frustumCulled = false; });
  return susunan({ g, tangkai, kanopi, hujung });
}
function susunan({ g, U, tangkai, kanopi, hujung, inti, gelang, cahaya }) {
  const arah = new T.Vector3(), q = new T.Quaternion();
  return {
    g,
    /** k: 0 tertutup hingga 1 terbuka; pegang dan puncak dalam ruang induk g. */
    susun(k, t, pegang, puncak) {
      g.visible = k > 0.002; if (!g.visible) return; if (U) { U.t.value = t; U.k.value = k; }
      const a = licin(k, 0.05, 0.5), b = licin(k, 0.4, 1), kilat = Math.sin(PI * Math.min(1, k * 1.15));
      arah.copy(puncak).sub(pegang); const L = arah.length(); arah.normalize(); q.setFromUnitVectors(ATAS, arah);
      tangkai.position.copy(pegang).addScaledVector(arah, -0.09); tangkai.quaternion.copy(q); tangkai.scale.set(1, Math.max(0.001, (L + 0.09) * a), 1);
      kanopi.position.copy(pegang).addScaledVector(arah, L * a); kanopi.quaternion.setFromUnitVectors(ATAS, arah.clone().lerp(ATAS, 0.55).normalize());
      const lebar = 0.04 + 0.96 * b; kanopi.scale.set(lebar, 0.3 + 0.7 * b + (1 - b) * 0.9, lebar); kanopi.visible = k > 0.3; hujung.position.copy(kanopi.position).addScaledVector(arah, 0.02);
      if (!cahaya) return;
      cahaya.opacity = Math.max(0, kilat) * 0.85; inti.position.copy(pegang); inti.scale.setScalar(0.02 + 0.05 * kilat);
      gelang.position.copy(pegang).addScaledVector(arah, 0.04 + 0.16 * a); gelang.quaternion.copy(q); gelang.scale.setScalar(0.03 + 0.12 * k); inti.visible = gelang.visible = cahaya.opacity > 0.02;
    },
  };
}
