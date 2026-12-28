// Muzik latar setiap tema lobi (fail MP3 dalam baharu/audio, nama fail = id tema).
// Disalurkan melalui bas induk bunyi.js, jadi butang bunyi tiga keadaan mengawalnya (termasuk pada iPhone).
import { bilaAudioSedia, bunyi } from '../../src/bunyi.js';

export const KUAT = 1.6;

export function lagu(gaya) {
  const a = new Audio(new URL(`../audio/${gaya}.mp3`, import.meta.url));
  a.loop = true; a.preload = 'auto';
  let ctx = null, bas = null, pudarkan = false;
  const kuat = (v, s) => bas && bas.gain.setTargetAtTime(v, ctx.currentTime, s);
  const main = () => { if (bas && !pudarkan && !document.hidden && a.paused) a.play().catch(() => { /* dicuba lagi pada sentuhan seterusnya */ }); };
  return {
    nod: () => bas,      // untuk ujian
    mula() {
      bilaAudioSedia((c, induk) => { ctx = c; bas = ctx.createGain(); bas.gain.value = 0.0001; ctx.createMediaElementSource(a).connect(bas).connect(induk); main(); kuat(KUAT, 1); });
      bunyi.cuba?.();   // main terus jika pelayar sudah membenarkan bunyi (selepas log masuk atau tukar tema)
      for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, main, { capture: true, passive: true });
      document.addEventListener('visibilitychange', () => { if (document.hidden) a.pause(); else main(); });
      addEventListener('pageshow', (e) => { if (e.persisted) { pudarkan = false; main(); kuat(KUAT, 0.6); } });
    },
    /** Menurun perlahan (masuk bilik). */
    pudar() { pudarkan = true; kuat(0.0001, 0.3); },
    /** Untuk ujian (tiada data peribadi). */
    keadaan: () => ({ main: !a.paused, masa: +a.currentTime.toFixed(2), fail: a.src.split('/').pop(), kuat: bas ? +bas.gain.value.toFixed(3) : 0, audio: ctx ? ctx.state : 'tiada', ralat: a.error?.code || 0 }),
  };
}
