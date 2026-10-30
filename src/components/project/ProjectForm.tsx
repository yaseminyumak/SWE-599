"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Input";
import { CATEGORIES } from "@/lib/utils";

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
  const [category, setCategory] = useState(initial?.category ?? "other");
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
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium">Title</label>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">Description</label>
        <Textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">Media URLs (one per line)</label>
        <Textarea rows={3} value={mediaText} onChange={(e) => setMediaText(e.target.value)} />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Materials</label>
          <Button type="button" variant="secondary" size="sm" onClick={addMaterial}>
            Add
          </Button>
        </div>
        {materials.map((m, i) => (
          <div key={i} className="flex gap-2">
            <Input
              placeholder="Name"
              value={m.name}
              onChange={(e) => updateMaterial(i, "name", e.target.value)}
            />
            <Input
              placeholder="Quantity"
              value={m.quantity}
              onChange={(e) => updateMaterial(i, "quantity", e.target.value)}
            />
            <Button type="button" variant="ghost" size="sm" onClick={() => removeMaterial(i)}>
              ✕
            </Button>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Tools</label>
          <Button type="button" variant="secondary" size="sm" onClick={addTool}>
            Add
          </Button>
        </div>
        {tools.map((t, i) => (
          <div key={i} className="flex gap-2">
            <Input
              placeholder="Tool name"
              value={t.name}
              onChange={(e) => updateTool(i, e.target.value)}
            />
            <Button type="button" variant="ghost" size="sm" onClick={() => removeTool(i)}>
              ✕
            </Button>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Steps</label>
          <Button type="button" variant="secondary" size="sm" onClick={addStep}>
            Add
          </Button>
        </div>
        {steps.map((s, i) => (
          <div key={i} className="space-y-2 rounded-md border border-gray-200 p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Step {i + 1}</span>
              <Button type="button" variant="ghost" size="sm" onClick={() => removeStep(i)}>
                ✕
              </Button>
            </div>
            <Textarea
              rows={2}
              placeholder="Description"
              value={s.description}
              onChange={(e) => updateStep(i, "description", e.target.value)}
            />
            <Input
              placeholder="Image URL (optional)"
              value={s.imageUrl}
              onChange={(e) => updateStep(i, "imageUrl", e.target.value)}
            />
          </div>
        ))}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : submitLabel}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
