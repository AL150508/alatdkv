"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { validateTanggalPeminjaman } from "@/lib/peminjaman-utils";

export interface AjukanActionState {
  success?: boolean;
  error?: string;
  nomorPeminjaman?: number;
  namaAlat?: string;
  peminjam?: string;
}

export async function ajukanPeminjamanAction(
  _prevState: AjukanActionState,
  formData: FormData
): Promise<AjukanActionState> {
  const alatIdRaw = Number(formData.get("alat_id"));
  const peminjam = String(formData.get("peminjam") ?? "").trim();
  const kelas = String(formData.get("kelas") ?? "").trim();
  const keperluan = String(formData.get("keperluan") ?? "").trim();
  const jumlah = Number(formData.get("jumlah"));
  const tglPinjam = String(formData.get("tgl_pinjam") ?? "").trim();
  const tglKembali = String(formData.get("tgl_kembali") ?? "").trim();

  if (!Number.isInteger(alatIdRaw) || alatIdRaw <= 0) {
    return { error: "Silakan pilih alat yang ingin dipinjam." };
  }

  if (peminjam.length < 3 || peminjam.length > 40) {
    return { error: "Nama peminjam harus terdiri dari 3 hingga 40 karakter." };
  }

  if (kelas.length < 3 || kelas.length > 20) {
    return { error: "Kelas harus terdiri dari 3 hingga 20 karakter." };
  }

  if (keperluan.length < 5 || keperluan.length > 120) {
    return { error: "Keperluan harus terdiri dari 5 hingga 120 karakter." };
  }

  if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 5) {
    return { error: "Jumlah unit yang dipinjam harus antara 1 hingga 5 unit." };
  }

  const tanggalError = validateTanggalPeminjaman(tglPinjam, tglKembali);
  if (tanggalError) {
    return { error: tanggalError };
  }

  // 1. Pastikan alat ada dan aktif
  const { data: alat, error: alatError } = await supabaseAdmin
    .from("alat")
    .select("id, nama, stok, aktif")
    .eq("id", alatIdRaw)
    .maybeSingle();

  if (alatError || !alat || !alat.aktif) {
    return {
      error: "Alat tidak ditemukan atau sedang dinonaktifkan oleh pengelola.",
    };
  }

  // 2. Cek batas maksimal 2 permohonan aktif (menunggu / dipinjam) per peminjam (case-insensitive)
  const { data: activeRequests, error: activeError } = await supabaseAdmin
    .from("peminjaman_alat")
    .select("id, peminjam")
    .in("status", ["menunggu", "dipinjam"]);

  if (activeError) {
    return {
      error: "Gagal memeriksa riwayat permohonan aktif. Silakan coba lagi.",
    };
  }

  const normalizedPeminjam = peminjam.toLowerCase();
  const jumlahAktif = (activeRequests ?? []).filter(
    (row) => row.peminjam.trim().toLowerCase() === normalizedPeminjam
  ).length;

  if (jumlahAktif >= 2) {
    return {
      error:
        "Anda sudah memiliki 2 permohonan aktif (menunggu atau sedang dipinjam). Selesaikan peminjaman sebelumnya terlebih dahulu.",
    };
  }

  // 3. Cek stok tersedia real-time
  const { data: sedangDipinjamRows, error: stokError } = await supabaseAdmin
    .from("peminjaman_alat")
    .select("jumlah")
    .eq("alat_id", alatIdRaw)
    .eq("status", "dipinjam");

  if (stokError) {
    return { error: "Gagal memeriksa ketersediaan stok alat." };
  }

  const totalDipinjam = (sedangDipinjamRows ?? []).reduce(
    (sum, row) => sum + (row.jumlah ?? 0),
    0
  );
  const stokTersedia = Math.max(0, alat.stok - totalDipinjam);

  if (jumlah > stokTersedia) {
    return {
      error:
        stokTersedia === 0
          ? `Maaf, stok ${alat.nama} sedang habis dipinjam saat ini.`
          : `Stok ${alat.nama} tidak mencukupi. Saat ini hanya tersedia ${stokTersedia} unit.`,
    };
  }

  // 4. Simpan permohonan baru
  const { data: inserted, error: insertError } = await supabaseAdmin
    .from("peminjaman_alat")
    .insert({
      alat_id: alatIdRaw,
      peminjam,
      kelas,
      keperluan,
      jumlah,
      tgl_pinjam: tglPinjam,
      tgl_kembali: tglKembali,
      status: "menunggu",
    })
    .select("id")
    .single();

  if (insertError || !inserted) {
    return {
      error: "Terjadi kesalahan saat menyimpan permohonan peminjaman.",
    };
  }

  revalidatePath("/");
  revalidatePath("/alat");
  revalidatePath(`/alat/${alatIdRaw}`);
  revalidatePath("/admin");

  return {
    success: true,
    nomorPeminjaman: inserted.id,
    namaAlat: alat.nama,
    peminjam,
  };
}
