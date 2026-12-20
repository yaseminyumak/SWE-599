"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, MessageCircle } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { formatDate, getCategoryLabel } from "@/lib/utils";

export type ProjectCardData = {
  id: string;
  title: string;
  description: string;
  category: string;
  mediaUrls: string;
  author: { id: string; name: string; avatarUrl?: string | null };
  _count: { likes: number; comments: number };
  likedByMe?: boolean;
  createdAt: string;
  difficulty?: string | null;
};

const DIFFICULTY_LABELS: Record<string, string> = {
  easy: "Kolay",
  medium: "Orta",
  hard: "Zor",
};

export function getDifficultyLabel(difficulty?: string | null): string | null {
  if (!difficulty) return null;
  return DIFFICULTY_LABELS[difficulty] ?? null;
}

export function ProjectCard({ project }: { project: ProjectCardData }) {
  const [imageFailed, setImageFailed] = useState(false);
  let image: string | undefined;
  try {
    const media: unknown = JSON.parse(project.mediaUrls || "[]");
    if (Array.isArray(media) && typeof media[0] === "string") image = media[0];
  } catch {
    console.error("Invalid project media for project", project.id);
  }
  const difficultyLabel = getDifficultyLabel(project.difficulty);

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
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-foreground/70">
          <span>{getCategoryLabel(project.category)}</span>
          <span className="shrink-0">{formatDate(project.createdAt)}</span>
        </div>
        {difficultyLabel && (
          <span className="inline-flex rounded-full border border-border bg-blush px-2.5 py-1 text-[11px] font-medium leading-none text-foreground/75">
            {difficultyLabel}
          </span>
        )}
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
            <span className="flex items-center gap-1" aria-label={`${project._count.likes} beğeni`}><Heart size={15} aria-hidden="true" />{project._count.likes}</span>
            <span className="flex items-center gap-1" aria-label={`${project._count.comments} yorum`}><MessageCircle size={15} aria-hidden="true" />{project._count.comments}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
