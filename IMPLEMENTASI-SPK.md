# Sistem Pendukung Keputusan Penilaian Kinerja Karyawan Sales Terbaik — SMART

Project ini dibangun dari Laravel 13 + Inertia 3 + React 19 starter yang diunggah. Paket source tidak menyertakan `.env`, `vendor`, `node_modules`, `.git`, hasil build, cache runtime, atau database lokal.

## Fitur dalam paket

- Dashboard ringkasan.
- CRUD karyawan.
- CRUD kriteria (kode, nama, bobot, benefit/cost).
- Pengelolaan parameter rating 1–5 per kriteria.
- Pengelolaan periode penilaian.
- Input penilaian karyawan untuk semua kriteria aktif.
- Pencegahan penilaian ganda untuk karyawan pada periode yang sama.
- Perhitungan SMART dan peringkat hasil per periode.
- Penghapusan penilaian/periode dengan perlindungan relasi.
- Validasi Form Request untuk data karyawan dan kriteria.

## Data penelitian yang telah dicatat dari Excel acuan

| Kode | Kriteria                            | Bobot | Atribut |
| ---- | ----------------------------------- | ----: | ------- |
| C1   | Pencapaian Target Penjualan         |   35% | Benefit |
| C2   | Pencapaian Target Pelanggan Baru    |   25% | Benefit |
| C3   | Kualitas Pelayanan kepada Pelanggan |   20% | Benefit |
| C4   | Disiplin Kerja                      |   20% | Benefit |

Kriteria belum di-seed otomatis; masukkan empat kriteria di atas melalui halaman Kriteria. Parameter/rentang skala dari workbook tidak tersedia di paket source ini, sehingga tidak dibuat-buat. Masukkan parameter sesuai lembar Excel yang menjadi acuan penelitian.

## Rumus yang dipakai oleh SmartService

Utility skala 0–100:

- Benefit: `(nilai - minimum) / (maksimum - minimum) × 100`.
- Cost: `(maksimum - nilai) / (maksimum - minimum) × 100`.
- Skor terbobot: `utility × bobot / 100`.
- Nilai akhir: jumlah seluruh skor terbobot.
- Total bobot kriteria aktif wajib tepat 100%.
- Jika nilai seluruh alternatif sama pada satu kriteria, utility ditetapkan 100 untuk seluruh alternatif pada kriteria itu karena kriteria tersebut tidak membedakan alternatif.

## Batasan penting agar tidak salah menerapkan data penelitian

- Form input penilaian saat ini menerima rating 1–5 untuk setiap kriteria. Parameter di halaman Parameter berfungsi sebagai panduan rentang/label yang diisi operator; konversi otomatis dari nilai mentah ke rating belum dibuat karena aturan konversi lengkap dari Excel perlu dipastikan.
- Data 22 alternatif dari lembar “Sumber Jurnal Acuan” tidak diimpor otomatis. Pastikan identitas dan asal data tersebut memang sesuai dengan objek penelitian AJB sebelum digunakan sebagai data karyawan.
- Penilaian dihitung dari rating tersimpan pada periode terpilih; hasil menampilkan utility per kriteria dan nilai akhir.
- Aplikasi belum memiliki autentikasi/otorisasi admin khusus untuk modul SPK. Jangan membuka aplikasi ke jaringan publik sebelum menambahkan kontrol akses dan menguji keamanan.
- Pengujian di dalam ZIP bukan pengganti pengujian runtime pada Windows/Laragon milik pengguna.

## Cara memasang dengan aman

1. Cadangkan folder `C:\\smstr7\\spk`.
2. Ekstrak ZIP ke folder sementara.
3. Salin source hasil ekstrak ke project lokal. Pertahankan file `.env`, folder `vendor`, `node_modules`, `.git`, database lokal, dan konfigurasi lokal.
4. Di Git Bash jalankan:

```bash
cd /c/smstr7/spk
export PATH="/c/laragon/bin/php/php-8.3.30-Win32-vs16-x64:$PATH"
php artisan migrate
php artisan test
npm run check
npm run types:check
npm run build
```

Pastikan `.env` tetap menunjuk ke database MySQL `spk` sebelum menjalankan migrasi. Jangan mengganti `.env` dengan file dari paket.
