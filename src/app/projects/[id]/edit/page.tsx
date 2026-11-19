"use client";


import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { ProjectForm, ProjectFormValues } from "@/components/project/ProjectForm";
import { getUiError } from "@/lib/ui-errors";

function EditProjectPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [initial, setInitial] = useState<Partial<ProjectFormValues> | null>(null);
  const [loading, setLoading] = useState(true);
  const [requirePublicationFields, setRequirePublicationFields] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    fetch(`/api/projects/${id}`)
      .then((r) => r.json())
      .then((data) => {
        const p = data.project;
        if (!p || p.author.id !== user.id) {
          router.push(`/projects/${id}`);
          return;
        }
        let media: string[] = [];
        try {
          media = JSON.parse(p.mediaUrls || "[]");
        } catch {
          media = [];
        }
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
        setRequirePublicationFields(p.status === "PUBLISHED");
        setLoading(false);
      });
  }, [authLoading, user, id, router]);

  if (authLoading || loading || !initial) return <p className="text-foreground/60">Yükleniyor...</p>;

  const submit = async (values: ProjectFormValues) => {
    const res = await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }).catch((err) => {
      console.error(err);
      throw new Error("Bağlantı kurulamadı. Lütfen tekrar deneyin.");
    });
    const data = await res.json();
    if (!res.ok) throw new Error(getUiError(data.error, "Proje güncellenemedi. Lütfen tekrar deneyin."));
    router.push(`/projects/${id}`);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 font-serif text-2xl text-foreground">Projeyi Düzenle</h1>
      <ProjectForm initial={initial} onSubmit={submit} submitLabel="Değişiklikleri Kaydet" requirePublicationFields={requirePublicationFields} />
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
