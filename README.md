# Kalkulator Karya Veteran

Aplikasi Kalkulator Karya Veteran adalah solusi penghitung harga dinamis untuk berbagai kebutuhan percetakan seperti bahan akrilik, jasa cutting, jasa UV print, dan pembuatan plakat. Aplikasi ini dirancang agar responsif, modern, dan mendukung penyimpanan harga bahan dasar secara live.

## Fitur Utama

* **Penghitungan Harga Dinamis:** Kalkulasi harga otomatis secara *real-time* untuk Akrilik, Jasa Cutting, UV Print, dan Plakat.
* **Manajemen Harga (Supabase):** Kemampuan mengubah harga dasar secara dinamis dan tersinkronisasi di satu tempat melalui integrasi database Supabase.
* **Dark Mode & Tema Modern:** Tampilan *user-friendly* dengan kemampuan beralih antara tema terang dan gelap.
* **PWA Ready:** Aplikasi dapat diunduh (installable) ke *homescreen* perangkat pengguna.

## Persyaratan (Prerequisites)

* Node.js (direkomendasikan versi terbaru LTS)
* Akun [Supabase](https://supabase.com/) untuk manajemen basis data

## Instalasi dan Setup Proyek

Ikuti langkah-langkah di bawah ini untuk menjalankan aplikasi di lingkungan lokal:

1. **Install dependensi:**
   Pastikan kamu berada di direktori proyek dan jalankan perintah:
   ```bash
   npm install
   ```

2. **Konfigurasi Environment Variables (Supabase):**
   Aplikasi ini memerlukan kredensial Supabase untuk terhubung ke dalam basis data.
   Buat sebuah file `.env` di root direktori proyek, lalu isi dengan konfigurasi berikut:
   ```env
   VITE_SUPABASE_URL="YOUR_SUPABASE_URL"
   VITE_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
   ```
   > **Catatan:** Ganti keterangan `YOUR_SUPABASE_URL` dengan Project URL kamu dan `YOUR_SUPABASE_ANON_KEY` dengan Project API anon/public key dari dashboard Supabase.

3. **Jalankan Aplikasi:**
   Setelah variabel environment dikonfigurasi, jalankan local development server:
   ```bash
   npm run dev
   ```
   Aplikasi dapat diakses melalui browser di `http://localhost:3000`.

## Penggunaan (Usage)

- **Menghitung Harga:** Buka halaman utama aplikasi, pilih layanan/produk pada *tab* (Akrilik, Cutting, dll), lalu masukkan parameter yang diminta, total biaya akan muncul di layar bawah.
- **Setelan Tambahan:** Terdapat tombol *settings* (ikon gigi roda) pada pojok kanan atas untuk memonitor serta mengedit harga komponen dasar.
