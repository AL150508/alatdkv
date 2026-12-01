import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Alat, AlatDenganStok } from "@/lib/types";
import { AdminAlatClient } from "./AdminAlatClient";

export const metadata = {
  title: "Manajemen Inventaris | AlatDKV",
};

async function AdminAlatLoader() {
  await connection();
  const { data: alatRows, error } = await supabaseAdmin
    .from("alat")
    .select("id, nama, kategori, stok, keterangan, gambar_url, aktif, dibuat")
    .order("nama", { ascending: true });

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Gagal memuat daftar inventaris alat.
      </div>
    );
  }

  const { data: pinjamanAktif } = await supabaseAdmin
    .from("peminjaman_alat")
    .select("alat_id, jumlah")
    .eq("status", "dipinjam");

  const dipinjamMap = new Map<number, number>();
  for (const row of pinjamanAktif ?? []) {
    const prev = dipinjamMap.get(row.alat_id) ?? 0;
    dipinjamMap.set(row.alat_id, prev + (row.jumlah ?? 0));
  }

  const alatList: AlatDenganStok[] = ((alatRows ?? []) as Alat[]).map((item) => {
    const stokDipinjam = dipinjamMap.get(item.id) ?? 0;
    return {
      ...item,
      stok_dipinjam: stokDipinjam,
      stok_tersedia: Math.max(0, item.stok - stokDipinjam),
    };
  });

  return <AdminAlatClient alatList={alatList} />;
}

export default function AdminAlatPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin"
            className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 transition-colors hover:text-[#DC2626]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Daftar Permohonan
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">
            Manajemen Inventaris Alat
          </h1>
          <p className="text-sm text-gray-600">
            Tambah perangkat baru, sesuaikan stok, atur visibilitas katalog, dan kelola foto produk.
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="h-80 animate-pulse rounded-xl border border-gray-200 bg-white" />
        }
      >
        <AdminAlatLoader />
      </Suspense>
    </div>
  );
}
