"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Input";
import { CATEGORIES, getCategoryLabel } from "@/lib/utils";
import { IMAGE_MIME_TYPES, MAX_IMAGE_BYTES, UPLOAD_URL_PATTERN } from "@/lib/uploads";

type Material = { name: string; quantity: string };
type Tool = { name: string };
type Step = { order: number; description: string; imageUrl: string };
type PendingImage = { id: string; file: File; previewUrl: string };
type FormStep = Step & { pendingImage: PendingImage | null };

function CategoryPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);
  const options = CATEGORIES.some((category) => category.value === value)
    ? CATEGORIES
    : [{ value, label: getCategoryLabel(value) }, ...CATEGORIES];

  const close = () => {
    if (detailsRef.current) detailsRef.current.open = false;
  };

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !detailsRef.current?.contains(event.target)) {
        close();
      }
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  return (
    <div className="space-y-2">
      <span id="project-category-label" className="text-sm font-medium text-foreground">Kategori</span>
      <details
        ref={detailsRef}
        className="group relative"
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && event.currentTarget.open) {
            event.preventDefault();
            close();
            summaryRef.current?.focus();
          }
        }}
      >
        <summary
          ref={summaryRef}
          id="project-category"
          aria-labelledby="project-category-label project-category-value"
          className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground transition-colors hover:border-primary [&::-webkit-details-marker]:hidden"
        >
          <span id="project-category-value">{getCategoryLabel(value)}</span>
          <ChevronDown size={18} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <fieldset className="absolute z-20 mt-2 max-h-80 w-full space-y-1 overflow-y-auto rounded-md border border-border bg-surface p-2 shadow-lg">
          <legend className="sr-only">Kategori seç</legend>
          {options.map((option) => (
            <label
              key={option.value}
              className="block cursor-pointer"
              onClick={(event) => {
                if (event.target instanceof HTMLInputElement) return;
                event.preventDefault();
                onChange(option.value);
                close();
                summaryRef.current?.focus();
              }}
            >
              <input
                type="radio"
                name="project-category"
                value={option.value}
                checked={value === option.value}
                onChange={() => onChange(option.value)}
                onClick={(event) => {
                  if (event.detail > 0) {
                    close();
                    summaryRef.current?.focus();
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === " " || event.key === "Enter") {
                    event.preventDefault();
                    onChange(option.value);
                    close();
                    summaryRef.current?.focus();
                  }
                }}
                className="peer sr-only"
              />
              <span className="flex items-center justify-between gap-3 rounded-md px-3 py-2 text-sm text-foreground transition-colors hover:bg-blush peer-checked:bg-primary peer-checked:text-[#4c292f] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[-2px] peer-focus-visible:outline-foreground">
                {option.label}
                {value === option.value && <Check size={16} aria-hidden="true" className="shrink-0" />}
              </span>
            </label>
          ))}
        </fieldset>
      </details>
    </div>
  );
}

function ImageFileInput({
  id,
  label,
  multiple = false,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  multiple?: boolean;
  disabled: boolean;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
}) {
  return (
    <div>
      <input id={id} type="file" aria-label={label} accept={IMAGE_MIME_TYPES.join(",")} multiple={multiple} disabled={disabled} onChange={onChange} className="peer sr-only" />
      <label htmlFor={id} className="inline-flex cursor-pointer items-center justify-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-background peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-disabled:pointer-events-none peer-disabled:opacity-50">
        Dosya seç
      </label>
    </div>
  );
}

async function uploadImage(file: File): Promise<string> {
  let response: Response;
  try {
    response = await fetch("/api/uploads", {
      method: "POST",
      headers: { "Content-Type": file.type },
      body: file,
    });
  } catch (error) {
    console.error("Image upload request failed", error);
    throw new Error("Görsel yüklenemedi. Bağlantını kontrol edip tekrar dene.");
  }
  if (!response.ok) {
    if (response.status === 401) throw new Error("Görsel yüklemek için giriş yapmalısın.");
    if (response.status === 413) throw new Error("Her görsel en fazla 10 MB olabilir.");
    if (response.status === 400 || response.status === 415) {
      throw new Error("Görsel geçersiz. JPEG, PNG veya WebP dosyası seç.");
    }
    console.error("Image upload failed", response.status);
    throw new Error("Görsel yüklenemedi. Lütfen tekrar dene.");
  }
  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !("url" in data) ||
      typeof data.url !== "string" || !UPLOAD_URL_PATTERN.test(data.url)) {
    throw new Error("Görsel yükleme yanıtı geçersiz. Lütfen tekrar dene.");
  }
  return data.url;
}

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
  const [mediaUrls, setMediaUrls] = useState(initial?.mediaUrls ?? []);
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const previewUrls = useRef(new Set<string>());
  const [materials, setMaterials] = useState<Material[]>(initial?.materials ?? []);
  const [tools, setTools] = useState<Tool[]>(initial?.tools ?? []);
  const [steps, setSteps] = useState<FormStep[]>(
    (initial?.steps ?? []).map((s, i) => ({
      order: s.order ?? i + 1,
      description: s.description ?? "",
      imageUrl: s.imageUrl ?? "",
      pendingImage: null,
    }))
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const urls = previewUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const validateImages = (files: File[]) => {
    if (files.some((file) => !IMAGE_MIME_TYPES.some((type) => type === file.type))) {
      setError("Yalnızca JPEG, PNG veya WebP görselleri seçebilirsin.");
      return false;
    }
    if (files.some((file) => file.size > MAX_IMAGE_BYTES || file.size === 0)) {
      setError("Her görsel en fazla 10 MB olmalı ve boş olmamalı.");
      return false;
    }
    setError(null);
    return true;
  };

  const createPendingImage = (file: File): PendingImage => {
    const previewUrl = URL.createObjectURL(file);
    previewUrls.current.add(previewUrl);
    return { id: crypto.randomUUID(), file, previewUrl };
  };

  const releasePreview = (image: PendingImage) => {
    URL.revokeObjectURL(image.previewUrl);
    previewUrls.current.delete(image.previewUrl);
  };

  const selectImages = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length || !validateImages(files)) return;
    const selected = files.map(createPendingImage);
    setPendingImages((current) => [...current, ...selected]);
  };

  const removePendingImage = (image: PendingImage) => {
    releasePreview(image);
    setPendingImages((current) => current.filter((item) => item.id !== image.id));
  };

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
    setSteps([...steps, { order: steps.length + 1, description: "", imageUrl: "", pendingImage: null }]);
  const updateStep = (i: number, field: keyof Step, val: string | number) => {
    const next = [...steps];
    next[i] = { ...next[i], [field]: val };
    setSteps(next);
  };
  const removeStep = (i: number) => {
    if (steps[i].pendingImage) releasePreview(steps[i].pendingImage);
    setSteps(steps.filter((_, idx) => idx !== i).map((s, i) => ({ ...s, order: i + 1 })));
  };

  const selectStepImage = (event: React.ChangeEvent<HTMLInputElement>, i: number) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !validateImages([file])) return;
    if (steps[i].pendingImage) releasePreview(steps[i].pendingImage);
    const pendingImage = createPendingImage(file);
    setSteps((current) => current.map((step, index) => index === i ? { ...step, pendingImage } : step));
  };

  const removeStepImage = (i: number) => {
    const image = steps[i].pendingImage;
    if (image) releasePreview(image);
    setSteps((current) => current.map((step, index) => index === i
      ? { ...step, pendingImage: null, imageUrl: image ? step.imageUrl : "" }
      : step));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const savedMediaUrls = [...mediaUrls];
    try {
      for (const image of pendingImages) {
        const url = await uploadImage(image.file);
        savedMediaUrls.push(url);
        setMediaUrls((current) => [...current, url]);
        removePendingImage(image);
      }
      const savedSteps: Step[] = [];
      for (const [index, step] of steps.entries()) {
        if (!step.description.trim()) continue;
        let imageUrl = step.imageUrl;
        if (step.pendingImage) {
          imageUrl = await uploadImage(step.pendingImage.file);
          releasePreview(step.pendingImage);
          const uploadedUrl = imageUrl;
          setSteps((current) => current.map((item, i) => i === index
            ? { ...item, imageUrl: uploadedUrl, pendingImage: null }
            : item));
        }
        savedSteps.push({ order: savedSteps.length + 1, description: step.description, imageUrl });
      }
      const values: ProjectFormValues = {
        title,
        description,
        category,
        mediaUrls: savedMediaUrls,
        materials: materials.filter((m) => m.name.trim()),
        tools: tools.filter((t) => t.name.trim()),
        steps: savedSteps,
      };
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
      <CategoryPicker value={category} onChange={setCategory} />
      <div className="space-y-2">
        <label htmlFor="project-images" className="text-sm font-medium text-foreground">Proje görselleri</label>
        <p className="text-xs text-foreground/70">Birden fazla JPEG, PNG veya WebP görseli seçebilirsin. Her görsel en fazla 10 MB olabilir.</p>
        <ImageFileInput id="project-images" label="Proje görselleri seç" multiple disabled={loading} onChange={selectImages} />
        {(mediaUrls.length > 0 || pendingImages.length > 0) && (
          <ul className="grid gap-3 sm:grid-cols-2">
            {mediaUrls.map((url, i) => (
              <li key={`${url}-${i}`} className="flex items-center gap-3 border border-border bg-surface p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="h-16 w-16 shrink-0 object-cover" />
                <span className="min-w-0 flex-1 text-sm">Görsel {i + 1}</span>
                <Button type="button" variant="ghost" size="sm" disabled={loading} aria-label={`${i + 1}. proje görselini kaldır`} onClick={() => setMediaUrls((current) => current.filter((_, index) => index !== i))}>✕</Button>
              </li>
            ))}
            {pendingImages.map((image) => (
              <li key={image.id} className="flex items-center gap-3 border border-border bg-surface p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.previewUrl} alt="" className="h-16 w-16 shrink-0 object-cover" />
                <span className="min-w-0 flex-1 truncate text-sm">{image.file.name}</span>
                <Button type="button" variant="ghost" size="sm" disabled={loading} aria-label={`${image.file.name} görselini kaldır`} onClick={() => removePendingImage(image)}>✕</Button>
              </li>
            ))}
          </ul>
        )}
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
          <Button type="button" variant="secondary" size="sm" disabled={loading} onClick={addStep}>
            Ekle
          </Button>
        </div>
        {steps.map((s, i) => (
          <div key={i} className="space-y-2 rounded-md border border-border bg-surface p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Adım {i + 1}</span>
              <Button type="button" variant="ghost" size="sm" disabled={loading} aria-label={`${i + 1}. adımı kaldır`} onClick={() => removeStep(i)}>
                ✕
              </Button>
            </div>
            <Textarea
              rows={2}
              placeholder="Açıklama"
              aria-label={`${i + 1}. adım açıklaması`}
              value={s.description}
              disabled={loading}
              onChange={(e) => updateStep(i, "description", e.target.value)}
            />
            <label htmlFor={`step-image-${i}`} className="text-sm text-foreground">{i + 1}. adım görseli (isteğe bağlı)</label>
            <ImageFileInput
              id={`step-image-${i}`}
              label={`${i + 1}. adım görseli seç`}
              disabled={loading}
              onChange={(e) => selectStepImage(e, i)}
            />
            {(s.pendingImage || s.imageUrl) && (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.pendingImage?.previewUrl ?? s.imageUrl} alt="" className="h-16 w-16 object-cover" />
                <span className="min-w-0 flex-1 truncate text-sm">{s.pendingImage?.file.name ?? "Adım görseli"}</span>
                <Button type="button" variant="ghost" size="sm" disabled={loading} aria-label={`${i + 1}. adım görselini kaldır`} onClick={() => removeStepImage(i)}>✕</Button>
              </div>
            )}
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
