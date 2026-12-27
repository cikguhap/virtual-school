// Angkasawan realistik: badan avatar bertulang dalam sut tekanan putih yang tebal, topi keledar bervisor emas, beg sokongan hayat, sarung tangan dan but.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { avatarModular } from './avatar.js';
import { halakan } from './penyelam.js';

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

/** Fabrik sut: badan ditebalkan mengikut normal, berkedut, dengan jahitan dan jalur merah. */
function fabrik() {
  const m = new T.MeshStandardMaterial({ color: '#dcdfe3', roughness: 0.78, metalness: 0.02 });
  m.onBeforeCompile = (x) => {
        x.vertexShader = x.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 ikat;').replace('#include <begin_vertex>', `#include <begin_vertex>
      ikat=position;
      { float kedut=sin(position.y*95.+sin(position.x*40.)*2.)*sin(position.x*31.+position.z*47.); transformed+=normalize(objectNormal)*(.024+.0045*kedut); }`);
    x.fragmentShader = x.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 ikat;').replace('#include <color_fragment>', `#include <color_fragment>
      { float ax=abs(ikat.x);
        float jahit=1.-smoothstep(.003,.007,abs(fract(ikat.y*5.2)-.5)/5.2);
        float jalur=step(.34,ax)*step(ax,.375)+step(ikat.y,.36)*step(.31,ikat.y);
        diffuseColor.rgb*=1.-jahit*.22;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.02,.02),clamp(jalur,0.,1.)); }`);
  };
  m.customProgramCacheKey = () => 'sut-angkasa'; return m;
}

async function bina() {
  const h = await avatarModular('L'); await h.pakai([]); h.ringan(false);
  const jejaring = h.jejaring(), badan = jejaring.find((j) => j.name === 'body'), akar = badan.parent;
  akar.position.set(0, 0, 0); akar.rotation.set(0, 0, 0); akar.updateMatrixWorld(true);
  const B = {}; badan.skeleton.bones.forEach((b) => { B[b.name.replace(/^mixamorig:?/, '')] = b; });
  const di = (n) => B[n].getWorldPosition(V()), kain = fabrik();
  for (const j of jejaring) { if (j === badan) j.material = Array.isArray(j.material) ? j.material.map(() => kain) : kain; else j.visible = false; j.castShadow = false; }

  const S = (o) => new T.MeshStandardMaterial(o), putih = S({ color: '#e4e7ea', roughness: 0.5 }), kelabu = S({ color: '#6b727c', roughness: 0.6 }), logam = S({ color: '#b9c1cb', roughness: 0.28, metalness: 0.9 }),
    visor = S({ color: '#e0a83c', roughness: 0.07, metalness: 1, envMapIntensity: 5, emissive: '#3a2405' }), merah = S({ color: '#b3231c', roughness: 0.5 }), biru = S({ color: '#17418c', roughness: 0.5 }), lampu = new T.MeshBasicMaterial({ color: '#8fe0ff' });
  const letak = (tulang, geo, mat, p) => { const m = new T.Mesh(geo, mat); if (p) m.position.copy(p); akar.add(m); m.updateMatrixWorld(true); B[tulang].attach(m); return m; };
  const paip = (tulang, titik, r, mat) => letak(tulang, new T.TubeGeometry(new T.CatmullRomCurve3(titik), 28, r, 10), mat);
  const P = (a, x = 0, y = 0, z = 0) => a.clone().add(V(x, y, z));
  const kepala = di('Head'), s2 = di('Spine2'), pinggul = di('Hips'), tengah = P(kepala, 0, 0.075, 0.015);

  // Topi keledar: cangkerang putih, visor emas di hadapan, gelang leher
  letak('Head', new T.SphereGeometry(0.175, 40, 28), putih, tengah);
  letak('Head', new T.SphereGeometry(0.18, 40, 24, PI / 2 - 1.15, 2.3, 0.82, 1.2), visor, tengah);
  letak('Head', new T.TorusGeometry(0.182, 0.011, 8, 48, 2.3).rotateX(PI / 2).rotateY(-(PI / 2 - 1.15)), logam, P(tengah, 0, 0.122, 0)).scale.set(0.73, 1, 0.73);
  for (const d of [-1, 1]) { letak('Head', new T.CylinderGeometry(0.045, 0.045, 0.04, 20).rotateZ(PI / 2), kelabu, P(tengah, d * 0.172, 0, -0.01)); letak('Head', new T.BoxGeometry(0.02, 0.022, 0.03), lampu, P(tengah, d * 0.19, 0.035, 0.02)); }
  letak('Spine2', new T.TorusGeometry(0.135, 0.028, 12, 40).rotateX(PI / 2), logam, V(0, kepala.y - 0.055, kepala.z));

  // Beg sokongan hayat, panel dada dan hos
  letak('Spine2', new RoundedBoxGeometry(0.4, 0.56, 0.2, 4, 0.05), putih, P(s2, 0, -0.03, -0.245));
  letak('Spine2', new RoundedBoxGeometry(0.3, 0.09, 0.16, 3, 0.02), kelabu, P(s2, 0, -0.34, -0.24));
  letak('Spine2', new RoundedBoxGeometry(0.21, 0.15, 0.08, 3, 0.018), kelabu, P(s2, 0, -0.04, 0.17));
  for (const [x, m] of [[-0.06, merah], [0, lampu], [0.06, logam]]) letak('Spine2', new T.CylinderGeometry(0.018, 0.018, 0.02, 16).rotateX(PI / 2), m, P(s2, x, -0.02, 0.215));
  for (const d of [-1, 1]) { paip('Spine2', [P(s2, d * 0.09, -0.08, 0.18), P(s2, d * 0.21, -0.16, 0.08), P(s2, d * 0.18, -0.2, -0.16)], 0.017, logam); paip('Spine2', [P(s2, d * 0.14, 0.24, -0.2), P(s2, d * 0.13, 0.2, 0.06), P(s2, d * 0.1, 0.03, 0.15)], 0.02, putih); }
  letak('Spine2', new T.BoxGeometry(0.085, 0.052, 0.006), biru, P(s2, 0.11, 0.09, 0.17));
  letak('Hips', new T.TorusGeometry(0.165, 0.025, 10, 40).rotateX(PI / 2).scale(1, 1, 0.8), kelabu, P(pinggul, 0, 0.06, 0.005));

  // Gelang sendi, sarung tangan dan but
  const gelang = (tulang, a, b, t, r, mat) => { const p = di(a), arah = di(b).sub(p), g = new T.TorusGeometry(r, 0.013, 10, 32); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), arah.clone().normalize())); letak(tulang, g, mat, p.clone().addScaledVector(arah, t)); };
  for (const s of ['Left', 'Right']) {
    gelang(s + 'Arm', s + 'Arm', s + 'ForeArm', 0.25, 0.082, logam);
    gelang(s + 'ForeArm', s + 'ForeArm', s + 'Hand', 0.92, 0.058, merah);
    gelang(s + 'UpLeg', s + 'UpLeg', s + 'Leg', 0.4, 0.094, kelabu);
    gelang(s + 'Leg', s + 'Leg', s + 'Foot', 0.82, 0.068, logam);
    const f = di(s + 'Foot');
    letak(s + 'Foot', new T.CapsuleGeometry(0.085, 0.13, 8, 20).rotateX(PI / 2).scale(1, 0.85, 1), putih, P(f, 0, -0.035, 0.065));
    letak(s + 'Foot', new RoundedBoxGeometry(0.17, 0.035, 0.31, 3, 0.015), kelabu, P(f, 0, -0.1, 0.065));
  }

  // Pose terapung: lengan terbuka sedikit, lutut bengkok, bergerak perlahan
  const asal = new Map(badan.skeleton.bones.map((b) => [b, b.quaternion.clone()]));
  akar.position.copy(pinggul).negate().add(V(0, -0.2, 0));
  const fasa = Math.random() * 6;
  const pose = (t) => {
    for (const [b, q] of asal) b.quaternion.copy(q);
    for (const [s, d] of [['Left', 1], ['Right', -1]]) {
      const k = Math.sin(t * 0.7 + fasa + d), l = Math.sin(t * 0.5 + fasa * 2 - d);
      halakan(akar, B[s + 'Arm'], B[s + 'ForeArm'], V(d * 0.8, -0.45 + k * 0.18, 0.25));
      halakan(akar, B[s + 'ForeArm'], B[s + 'Hand'], V(d * 0.3, -0.1 + l * 0.25, 0.85));
      halakan(akar, B[s + 'UpLeg'], B[s + 'Leg'], V(d * 0.16, -1, 0.28 + l * 0.14));
      halakan(akar, B[s + 'Leg'], B[s + 'Foot'], V(d * 0.08, -1, -0.3 - k * 0.14));
    }
  };
  pose(0);
  return { akar, pose };
}

/** Kumpulan dikembalikan serta-merta; isinya ditambah apabila badan selesai dimuatkan. */
export function angkasawanSebenar(ganti) {
  const g = new T.Group(); g.add(ganti);
  let gerak = null; g.userData.gerak = (t) => gerak?.(t);   // dikutip oleh main.js sekali sahaja semasa mula
  bina().then(({ akar, pose }) => { g.remove(ganti); g.add(akar); gerak = pose; }).catch((e) => console.warn('angkasawan', e));
  return g;
}
