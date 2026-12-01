/**
 * Mengembalikan tanggal hari ini dalam zona waktu WIB (Asia/Jakarta) dengan format YYYY-MM-DD.
 */
export function getTodayWIB(): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(new Date());
}

/**
 * Mengembalikan timestamp ISO saat ini yang merepresentasikan waktu proses pengembalian.
 */
export function getNowWIBIso(): string {
  return new Date().toISOString();
}

/**
 * Menghitung selisih hari antara dua string tanggal YYYY-MM-DD (end - start).
 */
export function diffDays(startDateStr: string, endDateStr: string): number {
  const [sy, sm, sd] = startDateStr.split("-").map(Number);
  const [ey, em, ed] = endDateStr.split("-").map(Number);
  const startUtc = Date.UTC(sy, sm - 1, sd);
  const endUtc = Date.UTC(ey, em - 1, ed);
  return Math.round((endUtc - startUtc) / (1000 * 60 * 60 * 24));
}

/**
 * Mengecek apakah tanggal YYYY-MM-DD jatuh pada hari Sabtu (6) atau Minggu (0).
 */
export function isWeekendDate(dateStr: string): boolean {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return false;
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return day === 0 || day === 6;
}

/**
 * Mengecek apakah peminjaman berstatus 'dipinjam' sudah melewati batas tgl_kembali (WIB).
 */
export function isTerlambat(status: string, tglKembali: string): boolean {
  if (status !== "dipinjam") return false;
  const todayWib = getTodayWIB();
  return todayWib > tglKembali;
}

/**
 * Format tanggal YYYY-MM-DD ke format Indonesia yang mudah dibaca (contoh: 1 Des 2026).
 */
export function formatTanggalID(dateStr: string): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00+07:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Validasi input tanggal peminjaman sesuai aturan bisnis PRD:
 * - tgl_pinjam: bukan tanggal lampau, maks 14 hari ke depan, bukan Sabtu/Minggu.
 * - tgl_kembali: tidak boleh sebelum tgl_pinjam, durasi maks 3 hari.
 */
export function validateTanggalPeminjaman(
  tglPinjam: string,
  tglKembali: string
): string | null {
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(tglPinjam) || !dateRegex.test(tglKembali)) {
    return "Format tanggal tidak valid.";
  }

  const todayWib = getTodayWIB();
  const jarakDariHariIni = diffDays(todayWib, tglPinjam);

  if (jarakDariHariIni < 0) {
    return "Tanggal pinjam tidak boleh merupakan tanggal yang sudah lewat.";
  }

  if (jarakDariHariIni > 14) {
    return "Tanggal pinjam maksimal 14 hari ke depan dari hari ini.";
  }

  if (isWeekendDate(tglPinjam)) {
    return "Laboratorium tutup di akhir pekan. Tanggal pinjam tidak boleh hari Sabtu atau Minggu.";
  }

  const durasi = diffDays(tglPinjam, tglKembali);
  if (durasi < 0) {
    return "Tanggal kembali tidak boleh mendahului tanggal pinjam.";
  }

  if (durasi > 3) {
    return "Durasi peminjaman maksimal 3 hari.";
  }

  return null;
}
