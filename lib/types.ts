export type KategoriAlat =
  | "kamera"
  | "pencahayaan"
  | "audio"
  | "tablet"
  | "aksesori";

export type StatusPeminjaman =
  | "menunggu"
  | "dipinjam"
  | "dikembalikan"
  | "ditolak";

export type KondisiKembali = "baik" | "rusak ringan" | "rusak berat";

export interface Alat {
  id: number;
  nama: string;
  kategori: KategoriAlat;
  stok: number;
  keterangan: string | null;
  gambar_url: string | null;
  aktif: boolean;
  dibuat: string;
}

export interface AlatDenganStok extends Alat {
  stok_dipinjam: number;
  stok_tersedia: number;
}

export interface PeminjamanAlat {
  id: number;
  alat_id: number;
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
  dibuat: string;
}

export const KATEGORI_LIST: { value: KategoriAlat; label: string }[] = [
  { value: "kamera", label: "Kamera" },
  { value: "pencahayaan", label: "Pencahayaan" },
  { value: "audio", label: "Audio" },
  { value: "tablet", label: "Pen Tablet" },
  { value: "aksesori", label: "Aksesori" },
];

export const KATEGORI_LABEL: Record<KategoriAlat, string> = {
  kamera: "Kamera",
  pencahayaan: "Pencahayaan",
  audio: "Audio",
  tablet: "Pen Tablet",
  aksesori: "Aksesori",
};

export const STATUS_LABEL: Record<StatusPeminjaman, string> = {
  menunggu: "Menunggu Persetujuan",
  dipinjam: "Sedang Dipinjam",
  dikembalikan: "Sudah Dikembalikan",
  ditolak: "Ditolak",
};

export const KONDISI_LABEL: Record<KondisiKembali, string> = {
  baik: "Baik",
  "rusak ringan": "Rusak Ringan",
  "rusak berat": "Rusak Berat",
};
