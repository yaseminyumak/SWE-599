"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, LoaderCircle } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { cn } from "@/lib/utils";

type SaveButtonProps = {
  projectId: string;
  projectTitle: string;
  saved: boolean;
  onSavedChange: (saved: boolean) => void;
  /** "icon" is the compact card control; "labeled" is used on the detail page. */
  appearance?: "icon" | "labeled";
};

export const SAVE_ERROR_MESSAGE = "Kaydetme durumu güncellenemedi. Lütfen tekrar deneyin.";

export function SaveButton({ projectId, projectTitle, saved, onSavedChange, appearance = "icon" }: SaveButtonProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleSave = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/save`, { method: saved ? "DELETE" : "PUT" });
      if (!res.ok) throw new Error(`Save request failed: ${res.status}`);
      const data: unknown = await res.json();
      if (!data || typeof data !== "object" || !("saved" in data) || typeof data.saved !== "boolean") {
        throw new Error("Invalid save response");
      }
      onSavedChange(data.saved);
    } catch (err) {
      console.error(err);
      setError(SAVE_ERROR_MESSAGE);
    } finally {
      setPending(false);
    }
  };

  const label = saved ? `${projectTitle} projesini kaydedilenlerden çıkar` : `${projectTitle} projesini kaydet`;
  const icon = pending
    ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
    : <Bookmark size={16} aria-hidden="true" fill={saved ? "currentColor" : "none"} />;

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={() => void toggleSave()}
        disabled={pending}
        aria-pressed={saved}
        aria-busy={pending}
        aria-label={label}
        title={saved ? "Kaydedildi" : "Kaydet"}
        data-testid="save-button"
        className={cn(
          "inline-flex items-center justify-center gap-2 border font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-70",
          saved ? "border-primary bg-primary text-[#4c292f] hover:bg-primary-hover" : "border-border bg-surface text-foreground hover:bg-background",
          appearance === "icon" ? "h-11 w-11 rounded-full" : "h-11 min-w-36 rounded-md px-4 text-sm"
        )}
      >
        {icon}
        {appearance === "labeled" && <span>{saved ? "Kaydedildi" : "Kaydet"}</span>}
      </button>
      <span role="status" className="sr-only">{pending ? "Kaydetme durumu güncelleniyor." : ""}</span>
      {error && (
        <span role="alert" className="absolute right-0 top-full z-10 mt-1 w-56 border border-red-200 bg-surface px-3 py-2 text-xs text-red-700 shadow-md">
          {error}
        </span>
      )}
    </span>
  );
}
