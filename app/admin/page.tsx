import Link from "next/link";
import { ShieldCheck, Package } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Dashboard Admin | AlatDKV",
};

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">
            Dashboard Pengelola Lab DKV
          </h1>
          <p className="text-sm text-gray-600">
            Sesi admin aktif. Rute ini terlindungi oleh cookie HTTP-only terenkripsi.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
          <ShieldCheck className="h-3.5 w-3.5" />
          Terautentikasi
        </span>
      </div>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Siap untuk Tahap Berikutnya</CardTitle>
          <CardDescription>
            Autentikasi admin dan proteksi rute telah aktif. Panel manajemen permohonan dan inventaris akan diimplementasikan pada tahap selanjutnya.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href="/admin/alat"
            className="inline-flex items-center gap-2 rounded-lg bg-[#DC2626] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#B91C1C]"
          >
            <Package className="h-4 w-4" />
            Kelola Inventaris Alat
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
