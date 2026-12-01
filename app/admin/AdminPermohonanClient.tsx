"use client";

import { useMemo, useState, useTransition } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  PackageCheck,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { formatTanggalID } from "@/lib/peminjaman-utils";
import {
  KONDISI_LABEL,
  STATUS_LABEL,
  type KondisiKembali,
  type StatusPeminjaman,
} from "@/lib/types";
import {
  kembalikanPeminjamanAction,
  serahkanPeminjamanAction,
  tolakPeminjamanAction,
} from "./actions";
import { cn } from "cn";

export interface AdminPermohonanRow {
  id: number;
  alat_id: number;
  alatNama: string;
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

type FilterKey =
  | "semua"
  | "menunggu"
  | "dipinjam"
  | "terlambat"
  | "dikembalikan"
  | "ditolak";

export function AdminPermohonanClient({
  rows,
}: {
  rows: AdminPermohonanRow[];
}) {
  const [filter, setFilter] = useState<FilterKey>("semua");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  // Modal Tolak
  const [tolakTarget, setTolakTarget] = useState<AdminPermohonanRow | null>(null);
  const [alasanTolak, setAlasanTolak] = useState("");

  // Modal Kembalikan
  const [kembaliTarget, setKembaliTarget] = useState<AdminPermohonanRow | null>(
    null
  );
  const [kondisiKembali, setKondisiKembali] = useState<KondisiKembali>("baik");

  const stats = useMemo(() => {
    return {
      menunggu: rows.filter((r) => r.status === "menunggu").length,
      dipinjam: rows.filter((r) => r.status === "dipinjam").length,
      terlambat: rows.filter((r) => r.terlambat).length,
      dikembalikan: rows.filter((r) => r.status === "dikembalikan").length,
    };
  }, [rows]);

  const filteredRows = useMemo(() => {
    if (filter === "semua") return rows;
    if (filter === "terlambat") return rows.filter((r) => r.terlambat);
    return rows.filter((r) => r.status === filter);
  }, [rows, filter]);

  function handleSerahkan(row: AdminPermohonanRow) {
    setFeedback(null);
    startTransition(async () => {
      const res = await serahkanPeminjamanAction(row.id);
      setFeedback({
        type: res.success ? "success" : "error",
        text: res.message,
      });
    });
  }

  function handleSubmitTolak(e: React.FormEvent) {
    e.preventDefault();
    if (!tolakTarget) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await tolakPeminjamanAction(tolakTarget.id, alasanTolak);
      setFeedback({
        type: res.success ? "success" : "error",
        text: res.message,
      });
      if (res.success) {
        setTolakTarget(null);
        setAlasanTolak("");
      }
    });
  }

  function handleSubmitKembali(e: React.FormEvent) {
    e.preventDefault();
    if (!kembaliTarget) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await kembalikanPeminjamanAction(
        kembaliTarget.id,
        kondisiKembali
      );
      setFeedback({
        type: res.success ? "success" : "error",
        text: res.message,
      });
      if (res.success) {
        setKembaliTarget(null);
        setKondisiKembali("baik");
      }
    });
  }

  const filterButtons: { key: FilterKey; label: string; count?: number }[] = [
    { key: "semua", label: "Semua", count: rows.length },
    { key: "menunggu", label: "Menunggu", count: stats.menunggu },
    { key: "dipinjam", label: "Dipinjam", count: stats.dipinjam },
    { key: "terlambat", label: "Terlambat", count: stats.terlambat },
    { key: "dikembalikan", label: "Dikembalikan", count: stats.dikembalikan },
    {
      key: "ditolak",
      label: "Ditolak",
      count: rows.filter((r) => r.status === "ditolak").length,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-white">
          <CardContent className="p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Menunggu Persetujuan
            </p>
            <p className="mt-1 text-2xl font-bold text-amber-700">
              {stats.menunggu}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Sedang Dipinjam
            </p>
            <p className="mt-1 text-2xl font-bold text-[#1F2937]">
              {stats.dipinjam}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Terlambat Kembali
            </p>
            <p className="mt-1 text-2xl font-bold text-[#DC2626]">
              {stats.terlambat}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Sudah Dikembalikan
            </p>
            <p className="mt-1 text-2xl font-bold text-green-700">
              {stats.dikembalikan}
            </p>
          </CardContent>
        </Card>
      </div>

      {feedback && (
        <div
          role="alert"
          className={cn(
            "flex items-start gap-2.5 rounded-lg border p-3.5 text-sm",
            feedback.type === "success"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-700"
          )}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-700" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {filterButtons.map((btn) => (
          <button
            key={btn.key}
            type="button"
            onClick={() => setFilter(btn.key)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              filter === btn.key
                ? "border-[#DC2626] bg-[#DC2626] text-white"
                : "border-gray-200 bg-white text-[#1F2937] hover:border-[#DC2626] hover:text-[#DC2626]"
            )}
          >
            <span>{btn.label}</span>
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-xs",
                filter === btn.key
                  ? "bg-white/20 text-white"
                  : "bg-gray-100 text-gray-600"
              )}
            >
              {btn.count}
            </span>
          </button>
        ))}
      </div>

      <Card className="overflow-hidden border-gray-200 bg-white">
        {filteredRows.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Tidak ada permohonan pada filter ini.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>No.</TableHead>
                <TableHead>Peminjam</TableHead>
                <TableHead>Alat & Unit</TableHead>
                <TableHead>Jadwal</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-mono text-xs font-semibold text-gray-600">
                    #{row.id}
                  </TableCell>
                  <TableCell>
                    <p className="font-semibold text-[#1F2937]">{row.peminjam}</p>
                    <p className="text-xs text-gray-500">{row.kelas}</p>
                    <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-gray-500">
                      {row.keperluan}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-[#1F2937]">{row.alatNama}</p>
                    <p className="text-xs text-gray-500">{row.jumlah} unit</p>
                  </TableCell>
                  <TableCell className="text-xs">
                    <p>Pinjam: {formatTanggalID(row.tgl_pinjam)}</p>
                    <p
                      className={cn(
                        row.terlambat ? "font-semibold text-[#DC2626]" : "text-gray-500"
                      )}
                    >
                      Kembali: {formatTanggalID(row.tgl_kembali)}
                    </p>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {row.terlambat ? (
                        <Badge variant="danger" className="gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          Terlambat
                        </Badge>
                      ) : row.status === "menunggu" ? (
                        <Badge variant="warning">{STATUS_LABEL.menunggu}</Badge>
                      ) : row.status === "dipinjam" ? (
                        <Badge variant="default">{STATUS_LABEL.dipinjam}</Badge>
                      ) : row.status === "dikembalikan" ? (
                        <Badge variant="success">{STATUS_LABEL.dikembalikan}</Badge>
                      ) : (
                        <Badge variant="danger">{STATUS_LABEL.ditolak}</Badge>
                      )}

                      {row.status === "ditolak" && row.alasan_tolak && (
                        <p className="max-w-[180px] text-xs text-red-700">
                          Alasan: {row.alasan_tolak}
                        </p>
                      )}
                      {row.status === "dikembalikan" && row.kondisi_kembali && (
                        <p className="text-xs text-gray-600">
                          Kondisi: {KONDISI_LABEL[row.kondisi_kembali]}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    {row.status === "menunggu" && (
                      <div className="inline-flex items-center justify-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          disabled={isPending}
                          onClick={() => handleSerahkan(row)}
                          className="gap-1 bg-[#DC2626] text-white hover:bg-[#B91C1C]"
                        >
                          <PackageCheck className="h-3.5 w-3.5" />
                          Serahkan
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isPending}
                          onClick={() => {
                            setTolakTarget(row);
                            setAlasanTolak("");
                          }}
                          className="gap-1 border-red-200 text-[#DC2626] hover:bg-red-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Tolak
                        </Button>
                      </div>
                    )}

                    {row.status === "dipinjam" && (
                      <Button
                        type="button"
                        size="sm"
                        disabled={isPending}
                        onClick={() => {
                          setKembaliTarget(row);
                          setKondisiKembali("baik");
                        }}
                        className="gap-1 bg-green-700 text-white hover:bg-green-800"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Kembalikan
                      </Button>
                    )}

                    {(row.status === "dikembalikan" || row.status === "ditolak") && (
                      <span className="text-xs text-gray-400">Selesai</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Dialog Tolak Permohonan */}
      <Dialog
        open={Boolean(tolakTarget)}
        onOpenChange={(open) => {
          if (!open) setTolakTarget(null);
        }}
      >
        <DialogHeader>
          <DialogTitle>Tolak Permohonan #{tolakTarget?.id}</DialogTitle>
          <DialogDescription>
            Berikan alasan penolakan untuk {tolakTarget?.peminjam} ({tolakTarget?.alatNama}).
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmitTolak} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="alasan_tolak">Alasan Penolakan (Wajib)</Label>
            <Textarea
              id="alasan_tolak"
              value={alasanTolak}
              onChange={(e) => setAlasanTolak(e.target.value)}
              placeholder="Contoh: Jadwal bentrok dengan kegiatan praktikum kelas lain."
              required
              disabled={isPending}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setTolakTarget(null)}
              disabled={isPending}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isPending || !alasanTolak.trim()}
              className="bg-[#DC2626] text-white hover:bg-[#B91C1C]"
            >
              {isPending ? "Menyimpan..." : "Konfirmasi Tolak"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Dialog Kembalikan Alat */}
      <Dialog
        open={Boolean(kembaliTarget)}
        onOpenChange={(open) => {
          if (!open) setKembaliTarget(null);
        }}
      >
        <DialogHeader>
          <DialogTitle>Catat Pengembalian #{kembaliTarget?.id}</DialogTitle>
          <DialogDescription>
            Periksa kondisi fisik {kembaliTarget?.alatNama} ({kembaliTarget?.jumlah} unit) yang dikembalikan oleh {kembaliTarget?.peminjam}.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmitKembali} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="kondisi_kembali">Kondisi Barang Saat Kembali</Label>
            <select
              id="kondisi_kembali"
              value={kondisiKembali}
              onChange={(e) => setKondisiKembali(e.target.value as KondisiKembali)}
              disabled={isPending}
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/20"
            >
              <option value="baik">Baik (Normal, lengkap)</option>
              <option value="rusak ringan">Rusak Ringan</option>
              <option value="rusak berat">Rusak Berat</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setKembaliTarget(null)}
              disabled={isPending}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-green-700 text-white hover:bg-green-800"
            >
              {isPending ? "Memproses..." : "Konfirmasi Pengembalian"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
