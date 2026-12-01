import { Camera, PenTool } from "lucide-react";
import { cn } from "cn";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function Logo({ className, size = "md" }: LogoProps) {
  const iconBoxClasses =
    size === "lg"
      ? "h-11 w-11 rounded-xl"
      : size === "sm"
        ? "h-8 w-8 rounded-lg"
        : "h-9 w-9 rounded-lg";

  const textClasses =
    size === "lg" ? "text-2xl" : size === "sm" ? "text-lg" : "text-xl";

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <div
        className={cn(
          "relative flex items-center justify-center bg-[#DC2626] text-white shadow-sm",
          iconBoxClasses
        )}
        aria-hidden="true"
      >
        <Camera className={size === "lg" ? "h-5 w-5" : "h-4 w-4"} strokeWidth={2.2} />
        <PenTool
          className={cn(
            "absolute -right-1 -bottom-1 rounded-full bg-white p-0.5 text-[#DC2626] shadow-xs",
            size === "lg" ? "h-4 w-4" : "h-3.5 w-3.5"
          )}
          strokeWidth={2.4}
        />
      </div>
      <span className={cn("font-extrabold tracking-tight leading-none", textClasses)}>
        <span className="text-[#DC2626]">Alat</span>
        <span className="text-[#1F2937]">DKV</span>
      </span>
    </div>
  );
}
