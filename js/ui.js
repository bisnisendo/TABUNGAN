// Pesan, penanganan error, dan pengunci tombol
import { $ } from './util.js';
const dlg = $('#dlg');
export function toast(pesan) {
  const t = $('#toast');
  (dlg.open ? dlg : document.body).appendChild(t);
  t.textContent = pesan; t.style.display = 'block';
  clearTimeout(t._w); t._w = setTimeout(() => t.style.display = 'none', 4000);
}
export function terjemah(e) {
  const m = e.message || String(e);
  if (/kk_tabungan/.test(m) && /schema cache|does not exist/i.test(m)) return 'Database belum diperbarui. Jalankan sql/update-v3.sql di Supabase.';
  if (/Invalid login/i.test(m)) return 'Email atau kata sandi salah';
  if (/not confirmed/i.test(m)) return 'Email belum dikonfirmasi, cek kotak masuk';
  if (/already registered/i.test(m)) return 'Email sudah terdaftar, silakan masuk';
  if (/foreign key/i.test(m)) return 'Kategori masih dipakai transaksi, tidak bisa dihapus';
  if (/duplicate key/i.test(m)) return 'Nama kategori sudah ada';
  if (/fetch|network/i.test(m)) return 'Tidak ada koneksi internet';
  return m;
}
export async function q(janji) { const { data, error } = await janji; if (error) throw error; return data; }

// Jalankan aksi sambil mengunci tombol agar tidak terkirim dua kali
export async function aksi(tombol, fn) {
  if (tombol) tombol.disabled = true;
  try { await fn(); } catch (e) { toast(terjemah(e)); }
  finally { if (tombol) tombol.disabled = false; }
}
export function saatKirim(form, fn) {
  form.onsubmit = e => { e.preventDefault(); aksi(e.submitter, () => fn(Object.fromEntries(new FormData(form)), e.submitter)); };
}
