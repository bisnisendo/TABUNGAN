// Titik awal aplikasi
import { S } from './state.js';
import { $, esc } from './util.js';
import { terjemah, toast } from './ui.js';
import { layarLogin, masuk } from './auth.js';
import { segarkan } from './tampilan.js';

const app = $('#app'), dlg = $('#dlg');

async function mulai() {
  const k = window.KONFIG;
  if (!k?.SUPABASE_URL || !k.SUPABASE_ANON_KEY) {
    app.innerHTML = '<h1>Belum tersambung</h1><p>Isi <b>SUPABASE_URL</b> dan <b>SUPABASE_ANON_KEY</b> di file <b>js/config.js</b>. Langkahnya ada di README.md.</p><p class="info"><a href="diagnosa.html">Buka diagnosa</a></p>';
    return;
  }
  if (!window.supabase) { app.innerHTML = '<p class="info">Gagal memuat. Periksa internet lalu buka ulang.</p>'; return; }
  S.db = window.supabase.createClient(k.SUPABASE_URL, k.SUPABASE_ANON_KEY);
  S.db.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') { S.user = null; dlg.close(); $('#cetak').innerHTML = ''; layarLogin(); } });
  const { data } = await S.db.auth.getSession();
  S.user = data.session?.user;
  S.user ? await masuk() : layarLogin();
}

// Muat ulang saat aplikasi dibuka kembali, agar catatan anggota lain muncul
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && S.user && S.keluarga && !dlg.open) segarkan().catch(e => toast(terjemah(e)));
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
mulai().catch(e => app.innerHTML = `<p class="info">${esc(terjemah(e))}</p>`);
