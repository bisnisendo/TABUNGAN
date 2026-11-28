// Halaman Atur: kategori, anggota, kode undangan
import { S } from '../state.js';
import { esc, rp } from '../util.js';

const grup = (jenis, judul) => `<h2>${judul}</h2><div class="card">${S.kategori.filter(c => c.jenis === jenis).map(c =>
  `<button class="row" data-kat="${c.id}"><span>${esc(c.nama)}</span><span class="info" style="padding:0">${c.anggaran ? 'Batas ' + rp(c.anggaran) : 'Ubah ›'}</span></button>`).join('')}</div>`;

export const isiAtur = () => `${grup('keluar','Kategori pengeluaran & batas bulanan')}${grup('masuk','Kategori pemasukan')}
  <button class="penuh" id="katbaru">+ Kategori baru</button>
  <h2>Keluarga ${esc(S.keluarga.nama)}</h2><div class="card">${S.anggota.map(a => `<div class="item">${esc(a.nama)}${a.user_id === S.user.id ? ' (Anda)' : ''}</div>`).join('')}</div>
  <h2>Kode undangan</h2><div class="card"><div class="kode">${esc(S.keluarga.kode)}</div><p class="info">Berikan hanya kepada anggota keluarga. Siapa pun yang punya kode ini bisa melihat dan mengubah catatan.</p></div>
  <button class="penuh lain" id="segar">Muat ulang data</button><button class="penuh hapus" id="out">Keluar akun</button>
  <p class="info"><a href="diagnosa.html">Diagnosa aplikasi</a></p>`;
