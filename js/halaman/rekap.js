// Halaman Rekap: anggaran per kategori dan grafik 6 bulan
import { S } from '../state.js';
import { esc, rp, namaBulan } from '../util.js';
import { diBulan, total, perKategori } from '../data.js';

function daftarAnggaran(list) {
  const baris = S.kategori.filter(c => c.jenis === 'keluar')
    .map(c => ({ ...c, pakai: perKategori(list, c.id) }))
    .filter(c => c.pakai || c.anggaran).sort((a, b) => b.pakai - a.pakai);
  const totalKeluar = total(list, 'keluar');
  return baris.map(c => {
    const p = c.anggaran ? c.pakai / c.anggaran : c.pakai / totalKeluar;
    const warna = !c.anggaran ? '' : p > 1 ? 'out' : p >= .8 ? 'warn' : '';
    const ket = !c.anggaran ? `${Math.round(p * 100)}% dari pengeluaran`
      : p > 1 ? `⚠ Lewat ${rp(c.pakai - c.anggaran)} dari batas ${rp(c.anggaran)}`
      : `${p >= .8 ? '⚠ Hampir habis, sisa' : 'Sisa'} ${rp(c.anggaran - c.pakai)} dari ${rp(c.anggaran)}`;
    return `<div class="item"><div class="atas"><span>${esc(c.nama)}</span><b>${rp(c.pakai)}</b></div>
      <div class="bar"><i class="${warna}" style="width:${Math.min(p * 100, 100)}%"></i></div><small class="${warna}">${ket}</small></div>`;
  }).join('');
}

const BULAN = Array.from({ length: 12 }, (_, i) => i);

function grafik() {
  const tahun = S.bulan.getFullYear();
  const data = BULAN.map(i => { const d = new Date(tahun, i, 1), l = diBulan(d); return { d, m: total(l,'masuk'), k: total(l,'keluar') }; });
  const maks = Math.max(0, ...data.flatMap(x => [x.m, x.k]));
  const tinggi = v => v ? Math.max(2, v / maks * 100) : 0;
  const m = total(S.transaksi, 'masuk'), k = total(S.transaksi, 'keluar');
  return `<div class="grafik">${data.map(x => `<div class="kolom${x.d.getMonth() === S.bulan.getMonth() ? ' pilihan' : ''}" title="${namaBulan(x.d)}: masuk ${rp(x.m)}, keluar ${rp(x.k)}">
    <div class="batang"><i style="height:${tinggi(x.m)}%"></i><i style="height:${tinggi(x.k)}%"></i></div>${namaBulan(x.d, { month: 'short' })}</div>`).join('')}</div>
    <p class="info"><span class="in">■ Masuk</span> &nbsp; <span class="out">■ Keluar</span> &nbsp; Tertinggi: ${rp(maks)}</p>
    <div class="item"><div class="atas"><span>Pemasukan ${tahun}</span><b class="in">${rp(m)}</b></div></div>
    <div class="item"><div class="atas"><span>Pengeluaran ${tahun}</span><b class="out">${rp(k)}</b></div></div>
    <div class="item"><div class="atas"><span>Selisih ${tahun}</span><b>${rp(m - k)}</b></div></div>`;
}

export const isiRekap = list => `<h2>Pengeluaran per kategori & anggaran</h2>
  <div class="card">${daftarAnggaran(list) || '<p class="info">Belum ada pengeluaran. Tekan + untuk mencatat.</p>'}</div>
  <h2>Grafik tahun ${S.bulan.getFullYear()} (12 bulan)</h2><div class="card">${grafik()}</div>`;
