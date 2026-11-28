// Login, daftar, dan bergabung ke keluarga
import { S } from './state.js';
import { $, esc, awalBulan } from './util.js';
import { q, saatKirim, terjemah, toast } from './ui.js';
import { segarkan } from './tampilan.js';

const app = $('#app');

export function layarLogin() {
  app.innerHTML = `<h1>Dompet Keluarga</h1><p>Rekap pemasukan dan pengeluaran bulanan.</p>
  <form id="f"><label for="em">Email</label><input id="em" name="email" type="email" required autocomplete="email">
  <label for="pw">Kata sandi (minimal 6 karakter)</label><input id="pw" name="password" type="password" minlength="6" required autocomplete="current-password">
  <button class="penuh" value="masuk">Masuk</button><button class="penuh lain" value="daftar">Daftar akun baru</button></form>
  <p class="info"><a href="diagnosa.html">Ada masalah? Buka diagnosa</a></p>`;
  saatKirim($('#f'), async (d, tombol) => {
    if (tombol?.value === 'daftar') {
      const r = await q(S.db.auth.signUp({ ...d, options: { emailRedirectTo: location.origin } }));
      if (!r.session) return toast('Cek email untuk konfirmasi, lalu masuk');
      S.user = r.user;
    } else S.user = (await q(S.db.auth.signInWithPassword(d))).user;
    await masuk();
  });
}

export async function masuk() {
  try {
    S.anggota = await q(S.db.from('kk_anggota').select('*'));
    S.saya = S.anggota.find(a => a.user_id === S.user.id);
    if (!S.saya) return layarKeluarga();
    S.keluarga = await q(S.db.from('kk_keluarga').select('*').single());
    S.bulan = awalBulan(); S.tab = 'rekap';
    await segarkan();
  } catch (e) {
    app.innerHTML = `<p class="info">${esc(terjemah(e))}</p><button class="penuh" id="ulang">Coba lagi</button><button class="penuh lain" id="out">Keluar akun</button><p class="info"><a href="diagnosa.html">Buka diagnosa</a></p>`;
    $('#ulang').onclick = masuk; $('#out').onclick = () => S.db.auth.signOut();
  }
}

function layarKeluarga() {
  app.innerHTML = `<h1>Satu langkah lagi</h1>
  <h2>Buat keluarga baru</h2><form id="baru"><label for="n1">Nama Anda</label><input id="n1" name="saya" required maxlength="40">
  <label for="nk">Nama keluarga</label><input id="nk" name="keluarga" required maxlength="60"><button class="penuh">Buat</button></form>
  <h2>Atau gabung dengan kode undangan</h2><form id="ikut"><label for="n2">Nama Anda</label><input id="n2" name="saya" required maxlength="40">
  <label for="kd">Kode undangan</label><input id="kd" name="kode" required autocapitalize="characters"><button class="penuh lain">Gabung</button></form>
  <button class="penuh hapus" id="out">Keluar akun</button>`;
  saatKirim($('#baru'), async d => { await q(S.db.rpc('kk_buat_keluarga', { nama_keluarga: d.keluarga, nama_saya: d.saya })); await masuk(); });
  saatKirim($('#ikut'), async d => { await q(S.db.rpc('kk_gabung', { kode_undangan: d.kode, nama_saya: d.saya })); await masuk(); });
  $('#out').onclick = () => S.db.auth.signOut();
}
