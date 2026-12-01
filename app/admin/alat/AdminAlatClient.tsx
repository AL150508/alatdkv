"use client";

import { useState, useTransition } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Pencil,
  Plus,
  Power,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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
import {
  KATEGORI_LABEL,
  KATEGORI_LIST,
  type AlatDenganStok,
  type KategoriAlat,
} from "@/lib/types";
import {
  hapusAlatAction,
  tambahAlatAction,
  toggleAktifAlatAction,
  updateAlatAction,
} from "./actions";
import { cn } from "cn";

interface AlatFormState {
  nama: string;
  kategori: KategoriAlat;
  stok: number;
  keterangan: string;
  gambar_url: string;
  aktif: boolean;
}

const emptyForm: AlatFormState = {
  nama: "",
  kategori: "kamera",
  stok: 1,
  keterangan: "",
  gambar_url: "",
  aktif: true,
};

export function AdminAlatClient({
  alatList,
}: {
  alatList: AlatDenganStok[];
}) {
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingAlat, setEditingAlat] = useState<AlatDenganStok | null>(null);
  const [formState, setFormState] = useState<AlatFormState>(emptyForm);

  const [deleteTarget, setDeleteTarget] = useState<AlatDenganStok | null>(null);

  function openCreateModal() {
    setEditingAlat(null);
    setFormState(emptyForm);
    setFormOpen(true);
  }

  function openEditModal(alat: AlatDenganStok) {
    setEditingAlat(alat);
    setFormState({
      nama: alat.nama,
      kategori: alat.kategori,
      stok: alat.stok,
      keterangan: alat.keterangan ?? "",
      gambar_url: alat.gambar_url ?? "",
      aktif: alat.aktif,
    });
    setFormOpen(true);
  }

  function handleSaveForm(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const res = editingAlat
        ? await updateAlatAction(editingAlat.id, formState)
        : await tambahAlatAction(formState);

      setFeedback({
        type: res.success ? "success" : "error",
        text: res.message,
      });

      if (res.success) {
        setFormOpen(false);
      }
    });
  }

  function handleToggleAktif(alat: AlatDenganStok) {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleAktifAlatAction(alat.id, !alat.aktif);
      setFeedback({
        type: res.success ? "success" : "error",
        text: res.message,
      });
    });
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await hapusAlatAction(deleteTarget.id);
      setFeedback({
        type: res.success ? "success" : "error",
        text: res.message,
      });
      setDeleteTarget(null);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button
          type="button"
          onClick={openCreateModal}
          className="gap-1.5 bg-[#DC2626] font-semibold text-white hover:bg-[#B91C1C]"
        >
          <Plus className="h-4 w-4" />
          Tambah Alat Baru
        </Button>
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

      <Card className="overflow-hidden border-gray-200 bg-white">
        {alatList.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Belum ada data alat di inventaris.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Alat</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Stok Total</TableHead>
                <TableHead>Dipinjam</TableHead>
                <TableHead>Tersedia</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {alatList.map((alat) => (
                <TableRow key={alat.id}>
                  <TableCell>
                    <p className="font-semibold text-[#1F2937]">{alat.nama}</p>
                    {alat.keterangan && (
                      <p className="line-clamp-1 max-w-xs text-xs text-gray-500">
                        {alat.keterangan}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {KATEGORI_LABEL[alat.kategori]}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-semibold">{alat.stok}</TableCell>
                  <TableCell>{alat.stok_dipinjam}</TableCell>
                  <TableCell className="font-semibold text-[#DC2626]">
                    {alat.stok_tersedia}
                  </TableCell>
                  <TableCell>
                    <Badge variant={alat.aktif ? "success" : "outline"}>
                      {alat.aktif ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isPending}
                        onClick={() => openEditModal(alat)}
                        title="Edit Alat"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isPending}
                        onClick={() => handleToggleAktif(alat)}
                        title={alat.aktif ? "Nonaktifkan" : "Aktifkan"}
                      >
                        <Power className="h-3.5 w-3.5" />
                        {alat.aktif ? "Nonaktif" : "Aktifkan"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isPending}
                        onClick={() => setDeleteTarget(alat)}
                        className="border-red-200 text-[#DC2626] hover:bg-red-50"
                        title="Hapus Alat"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Dialog Tambah / Edit Alat */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogHeader>
          <DialogTitle>
            {editingAlat ? `Edit Alat: ${editingAlat.nama}` : "Tambah Alat Baru"}
          </DialogTitle>
          <DialogDescription>
            {editingAlat
              ? `Minimal stok yang diperbolehkan saat ini adalah ${editingAlat.stok_dipinjam} unit (sedang dipinjam).`
              : "Lengkapi informasi perangkat laboratorium DKV."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSaveForm} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nama">Nama Alat (3–40 karakter)</Label>
            <Input
              id="nama"
              value={formState.nama}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, nama: e.target.value }))
              }
              minLength={3}
              maxLength={40}
              required
              disabled={isPending}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="kategori">Kategori</Label>
              <select
                id="kategori"
                value={formState.kategori}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    kategori: e.target.value as KategoriAlat,
                  }))
                }
                disabled={isPending}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/20"
              >
                {KATEGORI_LIST.map((kat) => (
                  <option key={kat.value} value={kat.value}>
                    {kat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stok">Stok Total (0–50)</Label>
              <Input
                id="stok"
                type="number"
                min={editingAlat ? editingAlat.stok_dipinjam : 0}
                max={50}
                value={formState.stok}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    stok: Number(e.target.value),
                  }))
                }
                required
                disabled={isPending}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="gambar_url">URL Foto Produk (Opsional)</Label>
            <Input
              id="gambar_url"
              type="url"
              placeholder="https://..."
              value={formState.gambar_url}
              onChange={(e) =>
                setFormState((prev) => ({
                  ...prev,
                  gambar_url: e.target.value,
                }))
              }
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="keterangan">Keterangan (Opsional)</Label>
            <Textarea
              id="keterangan"
              value={formState.keterangan}
              onChange={(e) =>
                setFormState((prev) => ({
                  ...prev,
                  keterangan: e.target.value,
                }))
              }
              placeholder="Spesifikasi singkat atau kelengkapan unit..."
              disabled={isPending}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-[#1F2937]">
            <input
              type="checkbox"
              checked={formState.aktif}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, aktif: e.target.checked }))
              }
              disabled={isPending}
              className="h-4 w-4 rounded border-gray-300 text-[#DC2626] focus:ring-[#DC2626]"
            />
            Tampilkan alat di katalog publik (Aktif)
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setFormOpen(false)}
              disabled={isPending}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-[#DC2626] text-white hover:bg-[#B91C1C]"
            >
              {isPending ? "Menyimpan..." : "Simpan Data"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Dialog Konfirmasi Hapus */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogHeader>
          <DialogTitle>Hapus Alat?</DialogTitle>
          <DialogDescription>
            Anda akan menghapus <strong>{deleteTarget?.nama}</strong>. Alat yang sudah pernah memiliki riwayat peminjaman akan ditolak demi integritas data.
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setDeleteTarget(null)}
            disabled={isPending}
          >
            Batal
          </Button>
          <Button
            type="button"
            onClick={handleConfirmDelete}
            disabled={isPending}
            className="bg-[#DC2626] text-white hover:bg-[#B91C1C]"
          >
            {isPending ? "Menghapus..." : "Hapus Alat"}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
