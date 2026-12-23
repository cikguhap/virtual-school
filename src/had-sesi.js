// Had sesi: log masuk kekal sehingga log keluar, maksimum 8 jam. Skrip biasa; dimuat selepas identiti.js.
// (Semakan di peranti. Pelayan Identiti pula menamatkan sesi selepas 6 jam tanpa aktiviti.)
(function () {
  'use strict';
  var KUNCI = 'sekolah-maya-masa', HAD = 8 * 3600 * 1000;
  window.smHadSesi = function () {
    try {
      var I = window.SekolahMayaIdentiti;
      if (!I.ada()) { localStorage.removeItem(KUNCI); return Promise.resolve(false); }
      var mula = +localStorage.getItem(KUNCI);
      if (!mula) { localStorage.setItem(KUNCI, String(Date.now())); return Promise.resolve(false); }
      if (Date.now() - mula < HAD) return Promise.resolve(false);
      localStorage.removeItem(KUNCI); localStorage.removeItem('sekolah-maya-profil');
      return I.logKeluar().then(function () { return true; });
    } catch (e) { return Promise.resolve(false); }
  };
})();
