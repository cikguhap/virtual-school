// Lobi portal Sekolah Maya: bilik bersegi gaya Bilik Disiplin + gerbang portal yang dijana daripada config/rooms.json.
import { binaLobi, buatPenggabung, R } from './lobi.js';
import { binaGerbang } from './gerbang.js';
import { binaPeta } from './peta.js';

const R_JALAN = R - 0.7;       // had jalan dalam atrium
const SAIZ_AVATAR = 0.3;

export function binaDunia(adegan, bilik, { rendah = false, kecil = rendah, kurangGerak = false, dari = null } = {}) {
  const gabung = buatPenggabung();
  const lobi = binaLobi(adegan, { rendah, kecil, kurangGerak, gabung });
  const gerbang = binaGerbang(adegan, bilik, { rendah, kecil, kurangGerak, gabung, dari });
  const peta = binaPeta(adegan, gerbang.pintu, { kurangGerak, gabung, kecil });
  gabung.bina(adegan);
  const halangan = [...lobi.halangan, ...gerbang.halangan, ...peta.halangan];

  // Titik mula: di hadapan gerbang bilik asal (?dari=), jika tidak di pintu masuk.
  const asal = gerbang.pintu.find((p) => p.bilik.id === dari);
  const mula = asal ? { x: asal.x * 0.78, z: asal.z * 0.78, sudut: asal.sudut } : { x: 0, z: 6.8, sudut: 0 };

  return {
    pintu: gerbang.pintu,
    peta,
    kerusi: lobi.kerusi,
    halangan,   // boleh ditambah halangan bergerak (cth. robot e-HAP)
    lampu: lobi.lampu,
    mula,
    // Gerakkan p sebanyak (dx, dz) dengan perlanggaran terhadap dinding dan perabot.
    gerak(p, dx, dz) {
      let x = p.x + dx, z = p.z + dz;
      const r = Math.hypot(x, z);
      if (r > R_JALAN) { x *= R_JALAN / r; z *= R_JALAN / r; }
      for (let ulang = 0; ulang < 2; ulang++) for (const h of halangan) {
        const ex = x - h.x, ez = z - h.z, d = Math.hypot(ex, ez), m = h.r + SAIZ_AVATAR;
        if (d < m && d > 1e-6) { x = h.x + (ex / d) * m; z = h.z + (ez / d) * m; }
      }
      p.x = x; p.z = z;
    },
    kemas(dt, pos) { lobi.kemas(dt); gerbang.kemas(dt); peta.kemas(dt, pos); },
  };
}
