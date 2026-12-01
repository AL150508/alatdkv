"use server";

import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { getNowWIBIso } from "@/lib/peminjaman-utils";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { KondisiKembali } from "@/lib/types";

export interface AdminActionResult {
  success: boolean;
  message: string;
}

export async function serahkanPeminjamanAction(
  id: number
): Promise<AdminActionResult> {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return { success: false, message: "Sesi admin tidak valid. Silakan login ulang." };
  }

  const { data: row, error: fetchError } = await supabaseAdmin
    .from("peminjaman_alat")
    .select("id, alat_id, jumlah, status")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !row) {
    return { success: false, message: "Data permohonan tidak ditemukan." };
  }

  if (row.status !== "menunggu") {
    return {
      success: false,
      message: "Hanya permohonan berstatus 'Menunggu' yang dapat diserahkan.",
    };
  }

  const { data: alat, error: alatError } = await supabaseAdmin
    .from("alat")
    .select("id, nama, stok, aktif")
    .eq("id", row.alat_id)
    .maybeSingle();

  if (alatError || !alat || !alat.aktif) {
    return {
      success: false,
      message: "Alat tidak ditemukan atau sedang dinonaktifkan.",
    };
  }

  const { data: sedangDipinjam } = await supabaseAdmin
    .from("peminjaman_alat")
    .select("jumlah")
    .eq("alat_id", row.alat_id)
    .eq("status", "dipinjam");

  const totalDipinjam = (sedangDipinjam ?? []).reduce(
    (sum, item) => sum + (item.jumlah ?? 0),
    0
  );
  const stokTersedia = Math.max(0, alat.stok - totalDipinjam);

  if (row.jumlah > stokTersedia) {
    return {
      success: false,
      message: `Stok ${alat.nama} tidak mencukupi untuk diserahkan (tersedia ${stokTersedia} unit, diminta ${row.jumlah} unit).`,
    };
  }

  const { error: updateError } = await supabaseAdmin
    .from("peminjaman_alat")
    .update({ status: "dipinjam" })
    .eq("id", id);

  if (updateError) {
    return { success: false, message: "Gagal memperbarui status peminjaman." };
  }

  revalidatePath("/");
  revalidatePath("/alat");
  revalidatePath(`/alat/${row.alat_id}`);
  revalidatePath("/admin");
  revalidatePath("/admin/alat");

  return {
    success: true,
    message: `Permohonan #${id} berhasil diserahkan (status: Sedang Dipinjam).`,
  };
}

export async function tolakPeminjamanAction(
  id: number,
  alasanTolak: string
): Promise<AdminActionResult> {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return { success: false, message: "Sesi admin tidak valid. Silakan login ulang." };
  }

  const alasan = alasanTolak.trim();
  if (!alasan) {
    return { success: false, message: "Alasan penolakan wajib diisi." };
  }

  const { data: row, error: fetchError } = await supabaseAdmin
    .from("peminjaman_alat")
    .select("id, status")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !row) {
    return { success: false, message: "Data permohonan tidak ditemukan." };
  }

  if (row.status !== "menunggu") {
    return {
      success: false,
      message: "Hanya permohonan berstatus 'Menunggu' yang dapat ditolak.",
    };
  }

  const { error: updateError } = await supabaseAdmin
    .from("peminjaman_alat")
    .update({
      status: "ditolak",
      alasan_tolak: alasan,
    })
    .eq("id", id);

  if (updateError) {
    return { success: false, message: "Gagal menolak permohonan peminjaman." };
  }

  revalidatePath("/admin");

  return {
    success: true,
    message: `Permohonan #${id} telah ditolak.`,
  };
}

export async function kembalikanPeminjamanAction(
  id: number,
  kondisiKembali: KondisiKembali
): Promise<AdminActionResult> {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return { success: false, message: "Sesi admin tidak valid. Silakan login ulang." };
  }

  const validKondisi: KondisiKembali[] = ["baik", "rusak ringan", "rusak berat"];
  if (!validKondisi.includes(kondisiKembali)) {
    return { success: false, message: "Pilih kondisi pengembalian yang valid." };
  }

  const { data: row, error: fetchError } = await supabaseAdmin
    .from("peminjaman_alat")
    .select("id, alat_id, status")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !row) {
    return { success: false, message: "Data permohonan tidak ditemukan." };
  }

  if (row.status !== "dipinjam") {
    return {
      success: false,
      message: "Hanya alat yang sedang dipinjam yang dapat diproses pengembaliannya.",
    };
  }

  const { error: updateError } = await supabaseAdmin
    .from("peminjaman_alat")
    .update({
      status: "dikembalikan",
      kondisi_kembali: kondisiKembali,
      tgl_dikembalikan: getNowWIBIso(),
    })
    .eq("id", id);

  if (updateError) {
    return { success: false, message: "Gagal memproses pengembalian alat." };
  }

  revalidatePath("/");
  revalidatePath("/alat");
  revalidatePath(`/alat/${row.alat_id}`);
  revalidatePath("/admin");
  revalidatePath("/admin/alat");

  return {
    success: true,
    message: `Pengembalian permohonan #${id} berhasil dicatat (Kondisi: ${kondisiKembali}).`,
  };
}
