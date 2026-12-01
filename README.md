# AlatDKV — Aplikasi Peminjaman Alat Laboratorium DKV

**AlatDKV** adalah aplikasi web untuk mendigitalisasi proses peminjaman, pengelolaan inventaris, dan pengembalian perangkat laboratorium Desain Komunikasi Visual (kamera, lampu studio, mikrofon, pen tablet, dan aksesori) secara aman, transparan, dan akurat.

---

## 1. Teknologi & Arsitektur

- **Framework:** Next.js 16 (App Router, Turbopack, Cache Components)
- **Bahasa:** TypeScript
- **Styling & UI:** Tailwind CSS v4 dengan tema Merah-Putih (`#DC2626`, `#FFFFFF`, `#F3F4F6`, `#1F2937`) & komponen UI berbasis `@base-ui/react` + Lucide Icons
- **Basis Data:** Supabase PostgreSQL dengan Row Level Security (RLS)
- **Pemisahan Klien & Server:**
  - `lib/supabase.ts` — Klien publik (Publishable/Anon Key) khusus membaca katalog alat aktif.
  - `lib/supabase-admin.ts` — Klien server-side (`server-only`, Service Role Key) untuk seluruh mutasi data dan akses tabel privat `peminjaman_alat`.
  - `lib/auth.ts` & `proxy.ts` — Autentikasi admin berbasis token HMAC-SHA256 dalam cookie HTTP-only.

---

## 2. Panduan Instalasi & Setup Basis Data

### A. Instalasi Dependensi
```bash
npm install
```

### B. Setup Skema Supabase
1. Buka **Dashboard Supabase** proyek Anda lalu masuk ke menu **SQL Editor**.
2. Salin seluruh isi file [`database.sql`](./database.sql) dan jalankan.
3. Skrip tersebut akan membuat tabel `alat` dan `peminjaman_alat`, indeks, kebijakan RLS, serta data awal (*seed data*) opsional.

### C. Menjalankan Server Pengembangan
```bash
npm run dev
```
Buka `http://localhost:3000` di browser Anda.

---

## 3. Variabel Lingkungan (`.env.local`)

Salin file `.env.example` menjadi `.env.local` lalu isi sesuai kredensial proyek Anda:

```env
# Konfigurasi Supabase (Wajib)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-anon-or-publishable-key
SUPABASE_SECRET_KEY=your-supabase-service-role-key

# Autentikasi Admin & Sesi (Wajib - hanya di server)
ADMIN_PASSWORD=ganti-dengan-sandi-admin-yang-kuat
AUTH_SECRET=ganti-dengan-string-acak-minimal-32-karakter
```

> **Penting:** Saat deploy (misalnya ke Vercel), daftarkan kelima variabel di atas pada menu **Environment Variables** di dashboard platform hosting Anda.

---

## 4. Daftar Halaman & Fitur

| Rute | Akses | Deskripsi |
| :--- | :--- | :--- |
| `/` | Publik | Beranda dengan ringkasan alur peminjaman dan daftar alat aktif unggulan. |
| `/alat` | Publik | Katalog grid alat aktif dengan filter kategori via URL (`?kategori=...`) dan stok tersedia *real-time*. |
| `/alat/[id]` | Publik | Detail perangkat, rincian stok (total, dipinjam, tersedia), dan tombol pintas ke `/ajukan`. |
| `/ajukan` | Publik | Formulir pengajuan peminjaman dengan validasi *real-time* di client dan Server Action. |
| `/cek` | Publik | Cek status peminjaman menggunakan kombinasi **Nomor Peminjaman + Nama Peminjam** dengan indikator visual keterlambatan. |
| `/login` | Publik | Halaman autentikasi pengelola laboratorium berbasis kata sandi situs. |
| `/admin` | Admin | Dashboard pemantauan permohonan, filter status (termasuk **Terlambat**), serta modal aksi **Serahkan**, **Tolak** (wajib alasan), dan **Kembalikan** (wajib kondisi fisik). |
| `/admin/alat` | Admin | Manajemen inventaris: tambah alat baru, edit data & stok, unggah URL foto (`gambar_url`), toggle aktif/nonaktif, dan hapus alat. |

---

## 5. Aturan Bisnis & Validasi Ketat

Seluruh aturan berikut divalidasi di sisi **Server Action** dan **PostgreSQL**:

1. **Validasi Karakter Teks:**
   - Nama peminjam: 3–40 karakter (pengecekan *case-insensitive*).
   - Kelas: 3–20 karakter.
   - Keperluan: 5–120 karakter.
2. **Batas Beban Peminjam:** Satu peminjam maksimal memiliki **2 permohonan aktif** (status `menunggu` atau `dipinjam` sekaligus).
3. **Batas Jumlah & Ketersediaan Stok:** Jumlah pinjam 1–5 unit dan tidak boleh melebihi stok tersedia *real-time* (`stok - unit sedang dipinjam`).
4. **Validasi Rentang Tanggal (WIB):**
   - `tgl_pinjam` tidak boleh tanggal lampau, maksimal **14 hari ke depan**, dan dilarang jatuh pada hari **Sabtu atau Minggu**.
   - `tgl_kembali` tidak boleh mendahului `tgl_pinjam` dan durasi peminjaman maksimal **3 hari**.
5. **Integritas Inventaris Admin:**
   - Admin dilarang menurunkan stok alat di bawah jumlah unit yang sedang aktif dipinjam.
   - Alat yang memiliki riwayat pada `peminjaman_alat` tidak dapat dihapus dari sistem (`ON DELETE RESTRICT` + validasi Server Action).

---

## 6. Catatan Keamanan & Row Level Security (RLS)

- **RLS Aktif Mutlak:** Diaktifkan pada tabel `alat` dan `peminjaman_alat`.
- **Kunci Publik (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`):** Hanya diizinkan melakukan `SELECT` pada tabel `alat` dengan kondisi `aktif = TRUE`. Tidak memiliki akses baca/tulis ke tabel privat `peminjaman_alat`.
- **Kunci Rahasia (`SUPABASE_SECRET_KEY`):** Hanya digunakan pada `lib/supabase-admin.ts` dengan proteksi `import "server-only"`, sehingga tidak pernah terekspos ke bundle klien atau repositori publik.
- **Sesi Admin:** Menggunakan token bertanda tangan HMAC-SHA256 di dalam cookie `HttpOnly`, `SameSite=Lax`, dengan verifikasi konstan-waktu (`timingSafeEqual`) serta proteksi ganda di `proxy.ts` dan `app/admin/layout.tsx`.

---

## 7. Verifikasi Build & Kualitas Kode

Jalankan perintah berikut sebelum melakukan deployment:

```bash
npm run lint
npm run build
```
