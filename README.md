# SPK Penilaian Kinerja Karyawan Sales Terbaik (Metode SMART)

Sistem Pendukung Keputusan (SPK) untuk menentukan karyawan sales terbaik pada **AJB Bumiputera 1912 Wilayah Jambi** menggunakan metode **SMART (_Simple Multi-Attribute Rating Technique_)**.

Dibangun menggunakan **Laravel 13**, **Inertia.js**, **React + TypeScript**, **Tailwind CSS**, **DomPDF** (laporan PDF), dan **PhpSpreadsheet** (import/export Excel).

---

## 1. Persiapan & Menjalankan di Laragon (Windows)

### A. Aktifkan Ekstensi PHP `zip` di Laragon

Fitur **Import Excel (`.xlsx`)** membutuhkan ekstensi `zip` (`ZipArchive`) pada PHP.

1. Buka aplikasi **Laragon**.
2. Klik **Menu** (ikon gerigi / klik kanan) → **PHP** → **Extensions** → centang **`zip`** _(atau buka `php.ini` Laragon di `C:\laragon\bin\php\php-8.3.x\php.ini`, lalu hapus tanda `;` pada `;extension=zip` menjadi `extension=zip`)_.
3. Restart Laragon (**Stop All** → **Start All**).

### B. Konfigurasi Database (`.env`)

Buka file `.env` di root project:

- **Opsi 1 — MySQL Laragon (disarankan untuk lokal/presentasi):**
    1. Buka HeidiSQL / phpMyAdmin di Laragon, buat database baru bernama `spk`.
    2. Ubah konfigurasi database di `.env`:
        ```env
        DB_CONNECTION=mysql
        DB_HOST=127.0.0.1
        DB_PORT=3306
        DB_DATABASE=spk
        DB_USERNAME=root
        DB_PASSWORD=
        ```
- **Opsi 2 — SQLite (bawaan cepat):**
  Biarkan `DB_CONNECTION=sqlite` dan pastikan file `database/database.sqlite` ada.

### C. Instalasi, Migrasi, Seeder, dan Build

Buka **Terminal bawaan Laragon** (klik tombol **Terminal** di aplikasi Laragon agar `php` otomatis dikenali).

> Jika Anda menggunakan **Git Bash**, tambahkan dulu path PHP Laragon ke `PATH` sebelum menjalankan perintah di bawah:
>
> ```bash
> export PATH="/c/laragon/bin/php/php-8.3.30-Win32-vs16-x64:$PATH"
> ```

Lalu jalankan di folder project:

```bash
composer install
npm install
npm run build
php artisan key:generate
php artisan migrate --seed
```

> **Catatan:** Perintah `php artisan migrate --seed` otomatis membuat:
>
> - 3 akun default (`admin@spk.test`, `penilai@spk.test`, `pimpinan@spk.test`).
> - 4 kriteria penelitian (`C1` 35%, `C2` 25%, `C3` 20%, `C4` 20%) dengan atribut `benefit`.
> - 5 skala parameter konversi (`>= 95` = 5, `90–94.99` = 4, `87–89.99` = 3, `84–86.99` = 2, `< 84` = 1).

### D. Membuka Website

- **Via Virtual Host Laragon:** Arahkan browser ke `http://spk.test` _(pastikan `DocumentRoot` Laragon menunjuk ke folder `public` dan fitur Auto Virtual Hosts Laragon aktif)_.
- **Via Artisan Server:** Jalankan `php artisan serve` lalu buka `http://127.0.0.1:8000`.

---

## 2. Akun Login & Pembagian Hak Akses (Role)

Semua akun default menggunakan kata sandi: **`password`**

| Role           | Jabatan                 | Email               | Hak Akses                                                                                                                                                                               |
| -------------- | ----------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`admin`**    | HRD / Bagian Personalia | `admin@spk.test`    | Kelola Data Karyawan, Kriteria & Bobot, Parameter Penilaian, Periode Penilaian, Akun Pengguna, serta melihat Dashboard & Hasil SMART. _(Tidak dapat mengubah/menginput skor penilaian)_ |
| **`penilai`**  | Supervisor              | `penilai@spk.test`  | Input, Edit, dan Import Excel Penilaian pada periode berstatus `open`, serta melihat Dashboard & Hasil SMART.                                                                           |
| **`pimpinan`** | Kepala Cabang           | `pimpinan@spk.test` | Melihat Dashboard, Hasil Perhitungan & Ranking SMART, serta Cetak Laporan PDF & Export Excel. _(Read-only)_                                                                             |

---

## 3. Cara Penggunaan Website (Alur Kerja)

### Langkah 1 — Persiapan Data Master (Login sebagai **Admin / HRD**)

1. Masuk menggunakan akun `admin@spk.test`.
2. Buka menu **Kriteria** untuk memeriksa atau menyesuaikan kriteria dan bobot (total bobot kriteria aktif harus tepat **100%**). Klik **Parameter** pada kriteria jika ingin mengatur rentang `min_value` dan `max_value`.
3. Buka menu **Karyawan** untuk menambah data karyawan sales _(opsional jika Anda akan langsung mengimpor dari Excel penelitian karena kode & nama karyawan baru akan dibuat otomatis saat import)_.
4. Buka menu **Periode**, buat periode penilaian baru dan pastikan statusnya **`Dibuka (open)`**.
5. _(Opsional)_ Buka menu **Pengguna** jika ingin menambah atau mengubah akun Admin, Penilai, atau Pimpinan.
6. Klik **Keluar**.

### Langkah 2 — Pengisian / Import Penilaian (Login sebagai **Penilai / Supervisor**)

1. Masuk menggunakan akun `penilai@spk.test`.
2. Buka menu **Penilaian**:
    - **Cara A — Input Manual (`/assessments/create`):**
        1. Pilih **Periode** yang sedang terbuka dan **Karyawan**.
        2. Pilih mode input:
            - **Input Rating Langsung (1–5):** Pilih langsung rating 1–5 per kriteria.
            - **Input Nilai Mentah (Konversi Otomatis):** Masukkan nilai mentah (misal `91.50`), sistem otomatis mengonversi ke rating 1–5 berdasarkan parameter kriteria.
        3. Klik **Simpan Penilaian**.
    - **Cara B — Import Data Excel Penelitian (`/assessments/import`):**
        1. Pilih **Periode** yang sedang terbuka.
        2. Pilih **Mode Nilai pada File Excel**:
            - **Rating Langsung (1–5)** jika ingin membaca kolom `C1`–`C4`.
            - **Nilai Mentah (Konversi Otomatis)** jika ingin membaca kolom `Rata C1`–`Rata C4` (misal dari sheet `Data Jurnal`).
        3. Unggah file `.xlsx` / `.xls` / `.csv` penelitian Anda _(atau klik **Download Template (.xlsx)** untuk melihat format standar)_.
        4. Klik **Import Data**. Karyawan yang belum terdaftar akan otomatis ditambahkan ke database.
3. Jika ada kesalahan input selama periode masih berstatus `open`, klik **Edit** pada daftar penilaian. Jika periode sudah diubah menjadi `closed` oleh Admin, penilaian tidak dapat diubah lagi.

### Langkah 3 — Melihat Hasil & Cetak Laporan (Login sebagai **Pimpinan / Kepala Cabang** atau role lain)

1. Masuk menggunakan akun `pimpinan@spk.test` (atau akun lain).
2. Buka menu **Hasil SMART** dan pilih periode penilaian yang diinginkan.
3. Website akan menampilkan:
    - Banner **Rekomendasi Karyawan Sales Terbaik** (peringkat 1).
    - Tab **Nilai Akhir & Ranking** (skor terbobot tiap kriteria dan nilai akhir).
    - Tab **Nilai Utility (0–100)** (hasil normalisasi tiap kriteria).
4. Klik **Cetak Laporan PDF** untuk mengunduh laporan resmi berformat PDF, atau **Export Excel (`.xlsx`)** untuk mengunduh hasil perhitungan ke Excel.

---

## 4. Rumus Metode SMART yang Digunakan

- **Validasi Bobot:** Total bobot kriteria aktif wajib **100%**.
- **Normalisasi Utility (skala 0–100):**
    - Kriteria **Benefit**: $\frac{\text{nilai} - \min}{\max - \min} \times 100$
    - Kriteria **Cost**: $\frac{\max - \text{nilai}}{\max - \min} \times 100$
    - Jika seluruh alternatif memiliki nilai yang sama pada suatu kriteria ($\max = \min$), nilai utility ditetapkan `100`.
- **Skor Terbobot:** $\text{utility} \times \frac{\text{bobot}}{100}$
- **Nilai Akhir:** Jumlah seluruh skor terbobot untuk setiap alternatif, lalu diurutkan dari nilai tertinggi ke terendah (**Ranking 1..N**).

---

## 5. Pengujian Aplikasi

Untuk menjalankan pengujian unit dan integrasi seluruh alur aplikasi:

```bash
php artisan test
npm run types:check
npm run build
```
