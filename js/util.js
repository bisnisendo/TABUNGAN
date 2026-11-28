// Fungsi bantu umum
export const $ = s => document.querySelector(s);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const rp = n => (n < 0 ? '-' : '') + 'Rp ' + Math.abs(n).toLocaleString('id-ID');
export const angka = s => Number(String(s).replace(/\D/g, ''));
export const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const geser = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, 1);
export const awalBulan = () => geser(new Date(), 0);
export const namaBulan = (d, o = { month: 'long', year: 'numeric' }) => d.toLocaleDateString('id-ID', o);
