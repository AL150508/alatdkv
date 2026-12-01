"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/Logo";
import { cn } from "cn";

const navLinks = [
  { href: "/", label: "Beranda" },
  { href: "/alat", label: "Katalog Alat" },
  { href: "/ajukan", label: "Ajukan Pinjam" },
  { href: "/cek", label: "Cek Status" },
];

function DesktopNavLinks() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi Utama">
      {navLinks.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-red-50 text-[#DC2626]"
                : "text-[#1F2937] hover:bg-gray-100 hover:text-[#DC2626]"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function MobileNavLinks({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1" aria-label="Navigasi Mobile">
      {navLinks.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClose}
            className={cn(
              "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-red-50 text-[#DC2626]"
                : "text-[#1F2937] hover:bg-gray-100"
            )}
          >
            {item.label}
          </Link>
        );
      })}
      <Link
        href="/login"
        onClick={onClose}
        className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2.5 text-sm font-medium text-[#1F2937] hover:border-[#DC2626] hover:text-[#DC2626]"
      >
        <ShieldCheck className="h-4 w-4 text-[#DC2626]" />
        Masuk Admin Lab
      </Link>
    </nav>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="focus-visible:outline-none">
          <Logo size="sm" />
        </Link>

        <Suspense
          fallback={
            <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi Utama">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#1F2937]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          }
        >
          <DesktopNavLinks />
        </Suspense>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-[#1F2937] transition-colors hover:border-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
          >
            <ShieldCheck className="h-4 w-4 text-[#DC2626]" />
            Admin Lab
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-[#1F2937] hover:bg-gray-100 md:hidden"
          aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-3 md:hidden">
          <Suspense fallback={null}>
            <MobileNavLinks onClose={() => setMobileOpen(false)} />
          </Suspense>
        </div>
      )}
    </header>
  );
}
