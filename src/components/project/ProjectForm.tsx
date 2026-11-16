"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Input";
import { CATEGORIES, getCategoryLabel } from "@/lib/utils";

type Material = { name: string; quantity: string };
type Tool = { name: string };
type Step = { order: number; description: string; imageUrl: string };

export type ProjectFormValues = {
  title: string;
  description: string;
  category: string;
  mediaUrls: string[];
  materials: Material[];
  tools: Tool[];
  steps: Step[];
};

export function ProjectForm({
  initial,
  onSubmit,
  submitLabel,
}: {
  initial?: Partial<ProjectFormValues>;
  onSubmit: (values: ProjectFormValues) => Promise<void>;
  submitLabel: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState(initial?.category ?? CATEGORIES[0].value);
  const [mediaText, setMediaText] = useState((initial?.mediaUrls ?? []).join("\n"));
  const [materials, setMaterials] = useState<Material[]>(initial?.materials ?? []);
  const [tools, setTools] = useState<Tool[]>(initial?.tools ?? []);
  const [steps, setSteps] = useState<Step[]>(
    (initial?.steps ?? []).map((s, i) => ({
      order: s.order ?? i + 1,
      description: s.description ?? "",
      imageUrl: s.imageUrl ?? "",
    }))
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const addMaterial = () => setMaterials([...materials, { name: "", quantity: "" }]);
  const updateMaterial = (i: number, field: keyof Material, val: string) => {
    const next = [...materials];
    next[i] = { ...next[i], [field]: val };
    setMaterials(next);
  };
  const removeMaterial = (i: number) => setMaterials(materials.filter((_, idx) => idx !== i));

  const addTool = () => setTools([...tools, { name: "" }]);
  const updateTool = (i: number, val: string) => {
    const next = [...tools];
    next[i] = { name: val };
    setTools(next);
  };
  const removeTool = (i: number) => setTools(tools.filter((_, idx) => idx !== i));

  const addStep = () =>
    setSteps([...steps, { order: steps.length + 1, description: "", imageUrl: "" }]);
  const updateStep = (i: number, field: keyof Step, val: string | number) => {
    const next = [...steps];
    next[i] = { ...next[i], [field]: val };
    setSteps(next);
  };
  const removeStep = (i: number) =>
    setSteps(steps.filter((_, idx) => idx !== i).map((s, i) => ({ ...s, order: i + 1 })));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const mediaUrls = mediaText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const values: ProjectFormValues = {
      title,
      description,
      category,
      mediaUrls,
      materials: materials.filter((m) => m.name.trim()),
      tools: tools.filter((t) => t.name.trim()),
      steps: steps
        .filter((s) => s.description.trim())
        .map((s, i) => ({ order: i + 1, description: s.description, imageUrl: s.imageUrl })),
    };
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "İşlem tamamlanamadı.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="project-title" className="text-sm font-medium text-foreground">Proje başlığı</label>
        <Input id="project-title" placeholder="Projene bir isim ver" value={title} onChange={(e) => setTitle(e.target.value)} minLength={3} maxLength={100} required />
      </div>
      <div className="space-y-2">
        <label htmlFor="project-description" className="text-sm font-medium text-foreground">Projenin hikâyesi</label>
        <Textarea
          id="project-description"
          rows={4}
          placeholder="Neler ürettin? Hikâyesini ve sana ilham verenleri paylaş."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          minLength={10}
          required
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="project-category" className="text-sm font-medium text-foreground">Kategori</label>
        <select
          id="project-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
        >
          {!CATEGORIES.some((c) => c.value === category) && (
            <option value={category}>{getCategoryLabel(category)}</option>
          )}
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <label htmlFor="project-media" className="text-sm font-medium text-foreground">Görsel bağlantıları</label>
        <p className="text-xs text-foreground/70">Her satıra bir görsel bağlantısı ekleyebilirsin.</p>
        <Textarea id="project-media" rows={3} placeholder="https://..." value={mediaText} onChange={(e) => setMediaText(e.target.value)} />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Malzemeler</span>
          <Button type="button" variant="secondary" size="sm" onClick={addMaterial}>
            Ekle
          </Button>
        </div>
        {materials.map((m, i) => (
          <div key={i} className="flex gap-2">
            <Input
              placeholder="Ad"
              aria-label={`Malzeme ${i + 1} adı`}
              value={m.name}
              onChange={(e) => updateMaterial(i, "name", e.target.value)}
            />
            <Input
              placeholder="Miktar"
              aria-label={`Malzeme ${i + 1} miktarı`}
              value={m.quantity}
              onChange={(e) => updateMaterial(i, "quantity", e.target.value)}
            />
            <Button type="button" variant="ghost" size="sm" aria-label={`${i + 1}. malzemeyi kaldır`} onClick={() => removeMaterial(i)}>
              ✕
            </Button>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Araçlar</span>
          <Button type="button" variant="secondary" size="sm" onClick={addTool}>
            Ekle
          </Button>
        </div>
        {tools.map((t, i) => (
          <div key={i} className="flex gap-2">
            <Input
              placeholder="Araç adı"
              aria-label={`Araç ${i + 1} adı`}
              value={t.name}
              onChange={(e) => updateTool(i, e.target.value)}
            />
            <Button type="button" variant="ghost" size="sm" aria-label={`${i + 1}. aracı kaldır`} onClick={() => removeTool(i)}>
              ✕
            </Button>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Adım adım yapılışı</span>
          <Button type="button" variant="secondary" size="sm" onClick={addStep}>
            Ekle
          </Button>
        </div>
        {steps.map((s, i) => (
          <div key={i} className="space-y-2 rounded-md border border-border bg-surface p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Adım {i + 1}</span>
              <Button type="button" variant="ghost" size="sm" aria-label={`${i + 1}. adımı kaldır`} onClick={() => removeStep(i)}>
                ✕
              </Button>
            </div>
            <Textarea
              rows={2}
              placeholder="Açıklama"
              aria-label={`${i + 1}. adım açıklaması`}
              value={s.description}
              onChange={(e) => updateStep(i, "description", e.target.value)}
            />
            <Input
              placeholder="Görsel URL (isteğe bağlı)"
              aria-label={`${i + 1}. adım görsel bağlantısı`}
              value={s.imageUrl}
              onChange={(e) => updateStep(i, "imageUrl", e.target.value)}
            />
          </div>
        ))}
      </div>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={loading}>
          {loading ? "Kaydediliyor..." : submitLabel}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          İptal
        </Button>
      </div>
    </form>
  );
}
