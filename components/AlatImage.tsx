import { Camera, Lightbulb, Mic, PenTool, Wrench } from "lucide-react";
import type { KategoriAlat } from "@/lib/types";
import { cn } from "cn";

interface AlatImageProps {
  nama: string;
  kategori: KategoriAlat;
  gambarUrl: string | null;
  className?: string;
}

const KATEGORI_ICON: Record<KategoriAlat, typeof Camera> = {
  kamera: Camera,
  pencahayaan: Lightbulb,
  audio: Mic,
  tablet: PenTool,
  aksesori: Wrench,
};

export function AlatImage({
  nama,
  kategori,
  gambarUrl,
  className,
}: AlatImageProps) {
  const Icon = KATEGORI_ICON[kategori] ?? Wrench;

  if (gambarUrl) {
    return (
      <div
        className={cn(
          "relative aspect-[4/3] w-full overflow-hidden bg-[#F3F4F6]",
          className
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={gambarUrl}
          alt={nama}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 bg-[#F3F4F6] text-gray-400",
        className
      )}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#DC2626] shadow-xs">
        <Icon className="h-7 w-7" strokeWidth={1.8} />
      </div>
      <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
        {kategori}
      </span>
    </div>
  );
}
