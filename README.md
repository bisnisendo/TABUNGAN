# Dompet Keluarga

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
| `img/` | Ikon aplikasi |
| `js/config.js` | **Satu-satunya file yang wajib Anda isi** |
| `js/app.js` | Titik awal |
| `js/auth.js` | Login, daftar, keluarga |
| `js/data.js` | Ambil data dan hitung rekap |
| `js/tampilan.js` | Header dan navigasi |
| `js/formulir.js` | Form transaksi dan kategori |
| `js/halaman/` | `rekap.js`, `riwayat.js`, `atur.js` |
| `js/ui.js`, `js/util.js`, `js/state.js` | Fungsi bantu dan data bersama |
| `js/diagnosa.js` | Logika diagnosa |
| `sql/` | `setup.sql` (wajib), `ping.sql` (opsional) |
| `gas/` | Google Apps Script pemantau (opsional) |

## 1. Supabase
1. Buat proyek baru.
2. **SQL Editor** > jalankan isi `sql/setup.sql` sekali. Kalau sudah pernah dijalankan, lewati.
3. **Project Settings > API**: salin Project URL dan kunci *anon public* / *publishable* ke `js/config.js`.
4. **Authentication**: matikan *Confirm email* bila tidak ingin konfirmasi email.

Kunci *anon* memang boleh terlihat di aplikasi; data dilindungi aturan akses (RLS).
Kunci *service_role* / *secret* **tidak boleh** masuk ke repo.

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

## 6. Google Apps Script (opsional)
`gas/Code.gs` mengecek database setiap hari dan mengirim email bila gagal. Petunjuk ada di dalam file.
Aplikasi tetap berjalan tanpanya. Vercel tidak menjalankan folder ini; salin manual ke script.google.com.
