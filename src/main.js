import * as THREE from 'three';
import { binaDunia } from './dunia.js';

export async function mula() {
  const jawapan = await fetch('config/rooms.json', { cache: 'no-cache' });
  if (!jawapan.ok) throw new Error('rooms.json tidak dapat dibaca');
  const bilik = await jawapan.json();

  const pelukis = new THREE.WebGLRenderer({ antialias: true });
  document.body.prepend(pelukis.domElement);

  const adegan = new THREE.Scene();
  adegan.background = new THREE.Color('#bcd7f0');
  adegan.add(new THREE.HemisphereLight('#ffffff', '#8a7a60', 2.2));
  const matahari = new THREE.DirectionalLight('#ffffff', 1.2);
  matahari.position.set(4, 10, 8);
  adegan.add(matahari);

  binaDunia(adegan, bilik);

  const kamera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  kamera.position.set(0, 5, 9);
  kamera.lookAt(0, 1.5, -3);

  const saiz = () => {
    pelukis.setSize(innerWidth, innerHeight, false);
    kamera.aspect = innerWidth / innerHeight;
    kamera.updateProjectionMatrix();
  };
  addEventListener('resize', saiz);
  saiz();

  pelukis.setAnimationLoop(() => pelukis.render(adegan, kamera));
}
