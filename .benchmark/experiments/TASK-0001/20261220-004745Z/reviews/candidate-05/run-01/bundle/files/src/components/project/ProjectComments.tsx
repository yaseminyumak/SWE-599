"use client";

import Link from "next/link";
import { formatDate } from "@/lib/utils";

export type ProjectComment = {
  id: string;
  content: string;
  createdAt: string;
  user: { id: string; name: string; avatarUrl?: string | null };
};

export function CommentList({ comments }: { comments: ProjectComment[] }) {
  return (
    <div className="space-y-3">
      {comments.map((c) => (
        <div key={c.id} className="border-b border-border pb-2">
          <div className="flex items-center justify-between text-sm">
            <Link href={`/profile/${c.user.id}`} className="font-medium hover:underline">
              {c.user.name}
            </Link>
            <span className="text-foreground/60">{formatDate(c.createdAt)}</span>
          </div>
          <p className="text-sm text-foreground/80">{c.content}</p>
        </div>
      ))}
      {comments.length === 0 && (
        <p className="text-sm text-foreground/60">Henüz yorum yok.</p>
      )}
    </div>
  );
}
