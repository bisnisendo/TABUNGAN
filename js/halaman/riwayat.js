// Halaman Riwayat: daftar transaksi per hari
import { S } from '../state.js';
import { esc, rp } from '../util.js';

export function isiRiwayat(list) {
  if (!list.length) return '<p class="info">Belum ada transaksi di bulan ini.</p>';
  const hari = {};
  list.forEach(t => (hari[t.tanggal] ||= []).push(t));
  return Object.entries(hari).map(([tgl, l]) => `<h2>${new Date(tgl + 'T00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
    <div class="card">${l.map(t => {
      const c = S.kategori.find(c => c.id === t.kategori_id), a = S.anggota.find(a => a.user_id === t.dibuat_oleh);
      return `<button class="row" data-trx="${t.id}"><span>${esc(c?.nama || '-')}<small>${esc([t.catatan, a?.nama].filter(Boolean).join(' · '))}</small></span>
        <b class="${t.jenis === 'masuk' ? 'in' : 'out'}">${t.jenis === 'masuk' ? '+' : '-'}${rp(t.jumlah)}</b></button>`;
    }).join('')}</div>`).join('');
}
