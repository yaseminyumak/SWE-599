"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { ProjectForm, ProjectFormValues } from "@/components/project/ProjectForm";
import { getUiError } from "@/lib/ui-errors";

export default function NewProjectPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [loading, user, router]);

  if (loading || !user) return <p className="text-foreground/60">Yükleniyor...</p>;

  const create = async (values: ProjectFormValues, status: "DRAFT" | "PUBLISHED") => {
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, status }),
    }).catch((err) => {
      console.error(err);
      throw new Error("Bağlantı kurulamadı. Lütfen tekrar deneyin.");
    });
    const data = await res.json();
    if (!res.ok) throw new Error(getUiError(data.error, "Proje oluşturulamadı. Lütfen tekrar deneyin."));
    router.push(`/projects/${data.project.id}`);
  };

  const submit = (values: ProjectFormValues) => create(values, "PUBLISHED");
  const saveDraft = (values: ProjectFormValues) => create(values, "DRAFT");

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 font-serif text-3xl text-foreground">Yeni Proje Oluştur</h1>
      <ProjectForm onSubmit={submit} onSaveDraft={saveDraft} submitLabel="Yayınla" />
    </div>
  );
}