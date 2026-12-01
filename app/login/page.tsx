import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { isAdminAuthenticated } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata = {
  title: "Masuk Pengelola | AlatDKV",
  description: "Autentikasi pengelola laboratorium DKV untuk mengakses dashboard admin.",
};

export default async function LoginPage() {
  const authenticated = await isAdminAuthenticated();
  if (authenticated) {
    redirect("/admin");
  }

  return (
    <main
      className="relative flex min-h-screen items-center justify-center bg-cover bg-center px-4 py-12"
      style={{ backgroundImage: "url('/images/login-bg.jpg')" }}
    >
      <div className="absolute inset-0 bg-black/60" aria-hidden="true" />

      <Card className="relative z-10 w-full max-w-md rounded-xl border-0 bg-white shadow-lg">
        <CardHeader className="items-center space-y-3 pb-4 text-center">
          <Logo size="lg" />
          <div className="space-y-1">
            <CardTitle className="text-xl font-bold text-[#1F2937]">
              Portal Pengelola Lab
            </CardTitle>
            <CardDescription className="text-gray-600">
              Masukkan kata sandi situs untuk mengelola permohonan dan inventaris alat DKV.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <LoginForm />
        </CardContent>

        <CardFooter className="justify-center border-t border-gray-100 pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 transition-colors hover:text-[#DC2626]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
