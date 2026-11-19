"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function Avatar({ name, src, className }: { name: string; src?: string | null; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  return (
    <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blush text-xs font-semibold text-foreground", className)} aria-hidden="true">
      {src && src !== failedSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" onError={() => setFailedSrc(src)} />
      ) : name.trim().charAt(0).toLocaleUpperCase("tr-TR")}
    </span>
  );
}
