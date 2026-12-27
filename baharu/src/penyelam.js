// Penyelam realistik: badan avatar manusia (berkulit dan bertulang) memakai sut selam, topeng, tangki, pengatur nafas dan sirip.
import * as T from 'three';
import { avatarModular } from './avatar.js';

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

/** Sut neoprena dilukis mengikut kedudukan asal (pose ikat): muka sahaja terbuka, jalur biru di sisi, sarung tangan dan but hitam. */
function sut(asal, kepala) {
  const m = asal.clone(); m.roughness = 0.62; m.metalness = 0.05; m.normalScale?.set(0.35, 0.35);
  m.onBeforeCompile = (x) => {
    x.uniforms.kpl = { value: kepala };
    x.vertexShader = x.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 ikat;').replace('#include <begin_vertex>', '#include <begin_vertex>\nikat=position;');
    x.fragmentShader = x.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 ikat;uniform vec3 kpl;').replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 q=ikat-kpl;
        float muka=(1.-smoothstep(.9,1.05,length(vec2(q.x/.068,(q.y-.065)/.092))))*step(.02,q.z);
        float badan=step(abs(ikat.x),.2)*step(ikat.y,kpl.y-.14);
        float sisi=badan*smoothstep(.108,.116,abs(ikat.x))*step(ikat.y,kpl.y-.24)*step(.12,ikat.y);
        float jahit=badan*(1.-smoothstep(.002,.005,abs(abs(ikat.x)-.1)));
        vec3 neo=mix(vec3(.012,.015,.02),vec3(.015,.11,.22),sisi)+jahit*.05;
        diffuseColor.rgb=mix(neo,diffuseColor.rgb,muka); }`);
  };
  m.customProgramCacheKey = () => 'sut-selam'; return m;
}

/** Halakan tulang supaya anaknya menunjuk ke arah d (ruang kumpulan). */
export function halakan(g, tulang, anak, d) {
  g.updateMatrixWorld(true); const a = tulang.getWorldPosition(V()), kini = anak.getWorldPosition(V()).sub(a).normalize(), mahu = d.clone().normalize().applyQuaternion(g.getWorldQuaternion(new T.Quaternion()));
  const q = new T.Quaternion().setFromUnitVectors(kini, mahu).multiply(tulang.getWorldQuaternion(new T.Quaternion()));
  tulang.quaternion.copy(tulang.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));
}

export async function penyelamSebenar() {
  const h = await avatarModular('L'); await h.pakai([]);
  let akar = null; const luar = new T.Group(), condong = new T.Group();
  const carian = []; let badan = null;
  // Kumpulan avatar ialah induk jejaring badan
  h.ringan(false);
  badan = h.jejaring().find((j) => j.name === 'body'); akar = badan.parent; akar.position.set(0, 0, 0); akar.rotation.set(0, 0, 0); akar.updateMatrixWorld(true);
  const B = {}; badan.skeleton.bones.forEach((b) => { B[b.name.replace(/^mixamorig:?/, '')] = b; carian.push(b.name); });
  const di = (n) => B[n].getWorldPosition(V()), kepala = di('Head');
  for (const j of h.jejaring()) { if (j.name === 'body') j.material = Array.isArray(j.material) ? j.material.map((m) => sut(m, kepala)) : sut(j.material, kepala); j.castShadow = false; }

  const getah = new T.MeshStandardMaterial({ color: '#0b0d10', roughness: 0.55 }), logam = new T.MeshStandardMaterial({ color: '#aeb6be', roughness: 0.25, metalness: 0.9 }), tangki = new T.MeshStandardMaterial({ color: '#d9a514', roughness: 0.32, metalness: 0.55 }),
    kaca = new T.MeshPhysicalMaterial({ color: '#9fdcef', roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.32, clearcoat: 1, depthWrite: false }), sirip = new T.MeshStandardMaterial({ color: '#10568c', roughness: 0.4, side: T.DoubleSide });
  const letak = (tulang, geo, mat, p) => { const m = new T.Mesh(geo, mat); if (p) m.position.copy(p); akar.add(m); m.updateMatrixWorld(true); B[tulang].attach(m); return m; };
  const paip = (tulang, titik, r, mat) => letak(tulang, new T.TubeGeometry(new T.CatmullRomCurve3(titik), 24, r, 8), mat);
  const P = (a, x = 0, y = 0, z = 0) => a.clone().add(V(x, y, z));

  // Topeng: bingkai, kaca dan tali
  const mata = P(kepala, 0, 0.082, 0.112), bingkai = (w, t, r) => { const s = new T.Shape(); s.moveTo(-w + r, -t); s.lineTo(-0.016, -t); s.quadraticCurveTo(0, -t + 0.028, 0.016, -t); s.lineTo(w - r, -t); s.quadraticCurveTo(w, -t, w, -t + r); s.lineTo(w, t - r); s.quadraticCurveTo(w, t, w - r, t); s.lineTo(-w + r, t); s.quadraticCurveTo(-w, t, -w, t - r); s.lineTo(-w, -t + r); s.quadraticCurveTo(-w, -t, -w + r, -t); return s; };
  const rim = bingkai(0.07, 0.04, 0.022); rim.holes.push(bingkai(0.06, 0.031, 0.018));
  letak('Head', new T.ExtrudeGeometry(rim, { depth: 0.028, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }), getah, P(mata, 0, 0, -0.012));
  letak('Head', new T.ShapeGeometry(bingkai(0.061, 0.032, 0.018)), kaca, P(mata, 0, 0, 0.014));
  paip('Head', [P(mata, -0.068), P(kepala, -0.09, 0.085, 0.02), P(kepala, -0.06, 0.09, -0.085), P(kepala, 0, 0.092, -0.1), P(kepala, 0.06, 0.09, -0.085), P(kepala, 0.09, 0.085, 0.02), P(mata, 0.068)], 0.007, getah);
  // Pengatur nafas dan hos
  const mulut = P(kepala, 0, 0.022, 0.112);
  letak('Head', new T.CylinderGeometry(0.028, 0.032, 0.035, 20).rotateX(PI / 2), getah, mulut); letak('Head', new T.TorusGeometry(0.024, 0.004, 8, 24), logam, P(mulut, 0, 0, 0.019));
  const s2 = di('Spine2'), pinggul = di('Hips');
  paip('Spine2', [P(mulut, 0.028), P(kepala, 0.14, 0.02, 0.03), P(kepala, 0.13, -0.02, -0.11), P(s2, 0.02, 0.19, -0.2)], 0.009, getah);
  // Tangki, injap, pelapik belakang dan tali bahu
  letak('Spine2', new T.CapsuleGeometry(0.088, 0.4, 8, 28), tangki, P(s2, 0, -0.08, -0.208));
  letak('Spine2', new T.CylinderGeometry(0.03, 0.03, 0.07, 16), logam, P(s2, 0, 0.23, -0.208)); letak('Spine2', new T.CylinderGeometry(0.022, 0.022, 0.09, 12).rotateZ(PI / 2), getah, P(s2, 0, 0.245, -0.208));
  for (const y of [-0.2, 0.05]) letak('Spine2', new T.TorusGeometry(0.092, 0.012, 8, 32).rotateX(PI / 2), getah, P(s2, 0, y, -0.208));
  letak('Spine2', new T.SphereGeometry(1, 28, 20).scale(0.14, 0.22, 0.05), getah, P(s2, 0, -0.05, -0.118));
  for (const d of [-1, 1]) paip('Spine2', [P(s2, d * 0.07, 0.1, -0.13), P(s2, d * 0.105, 0.17, -0.02), P(s2, d * 0.11, 0.07, 0.11), P(s2, d * 0.1, -0.1, 0.125), P(s2, d * 0.13, -0.19, 0.02), P(s2, d * 0.08, -0.2, -0.13)], 0.017, getah);
  // Tali pinggang pemberat
  letak('Hips', new T.TorusGeometry(0.15, 0.022, 8, 40).rotateX(PI / 2).scale(1, 1, 0.78), getah, P(pinggul, 0, 0.04, 0.005));
  for (const x of [-0.09, 0, 0.09]) letak('Hips', new T.BoxGeometry(0.055, 0.05, 0.03), logam, P(pinggul, x, 0.04, 0.125));
  // Sirip: bilah meruncing di hujung kaki
  for (const s of ['Left', 'Right']) {
    const f = di(s + 'Foot'), bentuk = new T.Shape(); bentuk.moveTo(-0.055, 0); bentuk.lineTo(0.055, 0); bentuk.bezierCurveTo(0.075, 0.22, 0.125, 0.4, 0.13, 0.52); bentuk.quadraticCurveTo(0, 0.45, -0.13, 0.52); bentuk.bezierCurveTo(-0.125, 0.4, -0.075, 0.22, -0.055, 0);
    letak(s + 'Foot', new T.ExtrudeGeometry(bentuk, { depth: 0.012, bevelEnabled: false }).rotateX(PI / 2), sirip, P(f, 0, -0.055, 0.06));
    letak(s + 'Foot', new T.CapsuleGeometry(0.058, 0.13, 6, 16).rotateX(PI / 2), getah, P(f, 0, -0.035, 0.065));
    for (const d of [-1, 1]) paip(s + 'Foot', [P(f, d * 0.05, -0.045, 0.1), P(f, d * 0.1, -0.05, 0.25), P(f, d * 0.12, -0.05, 0.5)], 0.008, getah);
  }

  // Pose renang: meniarap, lengan di sisi, kepala memandang ke hadapan
  const asal = new Map(badan.skeleton.bones.map((b) => [b, b.quaternion.clone()]));
  akar.position.copy(pinggul).negate(); condong.add(akar); condong.rotation.x = PI / 2; luar.add(condong); luar.rotation.order = 'YXZ';
  const pose = (fasa, lambai) => {
    for (const [b, q] of asal) b.quaternion.copy(q);
    for (const [s, d] of [['Left', 1], ['Right', -1]]) {
      const k = Math.sin(fasa * 2.2 + (d > 0 ? 0 : PI));
      halakan(condong, B[s + 'UpLeg'], B[s + 'Leg'], V(d * 0.06, -1, k * 0.26));
      halakan(condong, B[s + 'Leg'], B[s + 'Foot'], V(d * 0.02, -1, k * 0.2 - 0.14 - Math.max(0, -k) * 0.22));
      halakan(condong, B[s + 'Foot'], B[s + 'ToeBase'], V(0, -1, 0.22));
      if (lambai && d < 0) { halakan(condong, B[s + 'Arm'], B[s + 'ForeArm'], V(-0.75, 0.2, 0.55)); halakan(condong, B[s + 'ForeArm'], B[s + 'Hand'], V(-0.15 + Math.sin(fasa * 9) * 0.45, 0.85, 0.35)); }
      else { halakan(condong, B[s + 'Arm'], B[s + 'ForeArm'], V(d * 0.2, -1, 0.12)); halakan(condong, B[s + 'ForeArm'], B[s + 'Hand'], V(-d * 0.06, -1, 0.3)); }
      halakan(condong, B[s + 'Hand'], B[s + 'HandMiddle1'], lambai && d < 0 ? V(0, 1, 0.2) : V(-d * 0.05, -1, 0.15));
    }
    for (const [n, x] of [['Neck', -0.55], ['Head', -0.55]]) B[n].quaternion.multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), x));
  };
  pose(0, false); luar.visible = false;
  return { objek: luar, pose };
}
