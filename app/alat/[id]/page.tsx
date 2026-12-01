import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, CalendarClock, CheckCircle2, Package } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { AlatImage } from "@/components/AlatImage";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getAlatDetailById } from "@/lib/data-alat";
import { KATEGORI_LABEL } from "@/lib/types";

export const metadata = {
  title: "Detail Alat | AlatDKV",
};

async function DetailAlatContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const numericId = Number(id);

  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const alat = await getAlatDetailById(numericId);
  if (!alat) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Link
        href="/alat"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 transition-colors hover:text-[#DC2626]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Katalog
      </Link>

      <Card className="overflow-hidden border-gray-200 bg-white">
        <div className="grid md:grid-cols-2">
          <AlatImage
            nama={alat.nama}
            kategori={alat.kategori}
            gambarUrl={alat.gambar_url}
            className="h-full min-h-[260px]"
          />

          <CardContent className="flex flex-col justify-between space-y-6 p-6 sm:p-8">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">
                  {KATEGORI_LABEL[alat.kategori]}
                </Badge>
                <Badge variant={alat.stok_tersedia > 0 ? "success" : "danger"}>
                  {alat.stok_tersedia > 0
                    ? `${alat.stok_tersedia} Unit Tersedia`
                    : "Stok Sedang Habis"}
                </Badge>
              </div>

              <h1 className="text-2xl font-bold text-[#1F2937] sm:text-3xl">
                {alat.nama}
              </h1>

              <p className="text-sm leading-relaxed text-gray-600">
                {alat.keterangan ||
                  "Perangkat laboratorium DKV ini dapat dipinjam oleh siswa/mahasiswa untuk kegiatan praktik atau tugas mata pelajaran."}
              </p>

              <div className="grid grid-cols-3 gap-3 rounded-xl bg-[#F3F4F6] p-4 text-center">
                <div>
                  <p className="text-xs text-gray-500">Total Stok</p>
                  <p className="mt-1 text-lg font-bold text-[#1F2937]">
                    {alat.stok}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Dipinjam</p>
                  <p className="mt-1 text-lg font-bold text-[#1F2937]">
                    {alat.stok_dipinjam}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Tersedia</p>
                  <p className="mt-1 text-lg font-bold text-[#DC2626]">
                    {alat.stok_tersedia}
                  </p>
                </div>
              </div>

              <ul className="space-y-2 text-xs text-gray-600">
                <li className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-[#DC2626]" />
                  Maksimal peminjaman 1–5 unit per permohonan.
                </li>
                <li className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-[#DC2626]" />
                  Durasi peminjaman maksimal 3 hari (pengambilan pada hari kerja).
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#DC2626]" />
                  Maksimal 2 permohonan aktif per nama peminjam.
                </li>
              </ul>
            </div>

            <div className="pt-2">
              <Link
                href={`/ajukan?alat=${alat.id}`}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#DC2626] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C]"
              >
                Ajukan Peminjaman Alat Ini
              </Link>
            </div>
          </CardContent>
        </div>
      </Card>
    </div>
  );
}

export default function DetailAlatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#F3F4F6] text-[#1F2937]">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-xl border border-gray-200 bg-white" />
          }
        >
          <DetailAlatContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}
