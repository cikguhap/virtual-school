// Kesan tapak kaki pada lantai basah atau bersalji. Setiap pejalan menyimpan beberapa tapak terakhir sahaja;
// tapak lama semakin pudar dan hilang apabila langkah baharu dibuat, atau selepas berhenti seketika.
import * as T from 'three';

const MAKS = 240, SIMPAN = 7, LANGKAH = 0.6, UMUR = 9;

function rupa() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.filter = 'blur(1.5px)';
  x.beginPath(); x.ellipse(32, 42, 21, 35, 0, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(32, 103, 16, 18, 0, 0, Math.PI * 2); x.fill();
  x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,.45)'; for (let y = 20; y < 70; y += 12) x.fillRect(8, y, 48, 3);
  return new T.CanvasTexture(c);
}

export function buatTapak(adegan) {
  const g = new T.PlaneGeometry(0.13, 0.29).rotateX(-Math.PI / 2), alfa = new T.InstancedBufferAttribute(new Float32Array(MAKS), 1); g.setAttribute('alfa', alfa);
  const U = { peta: { value: rupa() }, salji: { value: 0 } };
  const m = new T.InstancedMesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, uniforms: U,
    vertexShader: 'attribute float alfa;varying vec2 u;varying float a;void main(){u=uv;a=alfa;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform sampler2D peta;uniform float salji;varying vec2 u;varying float a;void main(){float k=texture2D(peta,u).a*a;if(k<.01)discard;\n// salji: lekuk gelap kebiruan; hujan: tapak basah yang memantulkan cahaya\nvec3 w=mix(vec3(.42,.52,.7),vec3(.07,.11,.22),salji);gl_FragColor=vec4(w,k*mix(.34,.82,salji));\n#include <colorspace_fragment>\n}' }), MAKS);
  m.name = 'tapak'; m.frustumCulled = false; m.renderOrder = 3; m.count = MAKS; adegan.add(m);
  const kosong = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < MAKS; i++) m.setMatrixAt(i, kosong);
  const bebas = Array.from({ length: MAKS }, (_, i) => i), jejak = new Map(), o = new T.Object3D();
  const buang = (j) => { const t = j.tapak.shift(); alfa.array[t.i] = 0; m.setMatrixAt(t.i, kosong); bebas.push(t.i); m.instanceMatrix.needsUpdate = true; };
  return {
    /** pejalan: [[kunci, x, z]]; hujan dan salji: 0..1. */
    kemas(dt, pejalan, hujan, salji) {
      const basah = hujan > 0.2 || salji > 0.2; U.salji.value = T.MathUtils.smoothstep(salji, 0.1, 0.5);
      for (const [kunci, x, z] of pejalan) {
        let j = jejak.get(kunci); if (!j) { jejak.set(kunci, (j = { x, z, kaki: 1, tapak: [] })); continue; }
        const dx = x - j.x, dz = z - j.z, d = Math.hypot(dx, dz);
        if (d > 2) { j.x = x; j.z = z; continue; }      // dipindahkan, bukan melangkah
        if (d < LANGKAH) continue;
        j.x = x; j.z = z; j.kaki = -j.kaki; if (!basah) continue;
        if (j.tapak.length >= SIMPAN) buang(j); const i = bebas.pop(); if (i === undefined) continue;
        const a = Math.atan2(dx, dz); o.position.set(x + Math.cos(a) * 0.1 * j.kaki, 0.045, z - Math.sin(a) * 0.1 * j.kaki); o.rotation.y = a + Math.PI; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.instanceMatrix.needsUpdate = true;
        j.tapak.push({ i, umur: 0 });
      }
      for (const [kunci, j] of jejak) {
        for (const t of j.tapak) t.umur += dt;
        while (j.tapak.length && j.tapak[0].umur > UMUR) buang(j);
        const n = j.tapak.length; j.tapak.forEach((t, k) => { alfa.array[t.i] = (1 - (n - 1 - k) / SIMPAN) * Math.min(1, (UMUR - t.umur) / 3); });
        if (!n && !pejalan.some((p) => p[0] === kunci)) jejak.delete(kunci);
      }
      alfa.needsUpdate = true;
    },
    bilangan: () => MAKS - bebas.length,
  };
}
