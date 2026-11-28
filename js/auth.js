// Login (akun dibuat dan didaftarkan oleh admin)
import { S } from './state.js';
import { $, esc, awalBulan } from './util.js';
import { q, saatKirim, terjemah } from './ui.js';
import { segarkan } from './tampilan.js';

const app = $('#app');

export function layarLogin() {
  app.innerHTML = `<h1>Satu Tujuan</h1><p>Khusus anggota yang terdaftar.</p>
  <form id="f"><label for="em">Email</label><input id="em" name="email" type="email" required autocomplete="email">
  <label for="pw">Kata sandi</label><input id="pw" name="password" type="password" required autocomplete="current-password">
  <button class="penuh">Masuk</button></form>
  <p class="info">Belum punya akun? Hubungi admin.</p>`;
  saatKirim($('#f'), async d => {
    S.user = (await q(S.db.auth.signInWithPassword(d))).user;
    await masuk();
  });
}

export async function masuk() {
  try {
    S.anggota = await q(S.db.from('kk_anggota').select('*'));
    S.saya = S.anggota.find(a => a.user_id === S.user.id);
    if (!S.saya) return layarDitolak();
    S.keluarga = await q(S.db.from('kk_keluarga').select('*').single());
    S.bulan = awalBulan(); S.tab = 'rekap'; S.jenisTabungan = 'keluarga';
    await segarkan();
  } catch (e) {
    app.innerHTML = `<p class="info">${esc(terjemah(e))}</p><button class="penuh" id="ulang">Coba lagi</button><button class="penuh lain" id="out">Keluar akun</button><p class="info"><a href="diagnosa.html">Buka diagnosa</a></p>`;
    $('#ulang').onclick = masuk; $('#out').onclick = () => S.db.auth.signOut();
  }
}

function layarDitolak() {
  app.innerHTML = `<h1>Belum punya akses</h1><p>Akun <b>${esc(S.user.email || '')}</b> belum didaftarkan oleh admin.</p>
  <button class="penuh" id="ulang">Coba lagi</button><button class="penuh lain" id="out">Keluar akun</button>`;
  $('#ulang').onclick = masuk; $('#out').onclick = () => S.db.auth.signOut();
}
