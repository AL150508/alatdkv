import { Navbar } from "@/components/Navbar";
import { CekStatusClient } from "./CekStatusClient";

export const metadata = {
  title: "Cek Status Peminjaman | AlatDKV",
  description: "Pantau status permohonan peminjaman alat laboratorium DKV.",
};

export default function CekStatusPage() {
  return (
    <div className="min-h-screen bg-[#F3F4F6] text-[#1F2937]">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <div className="mb-6 space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-[#1F2937]">
            Cek Status Peminjaman
          </h1>
          <p className="text-sm text-gray-600">
            Masukkan kombinasi Nomor Peminjaman dan Nama Peminjam untuk melihat status terbaru.
          </p>
        </div>

        <CekStatusClient />
      </main>
    </div>
  );
}
