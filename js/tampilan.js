// Kerangka layar utama: header, navigasi, dan pergantian halaman
import { S } from './state.js';
import { $, rp, geser, namaBulan } from './util.js';
import { aksi, toast } from './ui.js';
import { muat, diBulan, total, saldo, tabunganSampai } from './data.js';
import { formTransaksi, formKategori, formTabungan } from './formulir.js';
import { isiRekap } from './halaman/rekap.js';
import { isiRiwayat } from './halaman/riwayat.js';
import { isiAtur } from './halaman/atur.js';
import { isiTabungan } from './halaman/tabungan.js';
import { isiCetak, pasangCetak, ikonPrinter } from './halaman/cetak.js';

const app = $('#app');
const halaman = { rekap: isiRekap, riwayat: isiRiwayat, atur: isiAtur, tabungan: isiTabungan, cetak: isiCetak };
const tombolTab = (id, label, ikon = '') => `<button data-tab="${id}" class="${S.tab === id ? 'aktif' : ''}">${ikon}<span>${label}</span></button>`;

function ringkasan(list) {
  if (S.tab === 'tabungan') {
    const k = saldo(tabunganSampai('keluarga', S.bulan)), a = saldo(tabunganSampai('anak', S.bulan));
    return `<div class="saldo"><small>Total tabungan</small><br>${rp(k + a)}</div>
      <div class="dua"><div><small>Keluarga</small><b class="in">${rp(k)}</b></div><div><small>Anak</small><b class="in">${rp(a)}</b></div></div>`;
  }
  const m = total(list, 'masuk'), k = total(list, 'keluar');
  return `<div class="saldo"><small>Selisih bulan ini</small><br>${rp(m - k)}</div>
    <div class="dua"><div><small>Pemasukan</small><b class="in">${rp(m)}</b></div><div><small>Pengeluaran</small><b class="out">${rp(k)}</b></div></div>`;
}

function gantiSlide(jenis) { S.jenisTabungan = jenis; tampil(); }

export async function segarkan() { if (await muat()) tampil(); }

function pindah(tombol, n) {
  aksi(tombol, async () => {
    const lama = S.bulan; S.bulan = geser(S.bulan, n);
    try { await segarkan(); } catch (e) { S.bulan = lama; throw e; }
  });
}

function tampil() {
  const list = diBulan(S.bulan);
  app.innerHTML = `<header><div class="bulan"><button id="prev" aria-label="Bulan sebelumnya">‹</button>
    <b>${namaBulan(S.bulan)}</b><button id="next" aria-label="Bulan berikutnya">›</button></div>
    ${ringkasan(list)}</header>
    ${halaman[S.tab](list)}
    <nav>${tombolTab('rekap','Rekap')}${tombolTab('riwayat','Riwayat')}${tombolTab('tabungan','Tabungan')}${tombolTab('cetak','Cetak', ikonPrinter)}${tombolTab('atur','Atur')}<button class="tambah" id="tambah" aria-label="Tambah catatan">+</button></nav>`;
  $('#prev').onclick = e => pindah(e.currentTarget, -1);
  $('#next').onclick = e => pindah(e.currentTarget, 1);
  $('#tambah').onclick = () => S.tab === 'tabungan' ? formTabungan(segarkan) : formTransaksi(segarkan);
  app.querySelectorAll('[data-slide]').forEach(b => b.onclick = () => gantiSlide(b.dataset.slide));
  app.querySelectorAll('[data-tbg]').forEach(b => b.onclick = () => formTabungan(segarkan, S.tabungan.find(t => t.id === b.dataset.tbg)));
  const slide = $('#slide');
  if (slide) { // geser kiri/kanan untuk berpindah tabungan
    let x, y;
    slide.ontouchstart = e => { x = e.touches[0].clientX; y = e.touches[0].clientY; };
    slide.ontouchend = e => {
      const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) gantiSlide(dx < 0 ? 'anak' : 'keluarga');
    };
  }
  if (S.tab === 'cetak') pasangCetak();
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; tampil(); scrollTo(0, 0); });
  app.querySelectorAll('[data-trx]').forEach(b => b.onclick = () => formTransaksi(segarkan, S.transaksi.find(t => t.id === b.dataset.trx)));
  app.querySelectorAll('[data-kat]').forEach(b => b.onclick = () => formKategori(segarkan, S.kategori.find(c => c.id === b.dataset.kat)));
  if (S.tab === 'atur') {
    $('#katbaru').onclick = () => formKategori(segarkan);
    $('#segar').onclick = e => aksi(e.currentTarget, async () => { await segarkan(); toast('Data diperbarui'); });
    $('#out').onclick = () => S.db.auth.signOut();
  }
}
