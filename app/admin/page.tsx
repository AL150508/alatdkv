import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Package } from "lucide-react";
import { isTerlambat } from "@/lib/peminjaman-utils";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { KondisiKembali, StatusPeminjaman } from "@/lib/types";
import {
  AdminPermohonanClient,
  type AdminPermohonanRow,
} from "./AdminPermohonanClient";

export const metadata = {
  title: "Dashboard Permohonan | AlatDKV",
};

async function AdminPermohonanLoader() {
  await connection();
  const { data, error } = await supabaseAdmin
    .from("peminjaman_alat")
    .select(
      "id, alat_id, peminjam, kelas, keperluan, jumlah, tgl_pinjam, tgl_kembali, status, alasan_tolak, kondisi_kembali, tgl_dikembalikan, alat:alat_id(nama)"
    )
    .order("dibuat", { ascending: false });

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Gagal memuat daftar permohonan peminjaman. Periksa koneksi basis data Anda.
      </div>
    );
  }

  const rows: AdminPermohonanRow[] = (data ?? []).map((item) => {
    const alatRel = Array.isArray(item.alat) ? item.alat[0] : item.alat;
    return {
      id: item.id,
      alat_id: item.alat_id,
      alatNama: alatRel?.nama ?? "Alat Laboratorium",
      peminjam: item.peminjam,
      kelas: item.kelas,
      keperluan: item.keperluan,
      jumlah: item.jumlah,
      tgl_pinjam: item.tgl_pinjam,
      tgl_kembali: item.tgl_kembali,
      status: item.status as StatusPeminjaman,
      alasan_tolak: item.alasan_tolak,
      kondisi_kembali: item.kondisi_kembali as KondisiKembali | null,
      tgl_dikembalikan: item.tgl_dikembalikan,
      terlambat: isTerlambat(item.status, item.tgl_kembali),
    };
  });

  return <AdminPermohonanClient rows={rows} />;
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">
            Daftar Permohonan Peminjaman
          </h1>
          <p className="text-sm text-gray-600">
            Verifikasi pengajuan, serahkan alat, dan catat pengembalian beserta kondisi fisik.
          </p>
        </div>

        <Link
          href="/admin/alat"
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-[#1F2937] transition-colors hover:border-[#DC2626] hover:text-[#DC2626]"
        >
          <Package className="h-4 w-4 text-[#DC2626]" />
          Kelola Inventaris Alat
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="h-80 animate-pulse rounded-xl border border-gray-200 bg-white" />
        }
      >
        <AdminPermohonanLoader />
      </Suspense>
    </div>
  );
}
