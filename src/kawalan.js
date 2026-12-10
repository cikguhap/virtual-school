// Papan kekunci (WASD / anak panah) dan joystick maya.

const KEKUNCI = {
  KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
};

export function buatKawalan() {
  const ditekan = new Set();
  const kayu = { x: 0, z: 0, id: null };
  const pad = document.getElementById('joystick');
  const tombol = document.getElementById('tombol');

  addEventListener('keydown', (e) => {
    if (e.target.closest?.('input, textarea, [contenteditable]')) return;   // menaip (cth. soalan e-HAP)
    if (KEKUNCI[e.code]) { ditekan.add(e.code); e.preventDefault(); }
  });
  addEventListener('keyup', (e) => ditekan.delete(e.code));

  const gerakKayu = (e) => {
    const r = pad.getBoundingClientRect();
    const had = r.width / 2 - 16;
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const p = Math.hypot(dx, dy);
    if (p > had) { dx *= had / p; dy *= had / p; }
    kayu.x = dx / had;
    kayu.z = dy / had;
    tombol.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const lepas = () => {
    kayu.x = kayu.z = 0;
    kayu.id = null;
    tombol.style.transform = '';
  };

  pad.addEventListener('pointerdown', (e) => {
    kayu.id = e.pointerId;
    pad.setPointerCapture(e.pointerId);
    gerakKayu(e);
  });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === kayu.id) gerakKayu(e); });
  pad.addEventListener('pointerup', lepas);
  pad.addEventListener('pointercancel', lepas);

  const set_semula = () => { ditekan.clear(); lepas(); };
  addEventListener('blur', set_semula);
  addEventListener('pageshow', set_semula);

  // Arah gerakan dengan panjang 0 hingga 1
  const arah = () => {
    let x = kayu.x, z = kayu.z;
    for (const k of ditekan) { x += KEKUNCI[k][0]; z += KEKUNCI[k][1]; }
    const p = Math.hypot(x, z);
    if (p < 0.12) return { x: 0, z: 0 };
    return p > 1 ? { x: x / p, z: z / p } : { x, z };
  };

  return { arah, set_semula };
}
