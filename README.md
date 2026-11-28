[README.md](https://github.com/user-attachments/files/35540291/README.md)
# Satu Tujuan

Rekap pemasukan dan pengeluaran bulanan rumah tangga. HTML + JavaScript (tanpa proses build), data di Supabase, di-hosting di Vercel.

## Struktur

| Lokasi | Isi |
|---|---|
| `index.html` | Halaman aplikasi |
| `diagnosa.html` | Pemeriksa sambungan dan file |
| `vercel.json` | Pengaturan Vercel |
| `manifest.json`, `sw.js` | Agar bisa dipasang di HP |
| `css/dasar.css` | Warna dan gaya dasar |
| `css/halaman.css` | Header, rekap, grafik |
| `css/komponen.css` | Tombol, formulir, navigasi |
| `css/cetak.css` | Tampilan hasil cetak |
| `img/` | Ikon aplikasi |
| `js/config.js` | **Satu-satunya file yang wajib Anda isi** |
| `js/app.js` | Titik awal |
| `js/auth.js` | Login |
| `js/data.js` | Ambil data dan hitung rekap |
| `js/tampilan.js` | Header dan navigasi |
| `js/formulir.js` | Form transaksi, tabungan, kategori |
| `js/halaman/` | `rekap.js`, `riwayat.js`, `tabungan.js`, `cetak.js`, `atur.js` |
| `js/ui.js`, `js/util.js`, `js/state.js` | Fungsi bantu dan data bersama |
| `js/diagnosa.js` | Logika diagnosa |
| `sql/` | `setup.sql`, `update-v3.sql` (wajib), `ping.sql` (opsional) |
| `gas/` | Google Apps Script pemantau (opsional) |

## 1. Supabase
1. **SQL Editor**: jalankan `sql/setup.sql` (sekali, pemasangan baru saja), lalu `sql/update-v3.sql`.
2. **Project Settings > API**: salin Project URL (`https://ID.supabase.co`) dan kunci *publishable* ke `js/config.js`.
3. **Authentication > Sign In / Providers**: matikan **Allow new users to sign up**.

Kunci *publishable* memang boleh terlihat; data dilindungi aturan akses (RLS).
Kunci *secret* / *service_role* **tidak boleh** masuk ke repo.

## Mengelola akses (admin)
Tambah orang:
1. **Authentication > Users > Add user > Create new user**: isi email dan kata sandi, centang *Auto Confirm User*.
2. SQL Editor:

        select public.kk_daftarkan('email@contoh.com', 'Nama');

Cabut akses:

    delete from public.kk_anggota where user_id =
      (select id from auth.users where email = 'email@contoh.com');

Lihat siapa saja yang punya akses:

    select u.email, a.nama, k.nama as keluarga, k.id
    from public.kk_anggota a
    join auth.users u on u.id = a.user_id
    join public.kk_keluarga k on k.id = a.keluarga_id;

Jika ada keluarga percobaan yang tidak dipakai, hapus (**seluruh datanya ikut terhapus**):

    delete from public.kk_transaksi where keluarga_id = 'ID-KELUARGA';
    delete from public.kk_keluarga where id = 'ID-KELUARGA';

## 2. GitHub
1. Buat repository baru (boleh Private).
2. **Add file > Upload files**, seret **isi** folder ini (bukan foldernya) sehingga `index.html` ada di paling atas, lalu **Commit**. Lebih mudah dari komputer.

Atau lewat terminal:

    git init
    git add .
    git commit -m "Versi pertama"
    git branch -M main
    git remote add origin https://github.com/NAMA/dompet-keluarga.git
    git push -u origin main

## 3. Vercel
1. **Add New > Project** > pilih repository.
2. *Framework Preset*: **Other**. Build Command dibiarkan kosong. **Deploy**.
3. Salin alamat Vercel ke Supabase > **Authentication > URL Configuration > Site URL**.
4. Buka `alamat-anda/diagnosa.html`.

## 4. Pasang di HP
Android (Chrome): menu > **Instal aplikasi**. iPhone (Safari): Bagikan > **Tambah ke Layar Utama**.

## 5. Cara update
Ubah file di GitHub lalu **Commit**; Vercel otomatis memasang versi baru. Tutup dan buka ulang aplikasi di HP.
Perubahan database: jalankan SQL tambahannya di Supabase (jangan ulangi `setup.sql`).
Saat menimpa file, jangan timpa `js/config.js` yang sudah Anda isi.

## 6. Google Apps Script (opsional)
`gas/Code.gs` mengecek database setiap hari dan mengirim email bila gagal. Petunjuk ada di dalam file.
Aplikasi tetap berjalan tanpanya. Vercel tidak menjalankan folder ini; salin manual ke script.google.com.
