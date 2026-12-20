"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark, Heart, MessageCircle } from "lucide-react";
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
  createdAt: string;
};

export function ProjectCard({ project }: { project: ProjectCardData }) {
  const [imageFailed, setImageFailed] = useState(false);
  const [saved, setSaved] = useState(!!project.savedByMe);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  let image: string | undefined;
  try {
    const media: unknown = JSON.parse(project.mediaUrls || "[]");
    if (Array.isArray(media) && typeof media[0] === "string") image = media[0];
  } catch {
    console.error("Invalid project media for project", project.id);
  }

  const difficultyLabel = getDifficultyLabel(project.difficulty);

  const toggleSave = async () => {
    setSaveLoading(true);
    setSaveError(null);
    try {
      const res = await fetch(`/api/projects/${project.id}/save`, { method: saved ? "DELETE" : "PUT" });
      if (res.status === 401) {
        setSaveError("Kaydetmek için giriş yapmalısın.");
        return;
      }
      if (!res.ok) throw new Error(`Save request failed: ${res.status}`);
      setSaved(!saved);
    } catch (err) {
      console.error(err);
      setSaveError("Kaydetme durumu güncellenemedi.");
    } finally {
      setSaveLoading(false);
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
          <div className="flex shrink-0 items-center gap-3 text-foreground/75">
            <button
              type="button"
              onClick={() => void toggleSave()}
              disabled={saveLoading}
              aria-pressed={saved}
              aria-label={saved ? "Kaydı kaldır" : "Kaydet"}
              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-full border border-border bg-surface px-2 transition-colors hover:bg-background disabled:opacity-70"
            >
              <Bookmark size={15} aria-hidden="true" className={saved ? "fill-current" : ""} />
            </button>
            <span className="flex items-center gap-1" aria-label={`${project._count.likes} beğeni`}><Heart size={15} aria-hidden="true" />{project._count.likes}</span>
            <span className="flex items-center gap-1" aria-label={`${project._count.comments} yorum`}><MessageCircle size={15} aria-hidden="true" />{project._count.comments}</span>
          </div>
        </div>
        {saveError && <p role="alert" className="text-xs text-red-700">{saveError}</p>}
      </div>
    </article>
  );
}
