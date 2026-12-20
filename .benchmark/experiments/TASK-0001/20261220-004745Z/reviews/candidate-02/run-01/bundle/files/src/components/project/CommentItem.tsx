import Link from "next/link";
import { formatDate } from "@/lib/utils";

export type ProjectComment = {
  id: string;
  content: string;
  createdAt: string;
  user: { id: string; name: string; avatarUrl?: string | null };
};

export function CommentItem({ comment }: { comment: ProjectComment }) {
  return (
    <div className="border-b border-border pb-2">
      <div className="flex items-center justify-between text-sm">
        <Link href={`/profile/${comment.user.id}`} className="font-medium hover:underline">
          {comment.user.name}
        </Link>
        <span className="text-foreground/60">{formatDate(comment.createdAt)}</span>
      </div>
      <p className="text-sm text-foreground/80">{comment.content}</p>
    </div>
  );
}
