"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, SearchCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { AlatDenganStok } from "@/lib/types";
import {
  diffDays,
  isWeekendDate,
  validateTanggalPeminjaman,
} from "@/lib/peminjaman-utils";
import { ajukanPeminjamanAction, type AjukanActionState } from "./actions";

interface AjukanFormProps {
  alatList: AlatDenganStok[];
  defaultAlatId?: number;
  todayWib: string;
}

function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

const initialState: AjukanActionState = {};

export function AjukanForm({
  alatList,
  defaultAlatId,
  todayWib,
}: AjukanFormProps) {
  const [state, formAction, isPending] = useActionState(
    ajukanPeminjamanAction,
    initialState
  );

  const initialAlat =
    defaultAlatId && alatList.some((a) => a.id === defaultAlatId)
      ? String(defaultAlatId)
      : alatList[0]
        ? String(alatList[0].id)
        : "";

  const [selectedAlatId, setSelectedAlatId] = useState(initialAlat);
  const [peminjam, setPeminjam] = useState("");
  const [kelas, setKelas] = useState("");
  const [keperluan, setKeperluan] = useState("");
  const [jumlah, setJumlah] = useState(1);
  const [tglPinjam, setTglPinjam] = useState(() =>
    isWeekendDate(todayWib) ? addDays(todayWib, 2) : todayWib
  );
  const [tglKembali, setTglKembali] = useState(() =>
    isWeekendDate(todayWib) ? addDays(todayWib, 3) : addDays(todayWib, 1)
  );

  const maxPinjamDate = useMemo(() => addDays(todayWib, 14), [todayWib]);
  const selectedAlat = useMemo(
    () => alatList.find((a) => String(a.id) === selectedAlatId),
    [alatList, selectedAlatId]
  );

  const clientValidationError = useMemo(() => {
    if (peminjam.length > 0 && (peminjam.trim().length < 3 || peminjam.trim().length > 40)) {
      return "Nama peminjam harus 3–40 karakter.";
    }
    if (kelas.length > 0 && (kelas.trim().length < 3 || kelas.trim().length > 20)) {
      return "Kelas harus 3–20 karakter.";
    }
    if (keperluan.length > 0 && (keperluan.trim().length < 5 || keperluan.trim().length > 120)) {
      return "Keperluan harus 5–120 karakter.";
    }
    if (selectedAlat && jumlah > selectedAlat.stok_tersedia) {
      return `Jumlah melebihi stok tersedia (${selectedAlat.stok_tersedia} unit).`;
    }
    if (tglPinjam && tglKembali) {
      return validateTanggalPeminjaman(tglPinjam, tglKembali);
    }
    return null;
  }, [peminjam, kelas, keperluan, selectedAlat, jumlah, tglPinjam, tglKembali]);

  if (state.success && state.nomorPeminjaman) {
    return (
      <Card className="border-green-200 bg-white">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <CardTitle className="text-xl text-[#1F2937]">
            Permohonan Peminjaman Berhasil Dikirim
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5 text-center">
          <p className="text-sm text-gray-600">
            Permohonan peminjaman <strong>{state.namaAlat}</strong> atas nama{" "}
            <strong>{state.peminjam}</strong> telah dicatat dengan status{" "}
            <span className="font-semibold text-amber-700">Menunggu Persetujuan</span>.
          </p>

          <div className="mx-auto max-w-xs rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-600">
              Nomor Peminjaman Anda
            </p>
            <p className="mt-1 text-3xl font-extrabold text-[#DC2626]">
              #{state.nomorPeminjaman}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Simpan nomor ini untuk mengecek status peminjaman.
            </p>
          </div>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/cek"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C]"
            >
              <SearchCheck className="h-4 w-4" />
              Cek Status Sekarang
            </Link>
            <Link
              href="/alat"
              className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#1F2937] hover:bg-gray-100"
            >
              Kembali ke Katalog
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-gray-200 bg-white">
      <CardHeader>
        <CardTitle className="text-xl text-[#1F2937]">
          Formulir Pengajuan Peminjaman
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-5">
          {(state.error || clientValidationError) && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
              <span>{state.error || clientValidationError}</span>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="alat_id">Pilih Alat Laboratorium</Label>
            <select
              id="alat_id"
              name="alat_id"
              value={selectedAlatId}
              onChange={(e) => setSelectedAlatId(e.target.value)}
              required
              disabled={isPending || alatList.length === 0}
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/20"
            >
              {alatList.length === 0 ? (
                <option value="">Tidak ada alat aktif tersedia</option>
              ) : (
                alatList.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nama} (Tersedia: {item.stok_tersedia} dari {item.stok} unit)
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="peminjam">Nama Peminjam (3–40 huruf)</Label>
              <Input
                id="peminjam"
                name="peminjam"
                value={peminjam}
                onChange={(e) => setPeminjam(e.target.value)}
                placeholder="Contoh: Budi Santoso"
                minLength={3}
                maxLength={40}
                required
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="kelas">Kelas (3–20 karakter)</Label>
              <Input
                id="kelas"
                name="kelas"
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
                placeholder="Contoh: XI DKV 1"
                minLength={3}
                maxLength={20}
                required
                disabled={isPending}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="jumlah">Jumlah Unit (1–5)</Label>
              <Input
                id="jumlah"
                name="jumlah"
                type="number"
                min={1}
                max={5}
                value={jumlah}
                onChange={(e) => setJumlah(Number(e.target.value))}
                required
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tgl_pinjam">Tanggal Pinjam (Senin–Jumat)</Label>
              <Input
                id="tgl_pinjam"
                name="tgl_pinjam"
                type="date"
                min={todayWib}
                max={maxPinjamDate}
                value={tglPinjam}
                onChange={(e) => {
                  const nextPinjam = e.target.value;
                  setTglPinjam(nextPinjam);
                  if (tglKembali < nextPinjam || diffDays(nextPinjam, tglKembali) > 3) {
                    setTglKembali(addDays(nextPinjam, 1));
                  }
                }}
                required
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tgl_kembali">Tanggal Kembali (Maks 3 hari)</Label>
              <Input
                id="tgl_kembali"
                name="tgl_kembali"
                type="date"
                min={tglPinjam || todayWib}
                max={tglPinjam ? addDays(tglPinjam, 3) : undefined}
                value={tglKembali}
                onChange={(e) => setTglKembali(e.target.value)}
                required
                disabled={isPending}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="keperluan">Keperluan Peminjaman (5–120 karakter)</Label>
              <span className="text-xs text-gray-500">{keperluan.length}/120</span>
            </div>
            <Textarea
              id="keperluan"
              name="keperluan"
              value={keperluan}
              onChange={(e) => setKeperluan(e.target.value)}
              placeholder="Contoh: Pemotretan produk tugas mata pelajaran Fotografi Dasar"
              minLength={5}
              maxLength={120}
              required
              disabled={isPending}
            />
          </div>

          <Button
            type="submit"
            disabled={isPending || alatList.length === 0 || Boolean(clientValidationError)}
            className="h-11 w-full bg-[#DC2626] text-sm font-semibold text-white hover:bg-[#B91C1C]"
          >
            {isPending ? "Mengirim Permohonan..." : "Kirim Permohonan Peminjaman"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
