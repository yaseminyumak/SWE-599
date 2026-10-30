"use client";


import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { formatDate } from "@/lib/utils";

type Project = {
  id: string;
  title: string;
  description: string;
  category: string;
  mediaUrls: string;
  author: { id: string; name: string; avatarUrl?: string | null; bio?: string | null };
  materials: { id: string; name: string; quantity: string }[];
  tools: { id: string; name: string }[];
  steps: { id: string; order: number; description: string; imageUrl?: string | null }[];
  comments: {
    id: string;
    content: string;
    createdAt: string;
    user: { id: string; name: string; avatarUrl?: string | null };
  }[];
  _count: { likes: number; comments: number };
  likedByMe: boolean;
  createdAt: string;
};

function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { user } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState("");
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await fetch(`/api/projects/${id}`);
    if (!res.ok) {
      setProject(null);
      setLoading(false);
      return;
    }
    const data = await res.json();
    setProject(data.project);
    setLikes(data.project._count.likes);
    setLiked(data.project.likedByMe);
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const toggleLike = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    const res = await fetch(`/api/projects/${id}/like`, { method: "POST" });
    const data = await res.json();
    setLiked(data.liked);
    setLikes(data.count);
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }
    const res = await fetch(`/api/projects/${id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: comment }),
    });
    if (res.ok) {
      setComment("");
      load();
    }
  };

  const deleteProject = async () => {
    if (!confirm("Delete this project?")) return;
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) router.push("/");
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;
  if (!project) return <p className="text-gray-500">Not found.</p>;

  let media: string[] = [];
  try {
    media = JSON.parse(project.mediaUrls || "[]");
  } catch {
    media = [];
  }

  const isAuthor = user?.id === project.author.id;
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{project.title}</h1>
          <p className="text-sm text-gray-500">
            by{" "}
            <Link href={`/profile/${project.author.id}`} className="text-indigo-600 hover:underline">
              {project.author.name}
            </Link>{" "}
            · {formatDate(project.createdAt)} · {project.category}
          </p>
        </div>
        {isAuthor && (
          <div className="flex gap-2">
            <Link href={`/projects/${id}/edit`}>
              <Button variant="secondary" size="sm">
                Edit
              </Button>
            </Link>
            <Button variant="danger" size="sm" onClick={deleteProject}>
              Delete
            </Button>
          </div>
        )}
      </div>

      {media.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2">
          {media.map((m, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={m} alt="" className="rounded-lg object-cover" />
          ))}
        </div>
      )}

      <Card>
        <CardContent>
          <p className="whitespace-pre-wrap text-gray-700">{project.description}</p>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="font-semibold">Materials</h2>
          </CardHeader>
          <CardContent>
            {project.materials.length === 0 ? (
              <p className="text-sm text-gray-500">None listed.</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {project.materials.map((m) => (
                  <li key={m.id} className="flex justify-between">
                    <span>{m.name}</span>
                    <span className="text-gray-500">{m.quantity}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <h2 className="font-semibold">Tools</h2>
          </CardHeader>
          <CardContent>
            {project.tools.length === 0 ? (
              <p className="text-sm text-gray-500">None listed.</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {project.tools.map((t) => (
                  <li key={t.id}>{t.name}</li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-semibold">Steps</h2>
        </CardHeader>
        <CardContent>
          {project.steps.length === 0 ? (
            <p className="text-sm text-gray-500">No steps provided.</p>
          ) : (
            <ol className="space-y-4">
              {project.steps.map((s) => (
                <li key={s.id} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                    {s.order}
                  </span>
                  <div className="space-y-1">
                    <p className="text-gray-700">{s.description}</p>
                    {s.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.imageUrl} alt="" className="rounded-md" />
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center gap-3">
        <Button variant={liked ? "secondary" : "primary"} onClick={toggleLike}>
          {liked ? "Unlike" : "Like"} · {likes}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-semibold">Comments ({project.comments.length})</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={submitComment} className="flex gap-2">
            <input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <Button type="submit">Post</Button>
          </form>
          <div className="space-y-3">
            {project.comments.map((c) => (
              <div key={c.id} className="border-b border-gray-100 pb-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{c.user.name}</span>
                  <span className="text-gray-400">{formatDate(c.createdAt)}</span>
                </div>
                <p className="text-sm text-gray-700">{c.content}</p>
              </div>
            ))}
            {project.comments.length === 0 && (
              <p className="text-sm text-gray-500">No comments yet.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
export default function ProjectDetailPageWrapper() {
  return (
    <Suspense fallback={<p className="text-gray-500">Loading...</p>}>
      <ProjectDetailPage />
    </Suspense>
  );
}
