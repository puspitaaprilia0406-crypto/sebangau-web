# Sistem Informasi Peringatan Dini Kebakaran Lahan Gambut Sabangau

Web sederhana berbasis HTML, CSS, dan JavaScript untuk menampilkan peta lokasi pengamatan, membaca data deret waktu dari `sabangau_sample.csv`, melihat hasil evaluasi dan proyeksi $h = 4$, serta klasifikasi risiko kebakaran lahan gambut di Taman Nasional Sebangau.

## Lokasi Pengamatan
- Lokasi: Taman Nasional Sebangau, Kalimantan Tengah
- Koordinat: `-2.5973711, 113.6712027` (sumber: Google Maps — Taman Nasional Sebangau)

## Fitur di Aplikasi
- Peta interaktif lokasi pengamatan di Sebangau beserta ringkasan status hari terakhir dan proyeksi $h = 4$.
- Pengolahan data dari `sabangau_sample.csv` (penanganan data hilang, evaluasi, proyeksi $h = 4$, dan status risiko kebakaran gambut).
- Tampilan halaman web statis yang bisa dibuka langsung lewat browser atau server lokal.

## Isi Folder Proyek
- `index.html` — halaman utama web
- `styles.css` — styling dan tata letak
- `app.js` — logika peta, baca CSV, perhitungan/proyeksi, dan risiko
- `sabangau_sample.csv` — data sampel deret waktu
- `README.md` — catatan singkat proyek

## Cara Menjalankan di Lokal
Buka folder `sebangau-web` di VS Code, lalu jalankan pakai *Live Server* (atau server lokal lain) supaya file `sabangau_sample.csv` bisa terbaca dengan baik.

## Tautan Proyek
* **Repositori GitHub:** `https://github.com/puspitaaprilia0406-crypto/sebangau-web`
* **Tautan Live (Vercel):** `https://sebangau-87e3csf35-puspita-sabangau.vercel.app` 

## Catatan
Proyek ini dibuat untuk keperluan tugas/analisis data dan pembelajaran, bukan sistem peringatan dini resmi.