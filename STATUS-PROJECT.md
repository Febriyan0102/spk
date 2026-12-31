# Status Paket SPK SMART

Paket ini menggabungkan fitur backend dan halaman React dalam satu project.

## Sudah ada dalam source

- Dashboard
- CRUD karyawan
- CRUD kriteria
- CRUD parameter rating (skala 1–5)
- CRUD dasar periode (buat, lihat, ubah melalui endpoint, hapus bila belum dipakai)
- Input dan daftar penilaian
- Validasi total bobot 100%, rating lengkap, periode terbuka, dan penilaian ganda
- Perhitungan SMART, skor akhir, dan ranking per periode
- Unit test SmartService

## Pemeriksaan yang sudah dilakukan saat paket dibuat

- PHP lint untuk 48 file PHP: tidak ditemukan syntax error.
- Smoke test langsung SmartService: berhasil.

## Belum diverifikasi

- `php artisan test` dan integrasi database belum dijalankan karena paket kerja tidak menyertakan `vendor` dan database milik pengguna.
- `npm run check`, `npm run types:check`, dan `npm run build` belum dijalankan pada paket gabungan ini karena `node_modules` tidak disertakan.
- Aplikasi belum diuji di komputer Windows/Laragon pengguna.
- Parameter konversi nilai mentah menjadi rating harus diisi dan disesuaikan dengan tabel Excel asli; aplikasi menerima rating 1–5 langsung.
- Data karyawan dan data 22 alternatif tidak diisi otomatis.
- Autentikasi/otorisasi khusus modul SPK belum dibuat. Gunakan hanya pada lingkungan lokal tepercaya sampai akses dikunci.

## Penting

Empat kriteria dari catatan Excel: C1 Pencapaian Target Penjualan (35%), C2 Pencapaian Target Pelanggan Baru (25%), C3 Kualitas Pelayanan kepada Pelanggan (20%), C4 Disiplin Kerja (20%). Masukkan melalui menu Kriteria setelah migrasi.
