# Sistem Informasi Peringatan Dini Kebakaran Lahan Gambut Sabangau

Aplikasi web statis berbasis HTML, CSS, dan JavaScript untuk memvisualisasikan lokasi pengamatan, data deret waktu (`sabangau_sample.csv`), evaluasi/proyeksi $h = 4$, serta klasifikasi tingkat risiko kebakaran lahan gambut di kawasan Taman Nasional Sebangau.

## Lokasi Pengamatan
* **Kawasan:** Taman Nasional Sebangau, Kalimantan Tengah
* **Koordinat:** `-2.5973711, 113.6712027`
* **Sumber Koordinat:** Google Maps — Taman Nasional Sebangau

## Dataset & Alur Pemrosesan
* **Sumber Data Sampel:** `sabangau_sample.csv` (192 hari data pengamatan, termasuk informasi data hilang pada *Water Table* dan *Temperature* sesuai tampilan aplikasi)
* **Pemrosesan & Analisis:** Penanganan data hilang/imputasi, evaluasi model, proyeksi horizon $h = 4$, serta klasifikasi tingkat risiko kebakaran lahan gambut (termasuk status ekstrem pada hari terakhir pengamatan yang ditampilkan di antarmuka)
* **Peta Interaktif:** Menampilkan titik pengamatan Taman Nasional Sebangau beserta ringkasan status hari terakhir dan proyeksi $h = 4$

## Struktur Proyek
* `index.html` — Struktur halaman web utama
* `styles.css` — Pengaturan tata letak dan tampilan antarmuka
* `app.js` — Logika peta, pemrosesan data CSV, perhitungan/proyeksi, dan klasifikasi risiko
* `sabangau_sample.csv` — Dataset sampel deret waktu untuk wilayah pengamatan
* `README.md` — Dokumentasi proyek, lokasi, metode, dan tautan publikasi

## Menjalankan Secara Lokal
1. Buka folder `sebangau-web` di **Visual Studio Code**.
2. Jalankan server lokal (misalnya menggunakan ekstensi *Live Server* di VS Code) atau buka proyek melalui server lokal agar pembacaan file `sabangau_sample.csv` berjalan normal tanpa kendala akses file lokal di browser.

## Tautan Proyek
* **Repositori GitHub:** `https://github.com/puspitaaprilia0406-crypto/sebangau-web`
* **Tautan Live (Vercel):** `https://sebangau-87e3csf35-puspita-sabangau.vercel.app` *(periksa dan pastikan tautan `.vercel.app` aktif/terbaru di dasbor Vercel Anda)*

## Catatan & Batasan
Aplikasi ini dibuat untuk keperluan edukatif, analisis data, dan proyek akademik; **bukan merupakan sistem peringatan dini resmi** maupun pengganti informasi atau peringatan resmi dari instansi berwenang.