// Halaman Cetak: susun laporan bulanan lalu buka dialog cetak
import { S } from '../state.js';
import { $, esc, rp, iso, namaBulan } from '../util.js';
import { toast } from '../ui.js';
import { diBulan, total, perKategori, saldo, tabunganSampai, namaAnak } from '../data.js';

export const ikonPrinter = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/></svg>';

const BAGIAN = [['rekap','Rekap'],['masuk','Pemasukan'],['keluar','Pengeluaran'],['riwayat','Riwayat'],['keluarga','Tabungan keluarga'],['anak','Tabungan anak']];
let pilihan = new Set(BAGIAN.map(b => b[0]));

const tgl = s => s.split('-').reverse().join('/');
const sel = (v, angka) => `<td${angka ? ' class="angka"' : ''}>${v}</td>`;
// kolom bertanda # rata kanan
function tabel(judul, kepala, baris, kaki = []) {
  const kanan = kepala.map(k => k.startsWith('#'));
  const tr = r => `<tr>${r.map((v, i) => sel(v, kanan[i])).join('')}</tr>`;
  return `<h2>${judul}</h2><table><thead><tr>${kepala.map((k, i) => `<th${kanan[i] ? ' class="angka"' : ''}>${k.replace('#', '')}</th>`).join('')}</tr></thead>
    <tbody>${baris.length ? baris.map(tr).join('') : `<tr><td colspan="${kepala.length}">Tidak ada catatan.</td></tr>`}
    ${kaki.map(r => tr(r).replace('<tr>', '<tr class="jumlah">')).join('')}</tbody></table>`;
}

export function susunLaporan(dipilih) {
  const list = [...diBulan(S.bulan)].reverse(); // urut dari tanggal awal
  const m = total(list, 'masuk'), k = total(list, 'keluar');
  const kat = id => esc(S.kategori.find(c => c.id === id)?.nama || '-');
  const oleh = id => esc(S.anggota.find(a => a.user_id === id)?.nama || '-');
  const awal = iso(S.bulan);

  const daftar = (jenis, judul) => {
    const l = list.filter(t => t.jenis === jenis);
    return tabel(judul, ['Tanggal','Kategori','Catatan','#Jumlah'],
      l.map(t => [tgl(t.tanggal), kat(t.kategori_id), esc(t.catatan), rp(t.jumlah)]),
      [['Total', '', '', rp(total(l, jenis))]]);
  };

  const tabungan = (jenis, judul) => {
    const semua = tabunganSampai(jenis, S.bulan), ini = semua.filter(t => t.tanggal >= awal).reverse();
    const grup = jenis === 'anak' ? namaAnak(semua) : [''];
    const ringkas = tabel(judul, [jenis === 'anak' ? 'Nama anak' : 'Tabungan', '#Saldo awal', '#Setor', '#Tarik', '#Saldo akhir'],
      (semua.length ? grup : []).map(n => {
        const g = semua.filter(t => jenis !== 'anak' || t.pemilik === n), b = g.filter(t => t.tanggal >= awal);
        const jml = arah => b.filter(t => t.arah === arah).reduce((s, t) => s + t.jumlah, 0);
        return [esc(n || 'Keluarga'), rp(saldo(g.filter(t => t.tanggal < awal))), rp(jml('setor')), rp(jml('tarik')), rp(saldo(g))];
      }), jenis === 'anak' && semua.length ? [['Total', '', '', '', rp(saldo(semua))]] : []);
    const rinci = ini.length ? tabel(`Rincian ${judul.toLowerCase()}`, ['Tanggal', 'Keterangan', '#Setor', '#Tarik'],
      ini.map(t => [tgl(t.tanggal), esc([t.pemilik, t.catatan].filter(Boolean).join(' - ')), t.arah === 'setor' ? rp(t.jumlah) : '', t.arah === 'tarik' ? rp(t.jumlah) : ''])) : '';
    return ringkas + rinci;
  };

  const isi = {
    rekap: () => tabel('Rekap', ['Keterangan', '#Jumlah'], [['Pemasukan', rp(m)], ['Pengeluaran', rp(k)]], [['Selisih', rp(m - k)]])
      + tabel('Pengeluaran per kategori', ['Kategori', '#Terpakai', '#Batas', '#Sisa'],
        S.kategori.filter(c => c.jenis === 'keluar').map(c => ({ ...c, pakai: perKategori(list, c.id) })).filter(c => c.pakai || c.anggaran)
          .map(c => [esc(c.nama), rp(c.pakai), c.anggaran ? rp(c.anggaran) : '-', c.anggaran ? rp(c.anggaran - c.pakai) : '-'])),
    masuk: () => daftar('masuk', 'Pemasukan'),
    keluar: () => daftar('keluar', 'Pengeluaran'),
    riwayat: () => tabel('Riwayat', ['Tanggal', 'Kategori', 'Oleh', '#Masuk', '#Keluar'],
      list.map(t => [tgl(t.tanggal), kat(t.kategori_id), oleh(t.dibuat_oleh), t.jenis === 'masuk' ? rp(t.jumlah) : '', t.jenis === 'keluar' ? rp(t.jumlah) : '']),
      [['Total', '', '', rp(m), rp(k)]]),
    keluarga: () => tabungan('keluarga', 'Tabungan keluarga'),
    anak: () => tabungan('anak', 'Tabungan anak')
  };

  return `<h1>Satu Tujuan</h1><p>Laporan bulan ${namaBulan(S.bulan)} · dicetak ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
    ${BAGIAN.filter(([id]) => dipilih.has(id)).map(([id]) => isi[id]()).join('')}`;
}

export const isiCetak = () => `<h2>Cetak laporan ${namaBulan(S.bulan)}</h2>
  <div class="card">${BAGIAN.map(([id, label]) => `<label class="centang"><input type="checkbox" value="${id}" ${pilihan.has(id) ? 'checked' : ''}>${label}</label>`).join('')}</div>
  <button class="penuh" id="cetakBtn">${ikonPrinter}Cetak laporan</button>
  <p class="info">Pilih bulan dengan tombol ‹ › di atas. Di layar cetak, pilih printer atau "Simpan sebagai PDF".</p>`;

export function pasangCetak() {
  document.querySelectorAll('.centang input').forEach(c => c.onchange = () => c.checked ? pilihan.add(c.value) : pilihan.delete(c.value));
  $('#cetakBtn').onclick = () => {
    if (!pilihan.size) return toast('Pilih minimal satu bagian');
    $('#cetak').innerHTML = susunLaporan(pilihan);
    window.print();
  };
}
