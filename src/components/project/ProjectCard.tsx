import Link from "next/link";
import { Card, CardContent } from "@/components/ui/Card";
import { formatDate } from "@/lib/utils";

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
};

export function ProjectCard({ project }: { project: ProjectCardData }) {
  let media: string[] = [];
  try {
    media = JSON.parse(project.mediaUrls || "[]");
  } catch {
    media = [];
  }

  return (
    <Card className="overflow-hidden">
      {media[0] && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={media[0]} alt={project.title} className="h-40 w-full object-cover" />
      )}
      <CardContent className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wide text-indigo-600">
            {project.category}
          </span>
          <span className="text-xs text-gray-400">{formatDate(project.createdAt)}</span>
        </div>
        <Link href={`/projects/${project.id}`} className="block">
          <h3 className="font-semibold text-gray-900 hover:text-indigo-600">
            {project.title}
          </h3>
        </Link>
        <p className="line-clamp-2 text-sm text-gray-600">{project.description}</p>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>by {project.author.name}</span>
          <span>
            {project._count.likes} likes · {project._count.comments} comments
          </span>
        </div>
      </CardContent>
    </Card>
  );
}