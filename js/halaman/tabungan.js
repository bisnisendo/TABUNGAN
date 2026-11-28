// Halaman Tabungan: dua slide, keluarga dan anak
import { S } from '../state.js';
import { esc, rp, iso, namaBulan } from '../util.js';
import { saldo, tabunganSampai, namaAnak } from '../data.js';

export function isiTabungan() {
  const jenis = S.jenisTabungan, semua = tabunganSampai(jenis, S.bulan);
  const bulanIni = semua.filter(t => t.tanggal.startsWith(iso(S.bulan).slice(0, 7)));
  const tombol = (j, label) => `<button data-slide="${j}" class="${j === jenis ? '' : 'lain'}">${label}</button>`;
  const perAnak = jenis === 'anak' && semua.length ? `<h2>Saldo per anak</h2><div class="card">${namaAnak(semua).map(n =>
    `<div class="item"><div class="atas"><span>${esc(n)}</span><b>${rp(saldo(semua.filter(t => t.pemilik === n)))}</b></div></div>`).join('')}</div>` : '';
  const riwayat = bulanIni.map(t => `<button class="row" data-tbg="${esc(t.id)}">
    <span>${esc(t.pemilik || (t.arah === 'setor' ? 'Setoran' : 'Penarikan'))}<small>${esc([new Date(t.tanggal + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }), t.catatan].filter(Boolean).join(' · '))}</small></span>
    <b class="${t.arah === 'setor' ? 'in' : 'out'}">${t.arah === 'setor' ? '+' : '-'}${rp(t.jumlah)}</b></button>`).join('');
  return `<div class="slide">${tombol('keluarga', 'Tabungan keluarga')}${tombol('anak', 'Tabungan anak')}</div>
    <div id="slide">${perAnak}<h2>Catatan ${namaBulan(S.bulan)}</h2>
    <div class="card">${riwayat || '<p class="info">Belum ada catatan di bulan ini. Tekan + untuk menabung.</p>'}</div></div>`;
}
