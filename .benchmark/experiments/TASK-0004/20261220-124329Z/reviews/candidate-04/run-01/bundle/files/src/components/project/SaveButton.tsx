"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, LoaderCircle } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

type SaveChange = { projectId: string; userId: string; saved: boolean };

export function SaveButton({ projectId, initialSaved, compact = false, onChange }: {
  projectId: string;
  initialSaved: boolean;
  compact?: boolean;
  onChange?: (saved: boolean) => void;
}) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);

  useEffect(() => {
    // Server data can change after authentication or a refresh.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSaved(initialSaved);
  }, [initialSaved, user?.id]);

  useEffect(() => {
    const handleChange = (event: Event) => {
      const change = (event as CustomEvent<SaveChange>).detail;
      if (change.projectId === projectId && change.userId === user?.id) setSaved(change.saved);
    };
    window.addEventListener("project-save-change", handleChange);
    return () => window.removeEventListener("project-save-change", handleChange);
  }, [projectId, user?.id]);

  const toggle = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (pending.current) return;
    pending.current = true;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/projects/${projectId}/save`, { method: saved ? "DELETE" : "PUT" });
      if (!response.ok) throw new Error(`Save request failed: ${response.status}`);
      const data: unknown = await response.json();
      if (!data || typeof data !== "object" || !("savedByMe" in data) || typeof data.savedByMe !== "boolean") {
        throw new Error("Invalid save response");
      }
      setSaved(data.savedByMe);
      window.dispatchEvent(new CustomEvent<SaveChange>("project-save-change", {
        detail: { projectId, userId: user.id, saved: data.savedByMe },
      }));
      onChange?.(data.savedByMe);
    } catch (err) {
      console.error("Unable to update saved project", err);
      setError("Kaydetme durumu güncellenemedi. Tekrar dene.");
    } finally {
      pending.current = false;
      setLoading(false);
    }
  };

  const label = saved ? "Kaydedilenlerden çıkar" : "Projeyi kaydet";
  return (
    <div className={compact ? "text-right" : ""}>
      <button type="button" onClick={() => void toggle()} disabled={authLoading || loading}
        aria-label={label} aria-pressed={saved} aria-busy={loading} title={label}
        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60 ${saved ? "bg-primary text-[#4c292f]" : "bg-surface text-foreground hover:bg-blush"} ${compact ? "min-w-11" : "min-w-36"}`}>
        {loading ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : <Bookmark size={18} fill={saved ? "currentColor" : "none"} aria-hidden="true" />}
        {!compact && <span>{saved ? "Kaydedildi" : "Kaydet"}</span>}
      </button>
      <span className="sr-only" role="status">{loading ? "Güncelleniyor..." : saved ? "Proje kaydedildi." : "Proje kaydedilmedi."}</span>
      <div role="alert" className={error ? "fixed right-4 top-4 z-50 max-w-[calc(100vw-2rem)] rounded-md border border-red-200 bg-surface px-4 py-3 text-left text-sm text-red-700 shadow-lg" : "sr-only"}>{error}</div>
    </div>
  );
}
