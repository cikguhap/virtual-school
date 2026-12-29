// Pemuat model headless Blender untuk lobi ujian: satu fail GLB (meshopt), tekstur kayu cengal sedia ada digunakan semula.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { aset, tekstur, bahan, jejaring, banyak } from './alat.js';

let janji = null;
/** ringan: guna model -r jika ada. Pulangkan { satu(nama, bayang), banyak(nama, letak, bayang), seramik }. Fail dimuat sekali sahaja. */
export const muatModel = (ringan) => (janji ??= muat(ringan).catch((e) => { janji = null; throw e; }));
async function muat(ringan) {
  const [glb, map, normalMap] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(aset('lobi-blender.glb')), tekstur('cengal.webp'), tekstur('cengal-n.webp', { warna: false })]);
  const M = {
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
  const HALUS = new Set(['ukiran', 'siku', 'mahkota', 'tanglung']);
  const kumpul = (n, f) => { const g = new T.Group(); if (HALUS.has(n)) f.forEach((o) => o.layers.set(1)); g.add(...f); return g; };
  const pilih = (n) => isi.get(ringan && isi.has(n + '-r') ? n + '-r' : n);      // telefon: model ringan
  return {
    seramik: M.seramik,
    satu: (n, bayang = true) => kumpul(n, pilih(n).map(([g, m]) => jejaring(g, m, 0, 0, 0, bayang))),
    banyak: (n, letak, bayang = true) => kumpul(n, pilih(n).map(([g, m]) => banyak(g, m, letak, bayang))),
  };
}
