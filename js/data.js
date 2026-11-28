// Ambil data dari Supabase dan hitung rekap
import { S } from './state.js';
import { q } from './ui.js';
import { iso, geser } from './util.js';

let urutanMuat = 0;

// Mengembalikan false jika hasilnya sudah usang (pengguna keburu pindah)
export async function muat() {
  const nomor = ++urutanMuat;
  const dari = iso(geser(S.bulan, -5)), sebelum = iso(geser(S.bulan, 1));
  const kategori = await q(S.db.from('kk_kategori').select('*').order('nama'));
  const anggota = await q(S.db.from('kk_anggota').select('*'));
  // Supabase membatasi 1000 baris per permintaan, jadi diambil bertahap
  let semua = [], hal;
  do {
    hal = await q(S.db.from('kk_transaksi').select('*').gte('tanggal', dari).lt('tanggal', sebelum)
      .order('tanggal', { ascending: false }).order('dibuat_pada', { ascending: false }).order('id')
      .range(semua.length, semua.length + 999));
    semua = semua.concat(hal);
  } while (hal.length === 1000);
  if (nomor !== urutanMuat || !S.user) return false;
  Object.assign(S, { kategori, anggota, transaksi: semua });
  return true;
}

export const diBulan = d => S.transaksi.filter(t => t.tanggal.startsWith(iso(d).slice(0, 7)));
export const total = (list, jenis) => list.filter(t => t.jenis === jenis).reduce((s, t) => s + t.jumlah, 0);
export const perKategori = (list, id) => list.filter(t => t.kategori_id === id).reduce((s, t) => s + t.jumlah, 0);
