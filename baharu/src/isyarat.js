// Isyarat kecil daripada dunia 3D kepada enjin bunyi (kesan.js): percikan air, semburan gajah, bunga api dan kilat.
// Tiada pendengar = tiada kesan, jadi bilik lain yang menggunakan modul yang sama tidak terjejas.
export const isyarat = { dengar: null, hantar(nama, x = 0, z = 0, k = 1) { this.dengar?.(nama, x, z, k); } };
