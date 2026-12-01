# Product Requirements Document (PRD) — Detail Lengkap: AlatDKV

## 1. Ikhtisar & Identitas Produk

- **Nama Aplikasi:** AlatDKV (Aplikasi Peminjaman Alat Laboratorium DKV)
- **Tujuan Utama:** Mendigitalisasi proses peminjaman, pengelolaan inventaris, dan pengembalian perangkat laboratorium DKV (kamera, lampu studio, mikrofon, pen tablet) secara aman, transparan, dan akurat[cite: 19].
- **Color Palette (Palet Warna):**
  - **Primary (Merah):** `#DC2626` (Red-600 untuk tombol utama, indikator penting, status aktif/penting)
  - **Secondary / Neutral (Putih & Abu Terang):** `#FFFFFF` (Background utama, kartu, kontras bersih) dan `#F3F4F6` (Gray-100 untuk latar belakang bagian sekunder)
  - **Text Color:** `#1F2937` (Gray-800 untuk teks utama agar mudah dibaca)

---

## 2. Struktur Arsitektur Basis Data (Supabase PostgreSQL)

Aplikasi menggunakan basis data relasional di Supabase dengan Row Level Security (RLS) aktif di seluruh tabel[cite: 18].

### A. Tabel `alat`

- `id` (bigint, PK, auto-increment)[cite: 18]
- `nama` (text, UNIQUE, wajib, panjang 3–40 karakter)[cite: 18]
- `kategori` (text, nilai: `kamera`, `pencahayaan`, `audio`, `tablet`, `aksesori`)[cite: 18]
- `stok` (integer, rentang 0–50)[cite: 18]
- `keterangan` (text, boleh kosong / opsional)[cite: 18]
- `aktif` (boolean, default: `true`)[cite: 18]

### B. Tabel `peminjaman_alat`

- `id` (bigint, PK, auto-increment)[cite: 18]
- `alat_id` (bigint, FK merujuk ke `alat(id)`, wajib)[cite: 18]
- `peminjam` (text, wajib, panjang 3–40 karakter, tidak peka huruf besar/kecil)[cite: 17, 18]
- `kelas` (text, wajib, panjang 3–20 karakter)[cite: 17, 18]
- `keperluan` (text, wajib, panjang 5–120 karakter)[cite: 17, 18]
- `jumlah` (integer, wajib, rentang 1–5 unit)[cite: 17, 18]
- `tgl_pinjam` (date, wajib, bukan tanggal lampau, maks 14 hari ke depan, bukan Sabtu/Minggu)[cite: 18, 19]
- `tgl_kembali` (date, wajib, tidak boleh sebelum tanggal pinjam, durasi maksimal 3 hari)[cite: 18, 19]
- `status` (text, nilai: `menunggu`, `dipinjam`, `dikembalikan`, `ditolak`; awal: `menunggu`)[cite: 15, 18]
- `alasan_tolak` (text, wajib diisi jika status diubah ke `ditolak`, boleh kosong jika status lain)[cite: 15, 18]
- `kondisi_kembali` (text, nilai: `baik`, `rusak ringan`, `rusak berat`; wajib diisi saat pengembalian)[cite: 15, 17, 18]
- `tgl_dikembalikan` (date/timestamp, otomatis tercatat sesuai Waktu Indonesia Barat saat pengembalian diproses)[cite: 17, 18]
- `dibuat` (timestamp, otomatis saat data dimasukkan)[cite: 18]

---

## 3. Spesifikasi Rinci Halaman & Alur Pengguna (Next.js App Router)

Setiap halaman wajib menggunakan komponen React, Tailwind CSS dengan palet merah-putih, serta penanganan _error_ yang ramah pengguna.

- **`/` (Beranda):**
  - Menampilkan ringkasan sistem, navigasi cepat ke katalog, dan daftar alat aktif[cite: 18].
- **`/alat` (Katalog Alat):**
  - Menampilkan daftar grid alat aktif beserta perhitungan **jumlah tersedia** secara _real-time_ (stok total dikurangi unit yang sedang dipinjam).
  - Dilengkapi filter kategori berbasis URL query parameter[cite: 18].
- **`/alat/[id]` (Detail Alat):**
  - Menampilkan informasi spesifik alat, sisa stok, keterangan, dan tombol pintas menuju formulir pemajuan[cite: 18].
- **`/ajukan` (Formulir Peminjaman):**
  - Formulir interaktif dengan validasi _real-time_ untuk input alat, tanggal pinjam, tanggal kembali, jumlah unit (1–5), nama, kelas, dan keperluan[cite: 18].
- **`/cek` (Cek Status Peminjaman):**
  - Fitur pencarian status peminjaman menggunakan kombinasi **nomor peminjaman + nama peminjam** (kedua input harus cocok). Menampilkan peringatan visual jika status melewati batas tanggal kembali[cite: 18].
- **`/admin` (Dashboard Pengelola):**
  - Panel khusus admin untuk memantau daftar permohonan, memfilter status (termasuk status _terlambat_), serta mengeksekusi aksi manajemen: **Serahkan**, **Tolak** (disertai popup/input alasan), dan **Kembalikan** (disertai pilihan kondisi fisik barang)[cite: 18].
- **`/admin/alat` (Manajemen Inventaris):**
  - Antarmuka admin untuk menambah alat baru, mengubah stok, mengubah status aktif/nonaktif, serta menghapus data alat (dengan validasi relasi riwayat)[cite: 18].
- **`/login` & Sesi Keluar:**
  - Halaman autentikasi admin berbasis sandi situs tayang. Menampilkan pesan galat yang ramah jika sandi salah, dan mengarahkan otomatis ke `/admin` saat sukses. Tombol keluar (_logout_) menghapus sesi dan mengunci kembali akses rute admin[cite: 18].

---

## 4. Aturan Bisnis & Validasi Ketat (Backend & Frontend)

1. **Validasi Karakter Teks:** Nama peminjam (3–40 huruf), kelas (3–20 huruf), keperluan (5–120 huruf). Divalidasi di sisi _Server Action_[cite: 17, 19].
2. **Batasan Beban Peminjam:** Satu peminjam maksimal memiliki **2 permohonan aktif** (status _menunggu_ atau _dipinjam_ sekaligus), pengecekan nama mengabaikan perbedaan huruf besar/kecil[cite: 17].
3. **Validasi Stok & Batas Jumlah:** Jumlah pinjam berkisar 1–5 unit. Stok tersedia tidak boleh kurang dari jumlah yang diminta; jika tidak mencukupi, sistem menolak pengajuan dengan pesan ramah[cite: 17].
4. **Validasi Rentang Tanggal:** Tanggal pinjam valid maksimal 14 hari ke depan dan dilarang jatuh pada hari Sabtu atau Minggu. Durasi peminjaman maksimal 3 hari dan tidak boleh mendahului tanggal pinjam[cite: 18, 19].
5. **Integritas Penghapusan & Stok Admin:** Admin dilarang menurunkan jumlah stok di bawah total unit yang sedang aktif dipinjam. Alat yang memiliki riwayat peminjaman tidak boleh dihapus dari sistem (ditolak dengan pesan ramah)[cite: 17].

---

## 5. Keamanan & Kebijakan Akses (Row Level Security)

- **Konfigurasi RLS:** Diaktifkan secara mutlak pada tabel `alat` dan `peminjaman_alat`[cite: 18].
- **Hak Akses Kunci Publik (_Publishable_):** Hanya diizinkan membaca data publik pada tabel alat (katalog), serta tidak memiliki hak akses baca untuk tabel data pribadi peminjam (`peminjaman_alat`)[cite: 17].
- **Hak Akses Kunci Rahasia (_Service Role_):** Seluruh operasi mutasi data (INSERT, UPDATE, DELETE) serta manajemen backend/admin wajib dijalankan melalui _Server Action_ Next.js menggunakan kunci rahasia di sisi peladen[cite: 17].

CATATAN: Saat memodifikasi file yang sudah ada, tampilkan atau ubah hanya bagian kode yang relevan. Jangan menulis ulang seluruh file jika tidak diperlukan.
