// Kerangka layar utama: header, navigasi, dan pergantian halaman
import { S } from './state.js';
import { $, rp, geser, namaBulan } from './util.js';
import { aksi, toast } from './ui.js';
import { muat, diBulan, total } from './data.js';
import { formTransaksi, formKategori } from './formulir.js';
import { isiRekap } from './halaman/rekap.js';
import { isiRiwayat } from './halaman/riwayat.js';
import { isiAtur } from './halaman/atur.js';

const app = $('#app');
const halaman = { rekap: isiRekap, riwayat: isiRiwayat, atur: isiAtur };
const tombolTab = (id, label) => `<button data-tab="${id}" class="${S.tab === id ? 'aktif' : ''}">${label}</button>`;

export async function segarkan() { if (await muat()) tampil(); }

function pindah(tombol, n) {
  aksi(tombol, async () => {
    const lama = S.bulan; S.bulan = geser(S.bulan, n);
    try { await segarkan(); } catch (e) { S.bulan = lama; throw e; }
  });
}

function tampil() {
  const list = diBulan(S.bulan), m = total(list, 'masuk'), k = total(list, 'keluar');
  app.innerHTML = `<header><div class="bulan"><button id="prev" aria-label="Bulan sebelumnya">‹</button>
    <b>${namaBulan(S.bulan)}</b><button id="next" aria-label="Bulan berikutnya">›</button></div>
    <div class="saldo"><small>Selisih bulan ini</small><br>${rp(m - k)}</div>
    <div class="dua"><div><small>Pemasukan</small><b class="in">${rp(m)}</b></div><div><small>Pengeluaran</small><b class="out">${rp(k)}</b></div></div></header>
    ${halaman[S.tab](list)}
    <nav>${tombolTab('rekap','Rekap')}${tombolTab('riwayat','Riwayat')}<button class="tambah" id="tambah" aria-label="Tambah transaksi">+</button>${tombolTab('atur','Atur')}</nav>`;
  $('#prev').onclick = e => pindah(e.currentTarget, -1);
  $('#next').onclick = e => pindah(e.currentTarget, 1);
  $('#tambah').onclick = () => formTransaksi(segarkan);
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; tampil(); scrollTo(0, 0); });
  app.querySelectorAll('[data-trx]').forEach(b => b.onclick = () => formTransaksi(segarkan, S.transaksi.find(t => t.id === b.dataset.trx)));
  app.querySelectorAll('[data-kat]').forEach(b => b.onclick = () => formKategori(segarkan, S.kategori.find(c => c.id === b.dataset.kat)));
  if (S.tab === 'atur') {
    $('#katbaru').onclick = () => formKategori(segarkan);
    $('#segar').onclick = e => aksi(e.currentTarget, async () => { await segarkan(); toast('Data diperbarui'); });
    $('#out').onclick = () => S.db.auth.signOut();
  }
}
