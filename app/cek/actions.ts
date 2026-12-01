"use server";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { isTerlambat } from "@/lib/peminjaman-utils";
import type { KondisiKembali, StatusPeminjaman } from "@/lib/types";

export interface HasilCekStatus {
  id: number;
  alatNama: string;
  alatKategori: string;
  peminjam: string;
  kelas: string;
  keperluan: string;
  jumlah: number;
  tgl_pinjam: string;
  tgl_kembali: string;
  status: StatusPeminjaman;
  alasan_tolak: string | null;
  kondisi_kembali: KondisiKembali | null;
  tgl_dikembalikan: string | null;
  terlambat: boolean;
}

export interface CekStatusActionState {
  error?: string;
  data?: HasilCekStatus;
}

export async function cekStatusPeminjamanAction(
  _prevState: CekStatusActionState,
  formData: FormData
): Promise<CekStatusActionState> {
  const nomorRaw = String(formData.get("nomor") ?? "").trim();
  const peminjamInput = String(formData.get("peminjam") ?? "").trim();

  const nomor = Number(nomorRaw);
  if (!Number.isInteger(nomor) || nomor <= 0) {
    return { error: "Nomor peminjaman harus berupa angka yang valid." };
  }

  if (peminjamInput.length < 3) {
    return { error: "Masukkan nama peminjam minimal 3 karakter." };
  }

  const { data: row, error } = await supabaseAdmin
    .from("peminjaman_alat")
    .select(
      "id, peminjam, kelas, keperluan, jumlah, tgl_pinjam, tgl_kembali, status, alasan_tolak, kondisi_kembali, tgl_dikembalikan, alat:alat_id(nama, kategori)"
    )
    .eq("id", nomor)
    .maybeSingle();

  if (error || !row) {
    return {
      error:
        "Data peminjaman tidak ditemukan. Pastikan nomor peminjaman dan nama peminjam sesuai.",
    };
  }

  if (row.peminjam.trim().toLowerCase() !== peminjamInput.toLowerCase()) {
    return {
      error:
        "Data peminjaman tidak ditemukan. Pastikan nomor peminjaman dan nama peminjam sesuai.",
    };
  }

  const alatRel = Array.isArray(row.alat) ? row.alat[0] : row.alat;

  return {
    data: {
      id: row.id,
      alatNama: alatRel?.nama ?? "Alat Laboratorium",
      alatKategori: alatRel?.kategori ?? "-",
      peminjam: row.peminjam,
      kelas: row.kelas,
      keperluan: row.keperluan,
      jumlah: row.jumlah,
      tgl_pinjam: row.tgl_pinjam,
      tgl_kembali: row.tgl_kembali,
      status: row.status as StatusPeminjaman,
      alasan_tolak: row.alasan_tolak,
      kondisi_kembali: row.kondisi_kembali as KondisiKembali | null,
      tgl_dikembalikan: row.tgl_dikembalikan,
      terlambat: isTerlambat(row.status, row.tgl_kembali),
    },
  };
}
