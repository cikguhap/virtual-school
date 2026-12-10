// Kad "Log masuk Sekolah Maya" (gaya kad Bilik Disiplin) di atas adegan lobi.
// Log masuk sekali melalui Identiti; kali pertama dengan kata laluan sementara: wajib tukar.
import { logMasuk, tukarKataLaluan } from './auth.js';
import { bunyi } from './bunyi.js';

const el = (id) => document.getElementById(id);

/** Papar kad dan selesai dengan profil apabila log masuk berjaya. Kad tidak boleh ditutup tanpa log masuk. */
export function mintaLogMasuk(mesej = '') {
  const tabir = el('tabir-masuk'), borang = el('lm-borang'), tukar = el('lm-tukar');
  const m = el('lm-mesej');
  m.textContent = mesej; m.hidden = !mesej;
  borang.hidden = false; tukar.hidden = true;
  tabir.hidden = false;
  tabir.onkeydown = (e) => e.stopPropagation();   // WASD/Q/E tidak menggerakkan avatar semasa menaip
  document.body.classList.add('perlu-masuk');
  setTimeout(() => el('lm-id').focus(), 50);

  const ralat = (id, teks) => { const r = el(id); r.textContent = teks || ''; r.hidden = !teks; };
  const sibuk = (f, ya, teks) => { const b = f.querySelector('button[type=submit]'); b.disabled = ya; if (teks) b.textContent = teks; };

  return new Promise((selesai) => {
    let kataLama = '';
    const tamat = (profil) => {
      bunyi.berjaya();
      // Pilih watak SEKALI selepas setiap log masuk (di lobi, atau di bilik jika terus ke ?kembali=)
      try { localStorage.setItem('sekolah-maya-pilih', '1'); } catch { /* storan disekat */ }
      document.activeElement?.blur?.();   // fokus tidak kekal dalam medan kata laluan: WASD terus menggerakkan watak
      tabir.hidden = true;
      document.body.classList.remove('perlu-masuk');
      el('lm-kata').value = ''; el('lm-baru').value = ''; el('lm-ulang').value = ''; kataLama = '';
      selesai(profil);
    };

    borang.onsubmit = async (e) => {
      e.preventDefault();
      const id = el('lm-id').value.trim(), kata = el('lm-kata').value;
      if (!id || !kata) return bunyi.gagal(), ralat('lm-ralat', 'Masukkan ID pengguna dan kata laluan.');
      ralat('lm-ralat', ''); sibuk(borang, true, 'Menyemak…');
      try {
        const r = await logMasuk(id, kata);
        if (r.mestiTukar) {
          kataLama = kata;
          borang.hidden = true; tukar.hidden = false; m.hidden = true;
          el('lm-baru').focus();
        } else tamat(r.profil);
      } catch (err) {
        bunyi.gagal();
        ralat('lm-ralat', err.message);
      } finally { sibuk(borang, false, 'Log masuk'); }
    };

    tukar.onsubmit = async (e) => {
      e.preventDefault();
      const baru = el('lm-baru').value, ulang = el('lm-ulang').value;
      if (baru.length < 8) return ralat('lm-ralat2', 'Kata laluan baharu mesti sekurang-kurangnya 8 aksara.');
      if (baru !== ulang) return ralat('lm-ralat2', 'Kata laluan baharu tidak sepadan.');
      ralat('lm-ralat2', ''); sibuk(tukar, true, 'Menyimpan…');
      try { tamat(await tukarKataLaluan(kataLama, baru)); } catch (err) {
        if (err.message === 'SESI_TAMAT') { tukar.hidden = true; borang.hidden = false; ralat('lm-ralat', 'Sesi tamat. Log masuk semula.'); }
        else { bunyi.gagal(); ralat('lm-ralat2', err.message); }
      } finally { sibuk(tukar, false, 'Simpan dan masuk'); }
    };
  });
}
