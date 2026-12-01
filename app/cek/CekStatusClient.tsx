"use client";

import { useActionState } from "react";
import { AlertCircle, AlertTriangle, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatTanggalID } from "@/lib/peminjaman-utils";
import { KONDISI_LABEL, STATUS_LABEL, type StatusPeminjaman } from "@/lib/types";
import {
  cekStatusPeminjamanAction,
  type CekStatusActionState,
} from "./actions";

const initialState: CekStatusActionState = {};

function getStatusBadgeVariant(status: StatusPeminjaman, terlambat: boolean) {
  if (terlambat) return "danger" as const;
  if (status === "menunggu") return "warning" as const;
  if (status === "dipinjam") return "default" as const;
  if (status === "dikembalikan") return "success" as const;
  return "danger" as const;
}

export function CekStatusClient() {
  const [state, formAction, isPending] = useActionState(
    cekStatusPeminjamanAction,
    initialState
  );

  return (
    <div className="space-y-6">
      <Card className="border-gray-200 bg-white">
        <CardHeader>
          <CardTitle className="text-lg text-[#1F2937]">
            Cari Data Peminjaman
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            {state.error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                <span>{state.error}</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="nomor">Nomor Peminjaman</Label>
                <Input
                  id="nomor"
                  name="nomor"
                  type="number"
                  min={1}
                  placeholder="Contoh: 12"
                  required
                  disabled={isPending}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="peminjam">Nama Peminjam</Label>
                <Input
                  id="peminjam"
                  name="peminjam"
                  type="text"
                  placeholder="Sesuai nama saat mengajukan"
                  minLength={3}
                  maxLength={40}
                  required
                  disabled={isPending}
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className="h-10 w-full gap-2 bg-[#DC2626] font-semibold text-white hover:bg-[#B91C1C]"
            >
              <Search className="h-4 w-4" />
              {isPending ? "Mencari Data..." : "Cek Status Peminjaman"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {state.data && (
        <Card className="border-gray-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-gray-100 pb-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Nomor Peminjaman #{state.data.id}
              </p>
              <CardTitle className="mt-1 text-xl text-[#1F2937]">
                {state.data.alatNama}
              </CardTitle>
            </div>
            <Badge
              variant={getStatusBadgeVariant(
                state.data.status,
                state.data.terlambat
              )}
            >
              {state.data.terlambat
                ? "Terlambat Dikembalikan"
                : STATUS_LABEL[state.data.status]}
            </Badge>
          </CardHeader>

          <CardContent className="space-y-4 pt-5">
            {state.data.terlambat && (
              <div className="flex items-start gap-2.5 rounded-lg border border-red-300 bg-red-50 p-3.5 text-sm text-red-800">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
                <div>
                  <p className="font-semibold">Melewati Batas Tanggal Kembali!</p>
                  <p className="mt-0.5 text-xs">
                    Batas pengembalian adalah{" "}
                    <strong>{formatTanggalID(state.data.tgl_kembali)}</strong>.
                    Segera kembalikan perangkat ke Laboratorium DKV.
                  </p>
                </div>
              </div>
            )}

            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-lg bg-[#F3F4F6] p-3">
                <p className="text-xs text-gray-500">Peminjam & Kelas</p>
                <p className="mt-0.5 font-semibold text-[#1F2937]">
                  {state.data.peminjam} ({state.data.kelas})
                </p>
              </div>
              <div className="rounded-lg bg-[#F3F4F6] p-3">
                <p className="text-xs text-gray-500">Jumlah Unit</p>
                <p className="mt-0.5 font-semibold text-[#1F2937]">
                  {state.data.jumlah} unit
                </p>
              </div>
              <div className="rounded-lg bg-[#F3F4F6] p-3">
                <p className="text-xs text-gray-500">Tanggal Pinjam</p>
                <p className="mt-0.5 font-semibold text-[#1F2937]">
                  {formatTanggalID(state.data.tgl_pinjam)}
                </p>
              </div>
              <div className="rounded-lg bg-[#F3F4F6] p-3">
                <p className="text-xs text-gray-500">Batas Tanggal Kembali</p>
                <p className="mt-0.5 font-semibold text-[#1F2937]">
                  {formatTanggalID(state.data.tgl_kembali)}
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-[#F3F4F6] p-3 text-sm">
              <p className="text-xs text-gray-500">Keperluan</p>
              <p className="mt-0.5 text-[#1F2937]">{state.data.keperluan}</p>
            </div>

            {state.data.status === "ditolak" && state.data.alasan_tolak && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
                <p className="text-xs font-semibold uppercase tracking-wider">
                  Alasan Penolakan
                </p>
                <p className="mt-1">{state.data.alasan_tolak}</p>
              </div>
            )}

            {state.data.status === "dikembalikan" && (
              <div className="rounded-lg border border-green-200 bg-green-50 p-3.5 text-sm text-green-800">
                <p className="font-semibold">
                  Alat telah dikembalikan (Kondisi:{" "}
                  {state.data.kondisi_kembali
                    ? KONDISI_LABEL[state.data.kondisi_kembali]
                    : "-"}
                  )
                </p>
                {state.data.tgl_dikembalikan && (
                  <p className="mt-0.5 text-xs">
                    Dicatat pada: {formatTanggalID(state.data.tgl_dikembalikan)}
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
