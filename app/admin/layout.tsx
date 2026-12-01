import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { LogOut, Package, ClipboardList } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { isAdminAuthenticated } from "@/lib/auth";
import { logoutAdminAction } from "@/app/login/actions";

async function AdminAuthGate({ children }: { children: React.ReactNode }) {
  await connection();
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    redirect("/login");
  }
  return <>{children}</>;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F3F4F6] text-sm text-gray-500">
          Memeriksa sesi pengelola...
        </div>
      }
    >
      <AdminAuthGate>
        <div className="min-h-screen bg-[#F3F4F6] text-[#1F2937]">
          <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
              <div className="flex items-center gap-6">
                <Link href="/admin" className="focus-visible:outline-none">
                  <Logo size="sm" />
                </Link>
                <nav className="flex items-center gap-1 sm:gap-2" aria-label="Navigasi Admin">
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[#1F2937] transition-colors hover:bg-gray-100 hover:text-[#DC2626]"
                  >
                    <ClipboardList className="h-4 w-4" />
                    Permohonan
                  </Link>
                  <Link
                    href="/admin/alat"
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[#1F2937] transition-colors hover:bg-gray-100 hover:text-[#DC2626]"
                  >
                    <Package className="h-4 w-4" />
                    Inventaris Alat
                  </Link>
                </nav>
              </div>

              <form action={logoutAdminAction}>
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  className="gap-1.5 border-gray-300 text-[#1F2937] hover:border-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
                >
                  <LogOut className="h-4 w-4" />
                  Keluar
                </Button>
              </form>
            </div>
          </header>

          <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
        </div>
      </AdminAuthGate>
    </Suspense>
  );
}
