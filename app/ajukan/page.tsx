import { Suspense } from "react";
import { connection } from "next/server";
import { Navbar } from "@/components/Navbar";
import { getAlatAktifDenganStok } from "@/lib/data-alat";
import { getTodayWIB } from "@/lib/peminjaman-utils";
import { AjukanForm } from "./AjukanForm";

export const metadata = {
  title: "Ajukan Peminjaman | AlatDKV",
  description: "Formulir pengajuan peminjaman alat laboratorium DKV.",
};

async function AjukanContent({
  searchParams,
}: {
  searchParams: Promise<{ alat?: string }>;
}) {
  await connection();
  const { alat } = await searchParams;
  const defaultAlatId = alat ? Number(alat) : undefined;
  const alatList = await getAlatAktifDenganStok();
  const todayWib = getTodayWIB();

  return (
    <AjukanForm
      alatList={alatList}
      defaultAlatId={
        defaultAlatId && Number.isInteger(defaultAlatId) ? defaultAlatId : undefined
      }
      todayWib={todayWib}
    />
  );
}

export default function AjukanPage({
  searchParams,
}: {
  searchParams: Promise<{ alat?: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#F3F4F6] text-[#1F2937]">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="mb-6 space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-[#1F2937]">
            Ajukan Peminjaman Alat
          </h1>
          <p className="text-sm text-gray-600">
            Pastikan jadwal peminjaman pada hari kerja (Senin–Jumat) dan durasi maksimal 3 hari.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="h-[460px] animate-pulse rounded-xl border border-gray-200 bg-white" />
          }
        >
          <AjukanContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
