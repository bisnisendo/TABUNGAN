// Formulir transaksi, tabungan, dan kategori (muncul dari bawah layar)
import { S } from './state.js';
import { $, esc, angka, iso } from './util.js';
import { q, aksi, saatKirim, toast } from './ui.js';
import { saldo, namaAnak } from './data.js';

const dlg = $('#dlg');

function bukaForm(html) {
  document.body.appendChild($('#toast')); // agar tidak ikut terhapus
  dlg.innerHTML = `<form id="fd">${html}<button type="button" class="penuh lain" id="batal">Batal</button></form>`;
  dlg.showModal();
  $('#batal').onclick = () => dlg.close();
  dlg.querySelectorAll('[inputmode=numeric]').forEach(i => i.oninput = () => i.value = angka(i.value) ? angka(i.value).toLocaleString('id-ID') : '');
}
function tombolHapus(tabel, id, tanya, segarkan) {
  $('#hapus')?.addEventListener('click', e => {
    if (!confirm(tanya)) return;
    aksi(e.target, async () => { await q(S.db.from(tabel).delete().eq('id', id)); dlg.close(); await segarkan(); });
  });
}

export function formTransaksi(segarkan, t) {
  const hariIni = new Date(), tglAwal = iso(S.bulan).slice(0,7) === iso(hariIni).slice(0,7) ? iso(hariIni) : iso(S.bulan);
  bukaForm(`<div class="pilih"><button type="button" data-j="keluar">Pengeluaran</button><button type="button" data-j="masuk">Pemasukan</button></div>
    <label for="jm">Jumlah (Rp)</label><input id="jm" name="jumlah" inputmode="numeric" required autocomplete="off" value="${t ? t.jumlah.toLocaleString('id-ID') : ''}">
    <label for="kt">Kategori</label><select id="kt" name="kategori_id" required></select>
    <label for="tg">Tanggal</label><input id="tg" name="tanggal" type="date" required value="${t?.tanggal || tglAwal}">
    <label for="ct">Catatan (boleh kosong)</label><input id="ct" name="catatan" maxlength="200" value="${esc(t?.catatan || '')}">
    <button class="penuh">Simpan</button>${t ? '<button type="button" class="penuh hapus" id="hapus">Hapus transaksi</button>' : ''}`);
  let jenis = t?.jenis || 'keluar';
  const pilih = j => {
    jenis = j;
    dlg.querySelectorAll('[data-j]').forEach(b => b.className = b.dataset.j === j ? '' : 'lain');
    $('#kt').innerHTML = S.kategori.filter(c => c.jenis === j).map(c => `<option value="${c.id}" ${c.id === t?.kategori_id ? 'selected' : ''}>${esc(c.nama)}</option>`).join('');
  };
  dlg.querySelectorAll('[data-j]').forEach(b => b.onclick = () => pilih(b.dataset.j));
  pilih(jenis);
  saatKirim($('#fd'), async d => {
    const isi = { ...d, jenis, jumlah: angka(d.jumlah) };
    if (!isi.jumlah) return toast('Jumlah harus lebih dari 0');
    const tabel = S.db.from('kk_transaksi');
    await q(t ? tabel.update(isi).eq('id', t.id) : tabel.insert({ ...isi, keluarga_id: S.keluarga.id }));
    dlg.close();
    const [y, m] = isi.tanggal.split('-');
    S.bulan = new Date(+y, m - 1, 1);
    await segarkan(); toast('Tersimpan');
  });
  tombolHapus('kk_transaksi', t?.id, 'Hapus transaksi ini?', segarkan);
}

export function formKategori(segarkan, c) {
  bukaForm(`<label for="nm">Nama kategori</label><input id="nm" name="nama" required maxlength="40" value="${esc(c?.nama || '')}">
    ${c ? '' : '<label for="jn">Jenis</label><select id="jn" name="jenis"><option value="keluar">Pengeluaran</option><option value="masuk">Pemasukan</option></select>'}
    <div id="wadah"><label for="ag">Batas anggaran per bulan (kosong = tanpa batas)</label><input id="ag" name="anggaran" inputmode="numeric" value="${c?.anggaran ? c.anggaran.toLocaleString('id-ID') : ''}"></div>
    <button class="penuh">Simpan</button>${c ? '<button type="button" class="penuh hapus" id="hapus">Hapus kategori</button>' : ''}`);
  const atur = j => $('#wadah').hidden = j === 'masuk';
  atur(c?.jenis || 'keluar');
  if (!c) $('#jn').onchange = e => atur(e.target.value);
  saatKirim($('#fd'), async d => {
    const jenis = c?.jenis || d.jenis;
    const isi = { nama: d.nama.trim(), anggaran: jenis === 'keluar' ? angka(d.anggaran) : 0 };
    const tabel = S.db.from('kk_kategori');
    await q(c ? tabel.update(isi).eq('id', c.id) : tabel.insert({ ...isi, jenis, keluarga_id: S.keluarga.id }));
    dlg.close(); await segarkan();
  });
  tombolHapus('kk_kategori', c?.id, 'Hapus kategori ini?', segarkan);
}

export function formTabungan(segarkan, t) {
  const jenis = t?.jenis || S.jenisTabungan, anak = jenis === 'anak';
  const daftar = namaAnak(S.tabungan.filter(x => x.jenis === 'anak'));
  const hariIni = new Date(), tglAwal = iso(S.bulan).slice(0,7) === iso(hariIni).slice(0,7) ? iso(hariIni) : iso(S.bulan);
  bukaForm(`<h2>Tabungan ${anak ? 'anak' : 'keluarga'}</h2>
    <label for="ar">Jenis catatan</label><select id="ar" name="arah"><option value="setor">Setor (menabung)</option><option value="tarik" ${t?.arah === 'tarik' ? 'selected' : ''}>Tarik (diambil)</option></select>
    ${anak ? `<label for="pm">Nama anak</label><input id="pm" name="pemilik" list="anak" required maxlength="40" autocomplete="off" value="${esc(t?.pemilik || (daftar.length === 1 ? daftar[0] : ''))}"><datalist id="anak">${daftar.map(n => `<option value="${esc(n)}">`).join('')}</datalist>` : ''}
    <label for="jm">Jumlah (Rp)</label><input id="jm" name="jumlah" inputmode="numeric" required autocomplete="off" value="${t ? t.jumlah.toLocaleString('id-ID') : ''}">
    <label for="tg">Tanggal</label><input id="tg" name="tanggal" type="date" required value="${t?.tanggal || tglAwal}">
    <label for="ct">Catatan (boleh kosong)</label><input id="ct" name="catatan" maxlength="200" value="${esc(t?.catatan || '')}">
    <button class="penuh">Simpan</button>${t ? '<button type="button" class="penuh hapus" id="hapus">Hapus catatan</button>' : ''}`);
  saatKirim($('#fd'), async d => {
    let pemilik = (d.pemilik || '').trim();
    if (anak && !pemilik) return toast('Isi nama anak');
    // "budi" dan "Budi" dianggap anak yang sama
    pemilik = daftar.find(n => n.toLowerCase() === pemilik.toLowerCase()) || pemilik;
    const isi = { ...d, pemilik, jumlah: angka(d.jumlah) };
    if (!isi.jumlah) return toast('Jumlah harus lebih dari 0');
    const ada = saldo(S.tabungan.filter(x => x.jenis === jenis && x.pemilik === pemilik && x.id !== t?.id));
    if (isi.arah === 'tarik' && isi.jumlah > ada) return toast('Saldo tabungan tidak cukup');
    const tabel = S.db.from('kk_tabungan');
    await q(t ? tabel.update(isi).eq('id', t.id) : tabel.insert({ ...isi, jenis, keluarga_id: S.keluarga.id }));
    dlg.close();
    const [y, m] = isi.tanggal.split('-');
    S.bulan = new Date(+y, m - 1, 1);
    await segarkan(); toast('Tersimpan');
  });
  tombolHapus('kk_tabungan', t?.id, 'Hapus catatan tabungan ini?', segarkan);
}
