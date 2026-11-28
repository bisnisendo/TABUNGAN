// Data yang dipakai bersama antar modul
import { awalBulan } from './util.js';
export const S = {
  db: null, user: null, saya: null, keluarga: null,
  anggota: [], kategori: [], transaksi: [], tabungan: [],
  bulan: awalBulan(), tab: 'rekap', jenisTabungan: 'keluarga'
};
