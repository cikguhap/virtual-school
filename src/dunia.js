// Lantai, dinding dan pintu. Semua pintu dijana daripada config/rooms.json.
import * as THREE from 'three';

const JARAK_PINTU = 4.4;
export const DALAM = 12; // kedalaman dewan (paksi z)

const bahan = (warna) => new THREE.MeshLambertMaterial({ color: warna });

function kotak(adegan, w, h, d, warna, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bahan(warna));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  adegan.add(m);
  return m;
}

// Papan tanda dilukis pada canvas, jadi tiada fail tekstur.
function papanTanda(nama, subtajuk, warna) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 192;
  const g = c.getContext('2d');
  g.fillStyle = warna; g.fillRect(0, 0, 512, 192);
  g.fillStyle = '#fff'; g.fillRect(10, 10, 492, 172);
  g.fillStyle = '#14233b';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 52px system-ui, sans-serif';
  g.fillText(nama, 256, subtajuk ? 70 : 96, 460);
  if (subtajuk) {
    g.font = '36px system-ui, sans-serif';
    g.fillText(subtajuk, 256, 136, 460);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.35), new THREE.MeshBasicMaterial({ map: t }));
}

function subtajukBilik(b) {
  if (b.jenis === 'akan-datang') return 'Akan datang';
  if (b.jenis === 'terhad') return 'Akses terhad';
  if (b.pilihan?.length) return b.pilihan.map((p) => p.nama.replace('Tingkatan ', 'T')).join(' · ');
  return '';
}

export function binaDunia(adegan, bilik) {
  const lebar = Math.max(16, bilik.length * JARAK_PINTU + 1.6);

  const lantai = new THREE.Mesh(new THREE.PlaneGeometry(lebar, DALAM), bahan('#d9c7a3'));
  lantai.rotation.x = -Math.PI / 2;
  lantai.receiveShadow = true;
  adegan.add(lantai);

  // Jalur lantai
  for (let x = -lebar / 2 + 2; x < lebar / 2; x += 2) {
    const j = new THREE.Mesh(new THREE.PlaneGeometry(0.04, DALAM), bahan('#c4b08a'));
    j.rotation.x = -Math.PI / 2;
    j.position.set(x, 0.005, 0);
    adegan.add(j);
  }

  kotak(adegan, lebar + 0.4, 4.6, 0.3, '#f4efe6', 0, 2.3, -DALAM / 2 - 0.15);
  for (const s of [-1, 1]) kotak(adegan, 0.3, 1.2, DALAM, '#e8e0d2', s * (lebar / 2 + 0.15), 0.6, 0);

  const pintu = bilik.map((b, i) => {
    const x = (i - (bilik.length - 1) / 2) * JARAK_PINTU;
    const z = -DALAM / 2;
    const tutup = b.jenis === 'akan-datang';

    kotak(adegan, 2.2, 2.9, 0.12, '#5b4636', x, 1.45, z + 0.06);          // bingkai
    kotak(adegan, 1.8, 2.7, 0.1, b.warna, x, 1.35, z + 0.14);             // daun pintu
    kotak(adegan, 0.14, 0.14, 0.1, '#ffd45a', x + 0.62, 1.3, z + 0.22);   // tombol
    if (tutup) {
      for (const sudut of [0.6, -0.6]) {
        kotak(adegan, 2.2, 0.16, 0.06, '#4b5563', x, 1.4, z + 0.23).rotation.z = sudut;
      }
    }
    const tanda = papanTanda(b.nama, subtajukBilik(b), b.warna);
    tanda.position.set(x, 3.7, z + 0.1);
    adegan.add(tanda);

    // Petak di depan pintu
    const petak = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), bahan(b.warna));
    petak.rotation.x = -Math.PI / 2;
    petak.position.set(x, 0.01, z + 0.9);
    petak.receiveShadow = true;
    adegan.add(petak);

    return { bilik: b, x, z: z + 0.9 };
  });

  return { lebar, pintu };
}
