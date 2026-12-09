/* Identiti Sekolah Maya: log masuk sekali untuk hub dan semua bilik di cikguhap.github.io.
 * Skrip biasa (bukan modul) supaya boleh disalin terus ke dalam bilik: menetapkan window.SekolahMayaIdentiti.
 * Token disimpan dalam localStorage asal cikguhap.github.io, jadi dikongsi oleh semua bilik.
 * Tiada kata laluan disimpan; hanya token sesi (tamat di pelayan selepas 6 jam tanpa aktiviti).
 */
(function () {
  'use strict';
  if (window.SekolahMayaIdentiti) return;
  var URL_IDENTITI = 'https://script.google.com/macros/s/AKfycbxZj5Yu6AUFwk9CS-v4sIz3TBN8oUPAtJk1XmIL9fZbMXw57S91ajO_2d-g4mPgrQ/exec';
  var KUNCI = 'sekolah-maya-identiti';

  function token() { try { return localStorage.getItem(KUNCI) || ''; } catch (e) { return ''; } }
  function simpan(t) { try { if (t) localStorage.setItem(KUNCI, t); } catch (e) { /* storan disekat */ } }
  function buang() { try { localStorage.removeItem(KUNCI); } catch (e) { /* abaikan */ } }

  function panggil(fn, args) {
    return fetch(URL_IDENTITI, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, args: args }) })
      .then(function (r) { return r.json(); }, function () { throw new Error('Tidak dapat menghubungi pelayan Sekolah Maya. Semak sambungan Internet.'); })
      .then(function (d) { if (!d || !d.ok) throw new Error((d && d.ralat) || 'Ralat pelayan.'); return d.data; });
  }
  // Sesi tamat atau akaun tidak aktif: buang token supaya borang log masuk dipaparkan semula.
  function jagaSesi(p) {
    return p.catch(function (e) { if (e.message === 'SESI_TAMAT') buang(); throw e; });
  }

  window.SekolahMayaIdentiti = {
    URL: URL_IDENTITI,
    token: token,
    ada: function () { return !!token(); },
    /** {token, id, nama, mestiTukar, bilik:{pbs,erph,disiplin}} */
    logMasuk: function (id, kata) {
      return panggil('logMasuk', [id, kata]).then(function (d) { simpan(d.token); return d; });
    },
    tukarKataLaluan: function (lama, baharu) {
      return jagaSesi(panggil('tukarKataLaluan', [token(), lama, baharu])).then(function (d) { simpan(d.token); return d; });
    },
    semak: function () {
      if (!token()) return Promise.reject(new Error('SESI_TAMAT'));
      return jagaSesi(panggil('semakSesi', [token()]));
    },
    /** Log keluar dari semua bilik: token Identiti dibatalkan di pelayan dan dibuang dari peranti. */
    logKeluar: function () {
      var t = token(); buang();
      return t ? panggil('logKeluar', [t]).catch(function () { /* sudah tamat */ }) : Promise.resolve();
    },
  };
})();
