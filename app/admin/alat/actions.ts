"use server";

import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { KategoriAlat } from "@/lib/types";
import type { AdminActionResult } from "@/app/admin/actions";

const VALID_KATEGORI: KategoriAlat[] = [
  "kamera",
  "pencahayaan",
  "audio",
  "tablet",
  "aksesori",
];

function validateAlatInput(input: {
  nama: string;
  kategori: string;
  stok: number;
}): string | null {
  if (input.nama.length < 3 || input.nama.length > 40) {
    return "Nama alat harus terdiri dari 3 hingga 40 karakter.";
  }
  if (!VALID_KATEGORI.includes(input.kategori as KategoriAlat)) {
    return "Kategori alat tidak valid.";
  }
  if (!Number.isInteger(input.stok) || input.stok < 0 || input.stok > 50) {
    return "Stok harus berupa angka antara 0 hingga 50.";
  }
  return null;
}

export async function tambahAlatAction(payload: {
  nama: string;
  kategori: KategoriAlat;
  stok: number;
  keterangan: string;
  gambar_url: string;
  aktif: boolean;
}): Promise<AdminActionResult> {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return { success: false, message: "Sesi admin tidak valid. Silakan login ulang." };
  }

  const nama = payload.nama.trim();
  const keterangan = payload.keterangan.trim() || null;
  const gambarUrl = payload.gambar_url.trim() || null;

  const validationError = validateAlatInput({
    nama,
    kategori: payload.kategori,
    stok: payload.stok,
  });
  if (validationError) {
    return { success: false, message: validationError };
  }

  const { error } = await supabaseAdmin.from("alat").insert({
    nama,
    kategori: payload.kategori,
    stok: payload.stok,
    keterangan,
    gambar_url: gambarUrl,
    aktif: payload.aktif,
  });

  if (error) {
    if (error.code === "23505") {
      return {
        success: false,
        message: "Nama alat sudah terdaftar. Gunakan nama yang berbeda.",
      };
    }
    return { success: false, message: "Gagal menambahkan alat baru." };
  }

  revalidatePath("/");
  revalidatePath("/alat");
  revalidatePath("/ajukan");
  revalidatePath("/admin/alat");

  return { success: true, message: `Alat "${nama}" berhasil ditambahkan.` };
}

export async function updateAlatAction(
  id: number,
  payload: {
    nama: string;
    kategori: KategoriAlat;
    stok: number;
    keterangan: string;
    gambar_url: string;
    aktif: boolean;
  }
): Promise<AdminActionResult> {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return { success: false, message: "Sesi admin tidak valid. Silakan login ulang." };
  }

  const nama = payload.nama.trim();
  const keterangan = payload.keterangan.trim() || null;
  const gambarUrl = payload.gambar_url.trim() || null;

  const validationError = validateAlatInput({
    nama,
    kategori: payload.kategori,
    stok: payload.stok,
  });
  if (validationError) {
    return { success: false, message: validationError };
  }

  // Aturan bisnis: stok tidak boleh diturunkan di bawah jumlah yang sedang aktif dipinjam
  const { data: pinjamanAktif, error: cekError } = await supabaseAdmin
    .from("peminjaman_alat")
    .select("jumlah")
    .eq("alat_id", id)
    .eq("status", "dipinjam");

  if (cekError) {
    return { success: false, message: "Gagal memeriksa unit yang sedang dipinjam." };
  }

  const totalDipinjam = (pinjamanAktif ?? []).reduce(
    (sum, item) => sum + (item.jumlah ?? 0),
    0
  );

  if (payload.stok < totalDipinjam) {
    return {
      success: false,
      message: `Stok tidak boleh kurang dari jumlah unit yang sedang dipinjam (${totalDipinjam} unit).`,
    };
  }

  const { error } = await supabaseAdmin
    .from("alat")
    .update({
      nama,
      kategori: payload.kategori,
      stok: payload.stok,
      keterangan,
      gambar_url: gambarUrl,
      aktif: payload.aktif,
    })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return {
        success: false,
        message: "Nama alat sudah digunakan oleh perangkat lain.",
      };
    }
    return { success: false, message: "Gagal memperbarui data alat." };
  }

  revalidatePath("/");
  revalidatePath("/alat");
  revalidatePath(`/alat/${id}`);
  revalidatePath("/ajukan");
  revalidatePath("/admin/alat");

  return { success: true, message: `Data "${nama}" berhasil diperbarui.` };
}

export async function toggleAktifAlatAction(
  id: number,
  nextAktif: boolean
): Promise<AdminActionResult> {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return { success: false, message: "Sesi admin tidak valid. Silakan login ulang." };
  }

  const { error } = await supabaseAdmin
    .from("alat")
    .update({ aktif: nextAktif })
    .eq("id", id);

  if (error) {
    return { success: false, message: "Gagal mengubah status aktif alat." };
  }

  revalidatePath("/");
  revalidatePath("/alat");
  revalidatePath(`/alat/${id}`);
  revalidatePath("/ajukan");
  revalidatePath("/admin/alat");

  return {
    success: true,
    message: nextAktif
      ? "Alat berhasil diaktifkan dan tampil di katalog."
      : "Alat dinonaktifkan dan disembunyikan dari katalog publik.",
  };
}

export async function hapusAlatAction(id: number): Promise<AdminActionResult> {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return { success: false, message: "Sesi admin tidak valid. Silakan login ulang." };
  }

  // Aturan bisnis: alat dengan riwayat peminjaman tidak boleh dihapus
  const { count, error: cekError } = await supabaseAdmin
    .from("peminjaman_alat")
    .select("id", { count: "exact", head: true })
    .eq("alat_id", id);

  if (cekError) {
    return { success: false, message: "Gagal memeriksa riwayat peminjaman alat." };
  }

  if ((count ?? 0) > 0) {
    return {
      success: false,
      message:
        "Alat tidak dapat dihapus karena sudah memiliki riwayat peminjaman. Gunakan tombol nonaktifkan jika alat sudah tidak digunakan.",
    };
  }

  const { error } = await supabaseAdmin.from("alat").delete().eq("id", id);

  if (error) {
    return { success: false, message: "Gagal menghapus data alat." };
  }

  revalidatePath("/");
  revalidatePath("/alat");
  revalidatePath("/ajukan");
  revalidatePath("/admin/alat");

  return { success: true, message: "Alat berhasil dihapus dari inventaris." };
}
