"use client";


import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Bookmark, LoaderCircle } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { formatDate, getCategoryLabel } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { getUiError } from "@/lib/ui-errors";

type Project = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  mediaUrls: string;
  author: { id: string; name: string; avatarUrl?: string | null; bio?: string | null };
  estimatedDuration: number | null;
  difficulty: string | null;
  materials: { id: string; name: string; quantity: string; unit: string | null }[];
  tools: { id: string; name: string }[];
  steps: { id: string; order: number; title: string | null; description: string; imageUrl?: string | null }[];
  comments: {
    id: string;
    content: string;
    createdAt: string;
    user: { id: string; name: string; avatarUrl?: string | null };
  }[];
  _count: { likes: number; comments: number };
  likedByMe: boolean;
  savedByMe: boolean;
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
  const [saved, setSaved] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [confirmUnpublishOpen, setConfirmUnpublishOpen] = useState(false);
  const [statusActionLoading, setStatusActionLoading] = useState<"PUBLISH" | "UNPUBLISH" | null>(null);

  const load = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch(`/api/projects/${id}`);
      if (res.status === 404) {
        setProject(null);
        return;
      }
      if (!res.ok) throw new Error(`Project request failed: ${res.status}`);
      const data = await res.json();
      setProject(data.project);
      setLikes(data.project._count.likes);
      setLiked(data.project.likedByMe);
      setSaved(Boolean(data.project.savedByMe));
    } catch (err) {
      console.error(err);
      setLoadError("Proje yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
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
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/projects/${id}/like`, { method: "POST" });
      if (!res.ok) throw new Error(`Like request failed: ${res.status}`);
      const data = await res.json();
      setLiked(data.liked);
      setLikes(data.count);
    } catch (err) {
      console.error(err);
      setActionError("Beğeni güncellenemedi. Lütfen tekrar deneyin.");
    } finally {
      setActionLoading(false);
    }
  };

  const toggleSave = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setSaveLoading(true);
    setActionError(null);
    const nextSaved = !saved;
    try {
      const res = await fetch(`/api/projects/${id}/save`, {
        method: nextSaved ? "PUT" : "DELETE",
      });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data: unknown = await res.json().catch(() => null);
      if (
        !res.ok ||
        !data ||
        typeof data !== "object" ||
        !("saved" in data) ||
        typeof data.saved !== "boolean"
      ) {
        throw new Error(`Save request failed: ${res.status}`);
      }
      const confirmedSaved = data.saved;
      setSaved(confirmedSaved);
      setProject((current) =>
        current ? { ...current, savedByMe: confirmedSaved } : current
      );
      setSaveStatus(
        confirmedSaved ? "Proje kaydedildi." : "Proje kaydedilenlerden çıkarıldı."
      );
    } catch (err) {
      console.error(err);
      setActionError("Kaydetme durumu güncellenemedi. Lütfen tekrar deneyin.");
    } finally {
      setSaveLoading(false);
    }
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }
    if (!comment.trim()) {
      setActionError("Yorumunu yazdıktan sonra gönderebilirsin.");
      return;
    }
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/projects/${id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: comment }),
      });
      if (!res.ok) throw new Error(`Comment request failed: ${res.status}`);
      setComment("");
      await load();
    } catch (err) {
      console.error(err);
      setActionError("Yorum gönderilemedi. Lütfen tekrar deneyin.");
    } finally {
      setActionLoading(false);
    }
  };

  const publishProject = async () => {
    setStatusActionLoading("PUBLISH");
    setActionError(null);
    setStatusFeedback(null);
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PUBLISHED" }),
      });
      const data: { project?: { status: string }; error?: unknown } = await res.json().catch(() => ({}));
      if (!res.ok) {
        setActionError(
          getUiError(data.error, "Proje yayınlanamadı. Eksik alanları düzenleyip tekrar deneyin.")
        );
        return;
      }
      setProject((current) =>
        current ? { ...current, status: data.project?.status ?? "PUBLISHED" } : current
      );
      setStatusFeedback("Proje yayınlandı.");
    } catch (err) {
      console.error(err);
      setActionError("Proje yayınlanamadı. Lütfen tekrar deneyin.");
    } finally {
      setStatusActionLoading(null);
    }
  };

  const unpublishProject = async () => {
    setStatusActionLoading("UNPUBLISH");
    setActionError(null);
    setStatusFeedback(null);
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "DRAFT" }),
      });
      const data: { project?: { status: string }; error?: unknown } = await res.json().catch(() => ({}));
      if (!res.ok) {
        setConfirmUnpublishOpen(false);
        setActionError(getUiError(data.error, "Proje yayından kaldırılamadı. Lütfen tekrar deneyin."));
        return;
      }
      setConfirmUnpublishOpen(false);
      setProject((current) =>
        current ? { ...current, status: data.project?.status ?? "DRAFT" } : current
      );
      setStatusFeedback("Proje yayından kaldırıldı ve taslak durumuna alındı.");
    } catch (err) {
      console.error(err);
      setConfirmUnpublishOpen(false);
      setActionError("Proje yayından kaldırılamadı. Lütfen tekrar deneyin.");
    } finally {
      setStatusActionLoading(null);
    }
  };

  const deleteProject = async () => {
    if (!confirm("Bu projeyi silmek istiyor musunuz?")) return;
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Delete request failed: ${res.status}`);
      router.push("/");
    } catch (err) {
      console.error(err);
      setActionError("Proje silinemedi. Lütfen tekrar deneyin.");
      setActionLoading(false);
    }
  };

  const deleteComment = async (commentId: string) => {
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/projects/${commentId}/comments`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Delete comment request failed: ${res.status}`);
      await load();
    } catch (err) {
      console.error(err);
      setActionError("Yorum silinemedi. Lütfen tekrar deneyin.");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <p className="text-foreground/60">Yükleniyor...</p>;
  if (loadError) return <div role="alert"><p>{loadError}</p><Button className="mt-4" onClick={load}>Tekrar Dene</Button></div>;
  if (!project) return <p className="text-foreground/60">Bulunamadı.</p>;

  let media: string[] = [];
  try {
    media = JSON.parse(project.mediaUrls || "[]");
  } catch {
    media = [];
  }

  const isAuthor = user?.id === project.author.id;
  const difficultyLabels: Record<string, string> = { easy: "Kolay", medium: "Orta", hard: "Zor" };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-medium uppercase tracking-wider text-foreground/70">{getCategoryLabel(project.category)} · {formatDate(project.createdAt)}</p>
            {project.status === "DRAFT" && (
              <Badge className="bg-blush text-foreground" data-testid="project-status-badge">
                Taslak
              </Badge>
            )}
          </div>
          <h1 className="mt-3 font-serif text-4xl text-foreground">{project.title}</h1>
          <Link href={`/profile/${project.author.id}`} className="mt-4 inline-flex items-center gap-2 text-sm font-medium hover:underline">
            <Avatar name={project.author.name} src={project.author.avatarUrl} /> {project.author.name}
          </Link>
        </div>
        {isAuthor && (
          <div className="flex flex-wrap gap-2">
            {project.status === "DRAFT" ? (
              <Button
                size="sm"
                disabled={actionLoading || statusActionLoading !== null}
                aria-busy={statusActionLoading === "PUBLISH"}
                onClick={() => void publishProject()}
              >
                {statusActionLoading === "PUBLISH" ? "Yayınlanıyor..." : "Yayınla"}
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                className="border-red-300 text-red-700 hover:bg-red-50"
                disabled={actionLoading || statusActionLoading !== null}
                onClick={() => setConfirmUnpublishOpen(true)}
              >
                Yayından kaldır
              </Button>
            )}
            <Link href={`/projects/${id}/edit`}>
              <Button variant="secondary" size="sm">
                Düzenle
              </Button>
            </Link>
            <Button variant="danger" size="sm" disabled={actionLoading || statusActionLoading !== null} onClick={deleteProject}>
              Sil
            </Button>
          </div>
        )}
      </div>

      {statusFeedback && (
        <p role="status" className="rounded-md border border-border bg-blush/50 px-4 py-2 text-sm text-foreground">
          {statusFeedback}
        </p>
      )}
      {actionError && <p role="alert" className="text-sm text-red-700">{actionError}</p>}

      {(project.estimatedDuration !== null || (project.difficulty && difficultyLabels[project.difficulty])) && (
        <div className="flex flex-wrap gap-4 text-sm text-foreground/70">
          {project.estimatedDuration !== null && <span>Tahmini süre: {project.estimatedDuration} dakika</span>}
          {project.difficulty && difficultyLabels[project.difficulty] && <span>Zorluk: {difficultyLabels[project.difficulty]}</span>}
        </div>
      )}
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
          <p className="whitespace-pre-wrap text-foreground/80">{project.description}</p>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="font-serif text-foreground">Malzemeler</h2>
          </CardHeader>
          <CardContent>
            {project.materials.length === 0 ? (
              <p className="text-sm text-foreground/60">Listelenmemiş.</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {project.materials.map((m) => (
                  <li key={m.id} className="flex justify-between">
                    <span>{m.name}</span>
                    <span className="text-foreground/60">{m.quantity}{m.unit ? ` ${m.unit}` : ""}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <h2 className="font-serif text-foreground">Araçlar</h2>
          </CardHeader>
          <CardContent>
            {project.tools.length === 0 ? (
              <p className="text-sm text-foreground/60">Listelenmemiş.</p>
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
          <h2 className="font-serif text-foreground">Adım Adım Yapılışı</h2>
        </CardHeader>
        <CardContent>
          {project.steps.length === 0 ? (
            <p className="text-sm text-foreground/60">Henüz adım eklenmemiş.</p>
          ) : (
            <ol className="space-y-4">
              {project.steps.map((s) => (
                <li key={s.id} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/20 text-sm font-semibold text-foreground">
                    {s.order}
                  </span>
                  <div className="space-y-1">
                    {s.title && <h3 className="font-medium text-foreground">{s.title}</h3>}
                    <p className="text-foreground/80">{s.description}</p>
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

      {project.status === "DRAFT" ? (
        <p className="rounded-md border border-dashed border-border bg-blush/40 p-4 text-sm text-foreground/75">
          Bu proje şu anda taslak durumunda ve yalnızca size görünür. Yayınlandığında diğer kullanıcılar beğenebilir, kaydedebilir ve yorum yapabilir.
        </p>
      ) : (
        <>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant={liked ? "secondary" : "primary"} aria-pressed={liked} disabled={actionLoading} onClick={toggleLike} className="min-h-11">
          {liked ? "Beğenmekten vazgeç" : "Beğen"} · {likes}
        </Button>
        <Button
          type="button"
          variant="secondary"
          aria-pressed={saved}
          aria-busy={saveLoading}
          disabled={saveLoading}
          onClick={toggleSave}
          data-testid="save-project-button"
          className={`min-h-11 min-w-[140px] gap-2 ${saved ? "border-primary bg-blush hover:bg-primary/25" : ""}`}
        >
          {saveLoading ? (
            <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <Bookmark size={16} className={saved ? "fill-current" : undefined} aria-hidden="true" />
          )}
          <span>{saveLoading ? "Güncelleniyor..." : saved ? "Kaydedildi" : "Kaydet"}</span>
        </Button>
      </div>
      <p role="status" className="sr-only">
        {saveLoading ? "Kaydetme durumu güncelleniyor." : saveStatus}
      </p>

      <Card>
        <CardHeader>
          <h2 className="font-serif text-foreground">Yorumlar ({project.comments.length})</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={submitComment} className="flex items-start gap-2">
            <div className="flex-1">
            <input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              aria-label="Yorumun"
              aria-describedby="comment-counter"
              placeholder="Yorum ekle..."
              maxLength={500}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <p id="comment-counter" className="mt-1 text-right text-xs text-foreground/60">
              {comment.length}/500
            </p>
            </div>
            <Button type="submit" disabled={actionLoading}>Yorum Yap</Button>
          </form>
          <div className="space-y-3">
            {project.comments.map((c) => (
              <div key={c.id} className="border-b border-border pb-2">
                <div className="flex items-center justify-between text-sm">
                  <Link href={`/profile/${c.user.id}`} className="font-medium hover:underline">{c.user.name}</Link>
                  <div className="flex items-center gap-2">
                    <span className="text-foreground/60">{formatDate(c.createdAt)}</span>
                    {user?.id === c.user.id && (
                      <Button size="sm" variant="secondary" onClick={() => deleteComment(c.id)} disabled={actionLoading}>
                        Sil
                      </Button>
                    )}
                  </div>
                </div>
                <p className="text-sm text-foreground/80">{c.content}</p>
              </div>
            ))}
            {project.comments.length === 0 && (
              <p className="text-sm text-foreground/60">Henüz yorum yok.</p>
            )}
          </div>
        </CardContent>
      </Card>
        </>
      )}
      <ConfirmDialog
        open={confirmUnpublishOpen}
        title="Projeyi yayından kaldırmak istiyor musunuz?"
        description="Bu proje taslak durumuna alınacak; keşfet sayfasında ve herkese açık profilinizde artık görünmeyecek."
        confirmLabel="Yayından kaldır"
        confirmLoadingLabel="Kaldırılıyor..."
        loading={statusActionLoading === "UNPUBLISH"}
        onConfirm={() => void unpublishProject()}
        onCancel={() => setConfirmUnpublishOpen(false)}
      />
    </div>
  );
}
export default function ProjectDetailPageWrapper() {
  return (
    <Suspense fallback={<p className="text-foreground/60">Yükleniyor...</p>}>
      <ProjectDetailPage />
    </Suspense>
  );
}
