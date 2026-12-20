"use client";


import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { ProjectForm, ProjectFormValues } from "@/components/project/ProjectForm";
import { getUiError } from "@/lib/ui-errors";
import type { ProjectStatus } from "@/lib/validators";
import { Button } from "@/components/ui/Button";

function EditProjectPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [initial, setInitial] = useState<Partial<ProjectFormValues> | null>(null);
  const [loading, setLoading] = useState(true);
  const [projectStatus, setProjectStatus] = useState<ProjectStatus>("PUBLISHED");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setLoadError(null);
      setInitial(null);
      try {
        const response = await fetch(`/api/projects/${id}`, { signal: controller.signal });
        if (response.status === 404) {
          router.push(`/projects/${id}`);
          return;
        }
        if (!response.ok) throw new Error(`Project request failed: ${response.status}`);
        const data = await response.json();
        const p = data.project;
        if (!p || !p.author || typeof p.author.id !== "string") {
          throw new Error("Invalid project response");
        }
        if (p.author.id !== user.id) {
          router.push(`/projects/${id}`);
          return;
        }
        const media: unknown = JSON.parse(p.mediaUrls);
        if (!Array.isArray(media) || !media.every((url) => typeof url === "string")) {
          throw new Error("Invalid project media");
        }
        if (controller.signal.aborted) return;
        setInitial({
          title: p.title,
          description: p.description,
          category: p.category,
          mediaUrls: media,
          estimatedDuration: p.estimatedDuration,
          difficulty: p.difficulty,
          materials: p.materials.map((m: { name: string; quantity: string; unit: string | null }) => ({
            name: m.name,
            quantity: m.quantity,
            unit: m.unit ?? "",
          })),
          tools: p.tools.map((t: { name: string }) => ({ name: t.name })),
          steps: p.steps.map((s: { order: number; title: string | null; description: string; imageUrl?: string | null }) => ({
            order: s.order,
            title: s.title ?? "",
            description: s.description,
            imageUrl: s.imageUrl ?? "",
          })),
        });
        setProjectStatus(p.status === "DRAFT" ? "DRAFT" : "PUBLISHED");
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Unable to load project for editing", error);
          setLoadError("Proje düzenlemek için yüklenemedi. Lütfen tekrar dene.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [authLoading, user, id, router, retry]);

  if (authLoading || !user || loading) return <p className="text-foreground/60">Yükleniyor...</p>;
  if (loadError) return <div role="alert"><p>{loadError}</p><Button className="mt-4" onClick={() => setRetry((value) => value + 1)}>Tekrar Dene</Button></div>;
  if (!initial) return <p className="text-foreground/60">Yükleniyor...</p>;

  const submit = async (values: ProjectFormValues, targetStatus: ProjectStatus) => {
    const res = await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, status: targetStatus }),
    }).catch((err) => {
      console.error(err);
      throw new Error("Bağlantı kurulamadı. Lütfen tekrar deneyin.");
    });
    const data = await res.json();
    if (!res.ok) throw new Error(getUiError(data.error, "Proje güncellenemedi. Lütfen tekrar deneyin."));
    router.push(`/projects/${id}`);
  };

  const unpublish = async () => {
    const res = await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "DRAFT" }),
    }).catch((err) => {
      console.error(err);
      throw new Error("Bağlantı kurulamadı. Lütfen tekrar deneyin.");
    });
    const data = await res.json();
    if (!res.ok) throw new Error(getUiError(data.error, "Proje yayından kaldırılamadı. Lütfen tekrar deneyin."));
    router.push(`/projects/${id}`);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 font-serif text-2xl text-foreground">Projeyi Düzenle</h1>
      <ProjectForm
        initial={initial}
        onSubmit={submit}
        onUnpublish={projectStatus === "PUBLISHED" ? unpublish : undefined}
        submitLabel={projectStatus === "PUBLISHED" ? "Değişiklikleri Kaydet" : "Yayınla"}
        projectStatus={projectStatus}
      />
    </div>
  );
}

export default function EditProjectPageWrapper() {
  return (
    <Suspense fallback={<p className="text-foreground/60">Yükleniyor...</p>}>
      <EditProjectPage />
    </Suspense>
  );
}
