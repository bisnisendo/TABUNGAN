// Pemeriksaan sambungan. Tidak menampilkan kunci maupun data transaksi.
(() => {
  const $ = s => document.querySelector(s);
  let laporan = [], gagal = 0;

  function catat(status, nama, ket = '') {
    if (status === 'GAGAL') gagal++;
    laporan.push(`[${status}] ${nama}${ket ? ' - ' + ket : ''}`);
    const el = document.createElement('div'); el.className = 'item';
    const warna = { OK: 'in', GAGAL: 'out', INFO: 'warn' }[status];
    el.innerHTML = '<div class="atas"><span></span><b class="' + warna + '">' + status + '</b></div><small class="info" style="text-align:left;padding:0"></small>';
    el.querySelector('span').textContent = nama;
    el.querySelector('small').textContent = ket;
    $('#hasil').appendChild(el);
  }
  const batas = (p, ms = 10000) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('Waktu habis')), ms))]);

  // Kunci rahasia tidak boleh ada di aplikasi
  function kunciRahasia(k) {
    if (k.startsWith('sb_secret_')) return true;
    try { return JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role'; }
    catch { return false; }
  }

  async function periksa() {
    laporan = []; gagal = 0; $('#hasil').innerHTML = ''; $('#ringkas').textContent = 'Memeriksa…';
    try { await jalankan(); } catch (e) { catat('GAGAL', 'Pemeriksaan terhenti', e.message); }
    $('#ringkas').textContent = gagal ? `${gagal} masalah ditemukan.` : 'Tidak ada masalah ditemukan pada pemeriksaan ini.';
  }

  async function jalankan() {
    catat(window.isSecureContext ? 'OK' : 'GAGAL', 'Alamat aman (https)', location.origin);
    catat(navigator.onLine ? 'OK' : 'GAGAL', 'Koneksi internet');

    for (const f of ['manifest.json', 'sw.js', 'img/icon-192.png', 'img/icon-512.png', 'css/dasar.css', 'js/app.js']) {
      const r = await batas(fetch(f, { cache: 'no-store' })).catch(() => null);
      catat(r?.ok ? 'OK' : 'GAGAL', 'File ' + f, r?.ok ? '' : 'tidak ditemukan, cek isi repo');
    }

    const url = window.KONFIG?.SUPABASE_URL, kunci = window.KONFIG?.SUPABASE_ANON_KEY;
    if (!url || !kunci) return catat('GAGAL', 'js/config.js', 'URL atau kunci masih kosong');
    if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url)) catat('INFO', 'Format URL', 'biasanya https://xxxx.supabase.co tanpa tambahan di belakang');
    if (kunciRahasia(kunci)) return catat('GAGAL', 'Jenis kunci', 'Ini kunci RAHASIA. Segera ganti dengan anon/publishable dan buat ulang kunci rahasia di Supabase.');
    catat('OK', 'js/config.js terisi');
    if (!window.supabase) return catat('GAGAL', 'Pustaka Supabase', 'gagal dimuat dari jsdelivr');
    catat('OK', 'Pustaka Supabase');

    const h = await batas(fetch(url.replace(/\/$/, '') + '/auth/v1/health', { headers: { apikey: kunci } })).catch(() => null);
    if (!h) return catat('GAGAL', 'Server Supabase', 'tidak terjangkau: cek URL, atau proyek sedang dijeda');
    if (!h.ok) return catat('GAGAL', 'Server Supabase', `status ${h.status}: cek kunci`);
    catat('OK', 'Server Supabase terjangkau');

    const db = window.supabase.createClient(url, kunci);
    const { data } = await batas(db.auth.getSession());
    const login = !!data.session;
    catat(login ? 'OK' : 'INFO', 'Status login', login ? 'sudah masuk' : 'belum masuk. Masuk di aplikasi, lalu periksa ulang agar tabel bisa diuji penuh');

    for (const t of ['kk_keluarga', 'kk_anggota', 'kk_kategori', 'kk_transaksi', 'kk_tabungan']) {
      const { error } = await batas(db.from(t).select('*', { head: false }).limit(1));
      if (!error) catat('OK', 'Tabel ' + t);
      else if (!login && error.code === '42501') catat('OK', 'Tabel ' + t, 'ada, dan tertutup untuk yang belum login');
      else catat('GAGAL', 'Tabel ' + t, `${error.code || ''} ${error.message}. Pastikan sql/setup.sql dan sql/update-v3.sql sudah dijalankan`);
    }
    if (login) {
      const { data: k, error } = await batas(db.rpc('kk_keluarga_saya'));
      catat(error ? 'GAGAL' : k ? 'OK' : 'INFO', 'Keanggotaan keluarga', error ? error.message : k ? '' : 'akun ini belum didaftarkan admin (kk_daftarkan)');
    }
    const { error } = await batas(db.rpc('kk_ping'));
    catat(error ? 'INFO' : 'OK', 'Fungsi ping untuk Google Apps Script', error ? 'opsional: jalankan sql/ping.sql bila memakai folder gas' : '');
  }

  $('#ulang').onclick = periksa;
  $('#salin').onclick = () => navigator.clipboard.writeText(laporan.join('\n'))
    .then(() => $('#salin').textContent = 'Tersalin').catch(() => alert(laporan.join('\n')));
  periksa();
})();
