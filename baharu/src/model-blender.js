// Pemuat model headless Blender untuk lobi: satu fail GLB (meshopt) bagi setiap tema; tekstur kayu sedia ada digunakan semula.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { aset, tekstur, bahan, jejaring, banyak } from './alat.js';

const simpanan = new Map();
/** ringan: guna model -r jika ada. Pulangkan { satu(nama, bayang), banyak(nama, letak, bayang), seramik }. Fail dimuat sekali sahaja. */
export function muatModel(ringan, tema = 'semporna') {
  if (!simpanan.has(tema)) simpanan.set(tema, muat(ringan, tema).catch((e) => { simpanan.delete(tema); throw e; })); return simpanan.get(tema);
}
const TEMA = {
  semporna: { fail: 'lobi-blender.glb', kayu: 'cengal' },
  atrium: { fail: 'lobi-atrium.glb', kayu: 'oak', bahan: (kayu) => ({ kayu: kayu({ roughness: 0.58 }), panel: kayu({ roughness: 0.6, color: '#fff4e2', emissive: '#ffffff', emissiveMap: kayu({}).map, emissiveIntensity: 0.14 }), emas: { color: '#b98a4a', metalness: 0.8, roughness: 0.38 }, seramik: { color: '#e9e3d6', roughness: 0.42 }, logam: { color: '#3a4046', metalness: 0.65, roughness: 0.42 }, kain: { color: '#5c7a6f', roughness: 0.95 } }) },
  malam: { fail: 'lobi-malam.glb', kayu: 'oak', bahan: (kayu) => ({ kayu: kayu({ roughness: 0.5, color: '#c98f5c' }), panel: kayu({ roughness: 0.55, color: '#c4a27e' }), emas: { color: '#c99b58', metalness: 0.85, roughness: 0.32, emissive: '#d9953f', emissiveIntensity: 0.3 }, logam: { color: '#1a1e24', metalness: 0.7, roughness: 0.38 }, seramik: { color: '#767c86', roughness: 0.72 } }) },
  orbit: { fail: 'lobi-orbit.glb', kayu: null, bahan: () => ({ seramik: { color: '#aab1b8', roughness: 0.34, metalness: 0.12 }, logam: { color: '#6d747c', roughness: 0.4, metalness: 0.65 }, gelap: { color: '#1d2126', roughness: 0.35, metalness: 0.7 }, emas: { color: '#e08a2e', roughness: 0.45, metalness: 0.25 }, kain: { color: '#d5dbe0', roughness: 0.55 } }) },
  terumbu: { fail: 'lobi-terumbu.glb', kayu: 'cengal', bahan: (kayu) => ({ panel: kayu({ roughness: 0.5, color: '#d8b48c' }), emas: { color: '#b98350', roughness: 0.32, metalness: 0.9 }, logam: { color: '#39464d', roughness: 0.38, metalness: 0.75 }, gelap: { color: '#14252c', roughness: 0.5, metalness: 0.4 } }) },
};
async function muat(ringan, tema) {
  const D = TEMA[tema];
  const [glb, map, normalMap] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(aset(D.fail)), D.kayu && tekstur(D.kayu + '.webp'), D.kayu && tekstur(D.kayu + '-n.webp', { warna: false })]);
  const kayu = (o) => ({ map, normalMap, normalScale: new T.Vector2(0.7, 0.7), ...o });
  const M = D.bahan ? Object.fromEntries(Object.entries(D.bahan(kayu)).map(([k, o]) => [k, bahan({ vertexColors: true, ...o })])) : {
    siling: bahan({ map, normalMap, normalScale: new T.Vector2(0.7, 0.7), roughness: 0.62, vertexColors: true, emissive: '#ff9a5c', emissiveMap: map, emissiveIntensity: 0.16 }),      // cahaya tanglung yang melantun ke siling
    kayu: bahan({ map, normalMap, normalScale: new T.Vector2(0.7, 0.7), roughness: 0.5, vertexColors: true }),
    emas: bahan({ color: '#d9a24a', metalness: 0.85, roughness: 0.34, vertexColors: true }),
    seramik: bahan({ color: '#7a3f28', roughness: 0.3, vertexColors: true }),
  };
  // Kedudukan dalam fail dimampatkan kepada integer: tukar kepada meter supaya boleh digunakan dalam InstancedMesh
  const isi = new Map(); glb.scene.updateMatrixWorld(true);
  glb.scene.traverse((o) => {
    if (!o.isMesh) return; const g = o.geometry, a = g.attributes.position, p = new Float32Array(a.count * 3), v = new T.Vector3();
    for (let i = 0; i < a.count; i++) v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).toArray(p, i * 3);
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.computeBoundingBox(); g.computeBoundingSphere();
    let q = o; while (q.parent && q.parent !== glb.scene) q = q.parent; const n = q.name; if (!isi.has(n)) isi.set(n, []); isi.get(n).push([g, n === 'bumbung' && o.material.name === 'kayu' ? M.siling : M[o.material.name]]); o.material.dispose();
  });
  // Perincian halus berada pada lapisan 1: dilukis untuk kamera pemain sahaja, bukan dalam pantulan laut dan lantai
  const HALUS = new Set(['ukiran', 'siku', 'mahkota', 'tanglung', 'lampu', 'nama', 'tiang-lampu']);
  const kumpul = (n, f) => { const g = new T.Group(); if (HALUS.has(n)) f.forEach((o) => o.layers.set(1)); g.add(...f); return g; };
  const pilih = (n) => isi.get(ringan && isi.has(n + '-r') ? n + '-r' : n);      // telefon: model ringan
  return {
    seramik: M.seramik, bahan: M,
    satu: (n, bayang = true) => kumpul(n, pilih(n).map(([g, m]) => jejaring(g, m, 0, 0, 0, bayang))),
    banyak: (n, letak, bayang = true) => kumpul(n, pilih(n).map(([g, m]) => banyak(g, m, letak, bayang))),
  };
}
