// Payung kain biasa: tangkai memanjang dari tangan, kemudian kanopi mengembang; ditutup secara terbalik. Warna bertukar setiap kali dibuka.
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

const WARNA = ['#c0392b', '#2563eb', '#f2b705', '#16a34a', '#7c3aed', '#e8ecf2', '#1f2430', '#ec4899', '#0ea5a4', '#ea580c'];

export function buatPayung() {
  G ??= { ...geometri(), tangkai: new T.CylinderGeometry(0.009, 0.009, 1, 8).translate(0, 0.5, 0), bola: new T.SphereGeometry(1, 16, 12) };
  const bahanKain = new T.MeshStandardMaterial({ roughness: 0.55, side: T.DoubleSide, emissiveIntensity: 0.1 });
  const rangka = new T.MeshStandardMaterial({ color: '#2a2d33', roughness: 0.35, metalness: 0.7 });
  const kanopi = new T.Group(); kanopi.add(new T.Mesh(G.kain, bahanKain), new T.LineSegments(G.garis, new T.LineBasicMaterial({ color: '#11131a' })));
  const tangkai = new T.Mesh(G.tangkai, rangka), hujung = new T.Mesh(G.bola, rangka); hujung.scale.setScalar(0.022);
  const g = new T.Group(); g.add(tangkai, kanopi, hujung); g.visible = false; g.traverse((o) => { o.frustumCulled = false; });
  const arah = new T.Vector3(), q = new T.Quaternion(); let kini = -1;
  return {
    g,
    /** Warna rawak yang berbeza daripada warna sebelumnya. */
    warnaBaharu() { kini = kini < 0 ? (Math.random() * WARNA.length) | 0 : (kini + 1 + ((Math.random() * (WARNA.length - 1)) | 0)) % WARNA.length; bahanKain.color.set(WARNA[kini]); bahanKain.emissive.set(WARNA[kini]); },
    /** k: 0 tertutup hingga 1 terbuka; pegang dan puncak dalam ruang induk g. */
    susun(k, pegang, puncak) {
      g.visible = k > 0.002; if (!g.visible) return;
      const a = licin(k, 0.05, 0.5), b = licin(k, 0.4, 1);
      arah.copy(puncak).sub(pegang); const L = arah.length(); arah.normalize(); q.setFromUnitVectors(ATAS, arah);
      tangkai.position.copy(pegang).addScaledVector(arah, -0.09); tangkai.quaternion.copy(q); tangkai.scale.set(1, Math.max(0.001, (L + 0.09) * a), 1);
      kanopi.position.copy(pegang).addScaledVector(arah, L * a); kanopi.quaternion.setFromUnitVectors(ATAS, arah.clone().lerp(ATAS, 0.55).normalize());
      const lebar = 0.04 + 0.96 * b; kanopi.scale.set(lebar, 0.3 + 0.7 * b + (1 - b) * 0.9, lebar); kanopi.visible = k > 0.3; hujung.position.copy(kanopi.position).addScaledVector(arah, 0.02);
    },
  };
}
