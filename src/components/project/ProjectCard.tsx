"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, Heart, LoaderCircle, MessageCircle, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";
import { getDifficultyLabel } from "@/lib/difficulty";
import { formatDate, getCategoryLabel } from "@/lib/utils";

export type ProjectCardData = {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty?: string | null;
  mediaUrls: string;
  author: { id: string; name: string; avatarUrl?: string | null };
  _count: { likes: number; comments: number };
  likedByMe?: boolean;
  savedByMe?: boolean;
  status?: string;
  createdAt: string;
};

export function ProjectCard({
  project,
  onSaveChange,
}: {
  project: ProjectCardData;
  onSaveChange?: (projectId: string, saved: boolean) => void;
}) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [imageFailed, setImageFailed] = useState(false);
  const propSaved = Boolean(project.savedByMe);
  const [localSaved, setLocalSaved] = useState<{
    projectId: string;
    propValue: boolean;
    value: boolean;
  } | null>(null);
  const saved =
    localSaved &&
    localSaved.projectId === project.id &&
    localSaved.propValue === propSaved
      ? localSaved.value
      : propSaved;
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");

  let image: string | undefined;
  try {
    const media: unknown = JSON.parse(project.mediaUrls || "[]");
    if (Array.isArray(media) && typeof media[0] === "string") image = media[0];
  } catch {
    console.error("Invalid project media for project", project.id);
  }

  const difficultyLabel = getDifficultyLabel(project.difficulty);

  const toggleSave = async () => {
    if (authLoading || saving) return;
    if (!user) {
      router.push("/login");
      return;
    }

    setSaving(true);
    setSaveError(null);
    const nextSaved = !saved;
    try {
      const response = await fetch(`/api/projects/${project.id}/save`, {
        method: nextSaved ? "PUT" : "DELETE",
      });
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      const data: unknown = await response.json().catch(() => null);
      if (
        !response.ok ||
        !data ||
        typeof data !== "object" ||
        !("saved" in data) ||
        typeof data.saved !== "boolean"
      ) {
        throw new Error(`Save request failed: ${response.status}`);
      }
      const confirmedSaved = data.saved;
      setLocalSaved({
        projectId: project.id,
        propValue: propSaved,
        value: confirmedSaved,
      });
      setStatusMessage(
        confirmedSaved ? "Proje kaydedildi." : "Proje kaydedilenlerden çıkarıldı."
      );
      onSaveChange?.(project.id, confirmedSaved);
    } catch (err) {
      console.error("Unable to update saved project", err);
      setSaveError("Kaydetme durumu güncellenemedi. Lütfen tekrar deneyin.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="group overflow-hidden border border-border bg-surface">
      <Link href={`/projects/${project.id}`} aria-label={`${project.title} projesini görüntüle`} className="block overflow-hidden bg-blush">
        {image && !imageFailed ? (
          // Project images can come from arbitrary user-provided URLs.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={project.title} loading="lazy" onError={() => setImageFailed(true)} className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center bg-[#efdbd3]">
            <span className="font-serif text-2xl italic text-foreground/60">el emeği</span>
          </div>
        )}
      </Link>
      <div className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3 text-xs text-foreground/70">
          <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span>{getCategoryLabel(project.category)}</span>
            {project.status === "DRAFT" && <span className="rounded-full border border-border bg-blush/60 px-2 py-0.5 font-medium">Taslak</span>}
            {difficultyLabel && <span className="rounded-full border border-border bg-blush/60 px-2 py-0.5 font-medium" data-testid="difficulty-label">{difficultyLabel}</span>}
          </span>
          <span className="shrink-0">{formatDate(project.createdAt)}</span>
        </div>
        <Link href={`/projects/${project.id}`} className="block hover:text-primary-hover">
          <h3 className="font-serif text-2xl leading-tight">{project.title}</h3>
        </Link>
        <p className="line-clamp-2 min-h-10 text-sm leading-5 text-foreground/75">{project.description}</p>
        <div className="flex items-center justify-between gap-3 border-t border-border pt-4 text-xs">
          <Link href={`/profile/${project.author.id}`} className="flex min-w-0 items-center gap-2 font-medium hover:underline">
            <Avatar name={project.author.name} src={project.author.avatarUrl} />
            <span className="truncate">{project.author.name}</span>
          </Link>
          <div className="flex shrink-0 items-center gap-2 text-foreground/75">
            <span className="flex items-center gap-1" aria-label={`${project._count.likes} beğeni`}><Heart size={15} aria-hidden="true" />{project._count.likes}</span>
            <span className="flex items-center gap-1" aria-label={`${project._count.comments} yorum`}><MessageCircle size={15} aria-hidden="true" />{project._count.comments}</span>
            {project.status !== "DRAFT" && <button
              type="button"
              onClick={() => void toggleSave()}
              disabled={authLoading || saving}
              aria-pressed={saved}
              aria-busy={saving}
              aria-label={saved ? `${project.title} projesini kaydedilenlerden çıkar` : `${project.title} projesini kaydet`}
              title={saved ? "Kaydedildi" : "Kaydet"}
              data-testid={`save-project-${project.id}`}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors disabled:pointer-events-none disabled:opacity-60 ${
                saved
                  ? "border-primary bg-blush text-foreground hover:bg-primary/25"
                  : "border-border bg-surface text-foreground/75 hover:bg-blush hover:text-foreground"
              }`}
            >
              {saving ? (
                <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
              ) : (
                <Bookmark size={16} className={saved ? "fill-current" : undefined} aria-hidden="true" />
              )}
            </button>}
          </div>
        </div>
        <p role="status" className="sr-only">
          {saving ? "Kaydetme durumu güncelleniyor." : statusMessage}
        </p>
        {saveError && (
          <div className="fixed right-4 top-4 z-50 flex max-w-[calc(100vw-2rem)] items-start gap-3 rounded-md border border-red-200 bg-surface px-4 py-3 text-sm text-red-700 shadow-lg">
            <p role="alert">{saveError}</p>
            <button
              type="button"
              onClick={() => setSaveError(null)}
              aria-label="Bildirimi kapat"
              className="shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
