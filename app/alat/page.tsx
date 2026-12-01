import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Navbar } from "@/components/Navbar";
import { AlatImage } from "@/components/AlatImage";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getAlatAktifDenganStok } from "@/lib/data-alat";
import { KATEGORI_LABEL, KATEGORI_LIST } from "@/lib/types";
import { cn } from "cn";

export const metadata = {
  title: "Katalog Alat | AlatDKV",
  description: "Daftar lengkap alat laboratorium DKV beserta stok tersedia real-time.",
};

async function KatalogContent({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  await connection();
  const { kategori } = await searchParams;
  const activeKategori = kategori ?? "semua";
  const daftarAlat = await getAlatAktifDenganStok(
    activeKategori !== "semua" ? activeKategori : undefined
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/alat"
          className={cn(
            "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
            activeKategori === "semua"
              ? "border-[#DC2626] bg-[#DC2626] text-white"
              : "border-gray-200 bg-white text-[#1F2937] hover:border-[#DC2626] hover:text-[#DC2626]"
          )}
        >
          Semua Kategori
        </Link>
        {KATEGORI_LIST.map((kat) => (
          <Link
            key={kat.value}
            href={`/alat?kategori=${kat.value}`}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              activeKategori === kat.value
                ? "border-[#DC2626] bg-[#DC2626] text-white"
                : "border-gray-200 bg-white text-[#1F2937] hover:border-[#DC2626] hover:text-[#DC2626]"
            )}
          >
            {kat.label}
          </Link>
        ))}
      </div>

      {daftarAlat.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <p className="text-base font-medium text-[#1F2937]">
            Tidak ada alat aktif pada kategori ini.
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Coba pilih kategori lain atau lihat seluruh katalog alat.
          </p>
          <Link
            href="/alat"
            className="mt-4 inline-flex items-center rounded-lg bg-[#DC2626] px-4 py-2 text-sm font-medium text-white hover:bg-[#B91C1C]"
          >
            Tampilkan Semua Alat
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {daftarAlat.map((alat) => (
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
                    <h2 className="text-base font-bold text-[#1F2937]">
                      {alat.nama}
                    </h2>
                  </div>
                  <Badge
                    variant={alat.stok_tersedia > 0 ? "success" : "danger"}
                    className="shrink-0"
                  >
                    {alat.stok_tersedia} / {alat.stok} unit
                  </Badge>
                </div>

                <p className="line-clamp-2 text-sm text-gray-600">
                  {alat.keterangan || "Perangkat laboratorium DKV siap pakai."}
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
                    className={cn(
                      "inline-flex flex-1 items-center justify-center rounded-lg px-3 py-2 text-sm font-medium text-white transition-colors",
                      alat.stok_tersedia > 0
                        ? "bg-[#DC2626] hover:bg-[#B91C1C]"
                        : "bg-gray-400 hover:bg-gray-500"
                    )}
                  >
                    Ajukan Pinjam
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function KatalogAlatPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#F3F4F6] text-[#1F2937]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8 space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-[#1F2937]">
            Katalog Alat Laboratorium
          </h1>
          <p className="text-sm text-gray-600">
            Menampilkan ketersediaan unit secara real-time berdasarkan total stok dikurangi alat yang sedang dipinjam.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className="h-72 animate-pulse rounded-xl border border-gray-200 bg-white"
                />
              ))}
            </div>
          }
        >
          <KatalogContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
