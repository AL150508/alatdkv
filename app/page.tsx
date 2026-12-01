import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  CalendarCheck,
  Camera,
  ClipboardList,
  SearchCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { AlatImage } from "@/components/AlatImage";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getAlatAktifDenganStok } from "@/lib/data-alat";
import { KATEGORI_LABEL } from "@/lib/types";

export const metadata = {
  title: "AlatDKV — Sistem Peminjaman Alat Laboratorium DKV",
  description:
    "Pinjam kamera, lampu studio, mikrofon, dan pen tablet Laboratorium DKV secara transparan dan terjadwal.",
};

async function DaftarAlatUnggulan() {
  await connection();
  const daftarAlat = await getAlatAktifDenganStok();
  const tampil = daftarAlat.slice(0, 6);

  if (tampil.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
        <p className="text-sm text-gray-600">
          Belum ada alat aktif yang terdaftar di katalog saat ini.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {tampil.map((alat) => (
        <Card
          key={alat.id}
          className="group overflow-hidden border-gray-200 bg-white transition-shadow hover:shadow-md"
        >
          <AlatImage
            nama={alat.nama}
            kategori={alat.kategori}
            gambarUrl={alat.gambar_url}
          />
          <CardContent className="space-y-3 p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <Badge variant="secondary" className="mb-1.5">
                  {KATEGORI_LABEL[alat.kategori]}
                </Badge>
                <h3 className="text-base font-bold text-[#1F2937]">
                  {alat.nama}
                </h3>
              </div>
              <Badge
                variant={alat.stok_tersedia > 0 ? "success" : "danger"}
                className="shrink-0"
              >
                {alat.stok_tersedia > 0
                  ? `Tersedia ${alat.stok_tersedia}`
                  : "Habis"}
              </Badge>
            </div>

            <p className="line-clamp-2 text-sm text-gray-600">
              {alat.keterangan || "Perangkat laboratorium DKV siap digunakan untuk kegiatan praktik."}
            </p>

            <div className="flex items-center gap-2 pt-1">
              <Link
                href={`/alat/${alat.id}`}
                className="inline-flex flex-1 items-center justify-center rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-[#1F2937] transition-colors hover:bg-gray-100"
              >
                Detail
              </Link>
              <Link
                href={`/ajukan?alat=${alat.id}`}
                className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#DC2626] px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-[#B91C1C]"
              >
                Pinjam
              </Link>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-[#1F2937]">
      <Navbar />

      <section
        className="relative overflow-hidden border-b border-gray-200 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/hero-bg.jpg')" }}
      >
        <div
          className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-white/45"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="max-w-2xl space-y-5">
            <Badge className="bg-red-100 text-[#DC2626] hover:bg-red-100">
              Laboratorium Desain Komunikasi Visual
            </Badge>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#1F2937] sm:text-4xl lg:text-5xl">
              Peminjaman Alat Lab DKV Lebih Tertib dan Terpantau
            </h1>
            <p className="text-base leading-relaxed text-gray-700 sm:text-lg">
              Cek ketersediaan kamera, lampu studio, mikrofon, hingga pen tablet secara langsung. Ajukan peminjaman dan pantau status persetujuan dalam satu sistem.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/alat"
                className="inline-flex items-center gap-2 rounded-lg bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#B91C1C]"
              >
                Lihat Katalog Alat
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/ajukan"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#1F2937] shadow-xs transition-colors hover:border-[#DC2626] hover:text-[#DC2626]"
              >
                Ajukan Peminjaman
              </Link>
              <Link
                href="/cek"
                className="inline-flex items-center gap-2 rounded-lg bg-white/80 px-4 py-2.5 text-sm font-semibold text-[#1F2937] transition-colors hover:bg-white hover:text-[#DC2626]"
              >
                <SearchCheck className="h-4 w-4 text-[#DC2626]" />
                Cek Status
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-[#DC2626]">
              <Camera className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-[#1F2937]">
              1. Pilih Perangkat
            </h2>
            <p className="mt-1.5 text-sm text-gray-600">
              Telusuri katalog alat aktif dan pastikan jumlah unit tersedia sesuai kebutuhan praktik Anda.
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-[#DC2626]">
              <ClipboardList className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-[#1F2937]">
              2. Isi Formulir Peminjaman
            </h2>
            <p className="mt-1.5 text-sm text-gray-600">
              Lengkapi nama, kelas, keperluan, dan jadwal hari kerja (durasi maksimal 3 hari, maks 5 unit).
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-[#DC2626]">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-[#1F2937]">
              3. Pantau & Kembalikan
            </h2>
            <p className="mt-1.5 text-sm text-gray-600">
              Simpan nomor peminjaman untuk mengecek persetujuan admin dan jadwal pengembalian di halaman Cek Status.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#1F2937]">
              Daftar Alat Laboratorium
            </h2>
            <p className="text-sm text-gray-600">
              Stok tersedia dihitung secara langsung dari unit yang belum dipinjam.
            </p>
          </div>
          <Link
            href="/alat"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#DC2626] hover:underline"
          >
            Semua Alat
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-72 animate-pulse rounded-xl border border-gray-200 bg-[#F3F4F6]"
                />
              ))}
            </div>
          }
        >
          <DaftarAlatUnggulan />
        </Suspense>
      </section>
    </div>
  );
}
