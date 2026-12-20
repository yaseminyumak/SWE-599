"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, LoaderCircle } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { cn } from "@/lib/utils";

type SaveButtonProps = {
  projectId: string;
  saved: boolean;
  onChange: (saved: boolean) => void;
  className?: string;
};

export function SaveButton({ projectId, saved, onChange, className }: SaveButtonProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/save`, { method: saved ? "DELETE" : "PUT" });
      if (!res.ok) throw new Error(`Save request failed: ${res.status}`);
      const data: unknown = await res.json();
      if (!data || typeof data !== "object" || !("saved" in data) || typeof data.saved !== "boolean") {
        throw new Error("Invalid save response");
      }
      onChange(data.saved);
    } catch (err) {
      console.error(err);
      setError("Kaydetme durumu güncellenemedi. Lütfen tekrar dene.");
    } finally {
      setLoading(false);
    }
  };

  const label = saved ? "Kaydedilenlerden çıkar" : "Kaydet";
  return (
    <span className="inline-flex flex-col items-end">
      <button
        type="button"
        aria-pressed={saved}
        aria-label={label}
        title={label}
        disabled={loading}
        onClick={() => void toggle()}
        className={cn(
          "inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-md border border-border px-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60",
          saved ? "bg-primary text-[#4c292f]" : "bg-surface text-foreground hover:bg-background",
          className
        )}
      >
        {loading ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Bookmark size={16} fill={saved ? "currentColor" : "none"} aria-hidden="true" />}
        <span>{saved ? "Kaydedildi" : "Kaydet"}</span>
      </button>
      <span role="alert" className="sr-only">{error ?? ""}</span>
      {error && <span aria-hidden="true" className="mt-1 text-xs text-red-700">{error}</span>}
    </span>
  );
}
