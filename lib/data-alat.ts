import "server-only";

import { supabase } from "@/lib/supabase";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Alat, AlatDenganStok, KategoriAlat } from "@/lib/types";

/**
 * Mengambil seluruh alat aktif beserta kalkulasi stok tersedia real-time
 * (stok total dikurangi unit yang berstatus 'dipinjam').
 */
export async function getAlatAktifDenganStok(
  kategori?: string
): Promise<AlatDenganStok[]> {
  let query = supabase
    .from("alat")
    .select("id, nama, kategori, stok, keterangan, gambar_url, aktif, dibuat")
    .eq("aktif", true)
    .order("nama", { ascending: true });

  const validKategori: KategoriAlat[] = [
    "kamera",
    "pencahayaan",
    "audio",
    "tablet",
    "aksesori",
  ];
  if (kategori && validKategori.includes(kategori as KategoriAlat)) {
    query = query.eq("kategori", kategori);
  }

  const { data: alatRows, error: alatError } = await query;
  if (alatError || !alatRows) {
    return [];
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

  return (alatRows as Alat[]).map((item) => {
    const stokDipinjam = dipinjamMap.get(item.id) ?? 0;
    const stokTersedia = Math.max(0, item.stok - stokDipinjam);
    return {
      ...item,
      stok_dipinjam: stokDipinjam,
      stok_tersedia: stokTersedia,
    };
  });
}

/**
 * Mengambil detail satu alat aktif berdasarkan ID beserta stok tersedia real-time.
 */
export async function getAlatDetailById(
  id: number
): Promise<AlatDenganStok | null> {
  const { data: alat, error } = await supabase
    .from("alat")
    .select("id, nama, kategori, stok, keterangan, gambar_url, aktif, dibuat")
    .eq("id", id)
    .eq("aktif", true)
    .maybeSingle();

  if (error || !alat) {
    return null;
  }

  const { data: pinjamanAktif } = await supabaseAdmin
    .from("peminjaman_alat")
    .select("jumlah")
    .eq("alat_id", id)
    .eq("status", "dipinjam");

  const stokDipinjam = (pinjamanAktif ?? []).reduce(
    (sum, row) => sum + (row.jumlah ?? 0),
    0
  );

  return {
    ...(alat as Alat),
    stok_dipinjam: stokDipinjam,
    stok_tersedia: Math.max(0, alat.stok - stokDipinjam),
  };
}
