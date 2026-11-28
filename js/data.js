// Ambil data dari Supabase dan hitung rekap
import { S } from './state.js';
import { q } from './ui.js';
import { iso, geser } from './util.js';

let urutanMuat = 0;

// Mengembalikan false jika hasilnya sudah usang (pengguna keburu pindah)
export async function muat() {
  const nomor = ++urutanMuat;
  const tahun = S.bulan.getFullYear();
  const kategori = await q(S.db.from('kk_kategori').select('*').order('nama'));
  const anggota = await q(S.db.from('kk_anggota').select('*'));
  const transaksi = await ambilSemua(() => S.db.from('kk_transaksi').select('*')
    .gte('tanggal', `${tahun}-01-01`).lt('tanggal', `${tahun + 1}-01-01`));
  // Tabungan diambil seluruhnya karena saldo dihitung sejak awal
  const tabungan = await ambilSemua(() => S.db.from('kk_tabungan').select('*'));
  if (nomor !== urutanMuat || !S.user) return false;
  Object.assign(S, { kategori, anggota, transaksi, tabungan });
  return true;
}

// Supabase membatasi 1000 baris per permintaan, jadi diambil bertahap
async function ambilSemua(buat) {
  let semua = [], hal;
  do {
    hal = await q(buat().order('tanggal', { ascending: false }).order('dibuat_pada', { ascending: false }).order('id')
      .range(semua.length, semua.length + 999));
    semua = semua.concat(hal);
  } while (hal.length === 1000);
  return semua;
}

export const diBulan = d => S.transaksi.filter(t => t.tanggal.startsWith(iso(d).slice(0, 7)));
export const total = (list, jenis) => list.filter(t => t.jenis === jenis).reduce((s, t) => s + t.jumlah, 0);
export const perKategori = (list, id) => list.filter(t => t.kategori_id === id).reduce((s, t) => s + t.jumlah, 0);

// ---- Tabungan
export const saldo = list => list.reduce((s, t) => s + (t.arah === 'setor' ? t.jumlah : -t.jumlah), 0);
// Semua catatan tabungan sampai akhir bulan yang dipilih
export const tabunganSampai = (jenis, bulan) => S.tabungan.filter(t => t.jenis === jenis && t.tanggal < iso(geser(bulan, 1)));
export const namaAnak = list => [...new Set(list.map(t => t.pemilik))].sort((a, b) => a.localeCompare(b));
