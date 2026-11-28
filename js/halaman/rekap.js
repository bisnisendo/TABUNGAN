// Halaman Rekap: anggaran per kategori dan grafik 6 bulan
import { S } from '../state.js';
import { esc, rp, geser, namaBulan } from '../util.js';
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

function grafik() {
  const enam = [-5,-4,-3,-2,-1,0].map(n => { const d = geser(S.bulan, n), l = diBulan(d); return { d, m: total(l,'masuk'), k: total(l,'keluar') }; });
  const maks = Math.max(0, ...enam.flatMap(x => [x.m, x.k]));
  const tinggi = v => v ? Math.max(2, v / maks * 100) : 0;
  return `<div class="grafik">${enam.map(x => `<div class="kolom" title="Masuk ${rp(x.m)}, keluar ${rp(x.k)}">
    <div class="batang"><i style="height:${tinggi(x.m)}%"></i><i style="height:${tinggi(x.k)}%"></i></div>${namaBulan(x.d, { month: 'short' })}</div>`).join('')}</div>
    <p class="info"><span class="in">■ Masuk</span> &nbsp; <span class="out">■ Keluar</span> &nbsp; Tertinggi: ${rp(maks)}</p>`;
}

export const isiRekap = list => `<h2>Pengeluaran per kategori & anggaran</h2>
  <div class="card">${daftarAnggaran(list) || '<p class="info">Belum ada pengeluaran. Tekan + untuk mencatat.</p>'}</div>
  <h2>Grafik 6 bulan</h2><div class="card">${grafik()}</div>`;
