"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Input";
import { CATEGORIES, getCategoryLabel } from "@/lib/utils";
import { IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from "@/lib/uploads";
import { uploadImage } from "@/lib/upload-image";
import type { Difficulty, ProjectStatus } from "@/lib/validators";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

type Material = { name: string; quantity: string; unit: string };
type Tool = { name: string };
type Step = { order: number; title: string; description: string; imageUrl: string };
type PendingImage = { id: string; file: File; previewUrl: string };
type FormStep = Step & { pendingImage: PendingImage | null };

const DIFFICULTY_OPTIONS: ReadonlyArray<{ value: Difficulty | ""; label: string }> = [
  { value: "", label: "Seçilmedi" },
  { value: "easy", label: "Kolay" },
  { value: "medium", label: "Orta" },
  { value: "hard", label: "Zor" },
];

function OptionPicker<T extends string>({
  id,
  label,
  options,
  value,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  disabled: boolean;
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);

  const close = () => {
    if (detailsRef.current) detailsRef.current.open = false;
  };

  useEffect(() => {
    if (disabled && detailsRef.current) detailsRef.current.open = false;
  }, [disabled]);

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
      <span id={`${id}-label`} className="text-sm font-medium text-foreground">{label}</span>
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
          id={id}
          aria-labelledby={`${id}-label ${id}-value`}
          aria-disabled={disabled}
          tabIndex={disabled ? -1 : undefined}
          onClick={(event) => {
            if (disabled) event.preventDefault();
          }}
          className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground transition-colors hover:border-primary aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&::-webkit-details-marker]:hidden"
        >
          <span id={`${id}-value`}>{options.find((option) => option.value === value)?.label ?? value}</span>
          <ChevronDown size={18} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <fieldset className="absolute z-20 mt-2 max-h-80 w-full space-y-1 overflow-y-auto rounded-md border border-border bg-surface p-2 shadow-lg">
          <legend className="sr-only">{label} seç</legend>
          {options.map((option) => (
            <label
              key={option.value}
              className="block cursor-pointer"
              onClick={(event) => {
                if (disabled) {
                  event.preventDefault();
                  return;
                }
                if (event.target instanceof HTMLInputElement) return;
                event.preventDefault();
                onChange(option.value);
                close();
                summaryRef.current?.focus();
              }}
            >
              <input
                type="radio"
                name={id}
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

export type ProjectFormValues = {
  title: string;
  description: string;
  category: string;
  mediaUrls: string[];
  materials: Material[];
  tools: Tool[];
  steps: Step[];
  estimatedDuration: number | null;
  difficulty: Difficulty | null;
};

export function ProjectForm({
  initial,
  onSubmit,
  onUnpublish,
  submitLabel,
  projectStatus = "DRAFT",
}: {
  initial?: Partial<ProjectFormValues>;
  onSubmit: (values: ProjectFormValues, targetStatus: ProjectStatus) => Promise<void>;
  onUnpublish?: () => Promise<void>;
  submitLabel: string;
  projectStatus?: ProjectStatus;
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
  const [estimatedDuration, setEstimatedDuration] = useState(initial?.estimatedDuration?.toString() ?? "");
  const [difficulty, setDifficulty] = useState<Difficulty | "">(initial?.difficulty ?? "");
  const [steps, setSteps] = useState<FormStep[]>(
    (initial?.steps ?? []).map((s, i) => ({
      order: s.order ?? i + 1,
      title: s.title ?? "",
      description: s.description ?? "",
      imageUrl: s.imageUrl ?? "",
      pendingImage: null,
    }))
  );
  const [error, setError] = useState<string | null>(null);
  const [submittingAction, setSubmittingAction] = useState<"DRAFT" | "PUBLISHED" | "UNPUBLISH" | null>(null);
  const [confirmUnpublishOpen, setConfirmUnpublishOpen] = useState(false);
  const loading = submittingAction !== null;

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

  const addMaterial = () => setMaterials([...materials, { name: "", quantity: "", unit: "" }]);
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
    setSteps([...steps, { order: steps.length + 1, title: "", description: "", imageUrl: "", pendingImage: null }]);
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

  const handleSubmit = async (targetStatus: ProjectStatus) => {
    setError(null);
    const requiresPublishFields = targetStatus === "PUBLISHED";
    if (title.trim().length < 3 || description.trim().length < 10) {
      setError("Başlık en az 3, açıklama en az 10 karakter olmalı.");
      return;
    }
    if (requiresPublishFields && mediaUrls.length + pendingImages.length === 0) {
      setError("Yayınlamak için en az bir kapak görseli ekle.");
      return;
    }
    if ((requiresPublishFields && materials.length === 0) ||
        materials.some((material) => !material.name.trim() || !material.quantity.trim())) {
      setError(
        requiresPublishFields
          ? "En az bir malzeme ekle; malzeme adını ve miktarını doldur."
          : "Eklediğin malzemelerin adını ve miktarını doldur veya boş malzemeleri kaldır."
      );
      return;
    }
    if (tools.some((tool) => !tool.name.trim())) {
      setError("Eklediğin araçların adlarını doldur veya boş araçları kaldır.");
      return;
    }
    if (steps.some((step) => !step.description.trim())) {
      setError("Eklediğin adımların açıklamalarını doldur veya boş adımları kaldır.");
      return;
    }
    const duration = estimatedDuration === "" ? null : Number(estimatedDuration);
    if (duration !== null && (!Number.isInteger(duration) || duration <= 0 || duration > 2147483647)) {
      setError("Tahmini süre pozitif tam dakika olmalı.");
      return;
    }
    setSubmittingAction(targetStatus);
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
        let imageUrl = step.imageUrl;
        if (step.pendingImage) {
          imageUrl = await uploadImage(step.pendingImage.file);
          releasePreview(step.pendingImage);
          const uploadedUrl = imageUrl;
          setSteps((current) => current.map((item, i) => i === index
            ? { ...item, imageUrl: uploadedUrl, pendingImage: null }
            : item));
        }
        savedSteps.push({ order: savedSteps.length + 1, title: step.title, description: step.description, imageUrl });
      }
      const values: ProjectFormValues = {
        title,
        description,
        category,
        mediaUrls: savedMediaUrls,
        materials,
        tools,
        steps: savedSteps,
        estimatedDuration: duration,
        difficulty: difficulty || null,
      };
      await onSubmit(values, targetStatus);
    } catch (err) {
      setError(err instanceof Error ? err.message : "İşlem tamamlanamadı.");
    } finally {
      setSubmittingAction(null);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleSubmit("PUBLISHED");
  };

  const handleConfirmUnpublish = async () => {
    if (!onUnpublish) return;
    setError(null);
    setSubmittingAction("UNPUBLISH");
    try {
      await onUnpublish();
      setConfirmUnpublishOpen(false);
    } catch (err) {
      setConfirmUnpublishOpen(false);
      setError(err instanceof Error ? err.message : "Proje yayından kaldırılamadı.");
    } finally {
      setSubmittingAction(null);
    }
  };

  return (
    <form onSubmit={submit}>
      <fieldset disabled={loading} className="space-y-6">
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
      <OptionPicker
        id="project-category"
        label="Kategori"
        options={CATEGORIES.some((item) => item.value === category)
          ? CATEGORIES
          : [{ value: category, label: getCategoryLabel(category) }, ...CATEGORIES]}
        value={category}
        onChange={setCategory}
        disabled={loading}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="project-duration" className="text-sm font-medium text-foreground">Tahmini süre (dakika, isteğe bağlı)</label>
          <Input id="project-duration" type="number" min={1} max={2147483647} step={1} value={estimatedDuration} onChange={(e) => setEstimatedDuration(e.target.value)} />
        </div>
        <OptionPicker
          id="project-difficulty"
          label="Zorluk seviyesi (isteğe bağlı)"
          options={DIFFICULTY_OPTIONS}
          value={difficulty}
          onChange={setDifficulty}
          disabled={loading}
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="project-images" className="text-sm font-medium text-foreground">Proje görselleri</label>
        <p className="text-xs text-foreground/70">İlk görsel kapak olur. JPEG, PNG veya WebP görselleri en fazla 10 MB olabilir.</p>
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
          <div key={i} className="flex flex-wrap gap-2">
            <Input
              className="min-w-0 flex-1 basis-28"
              placeholder="Ad"
              aria-label={`Malzeme ${i + 1} adı`}
              value={m.name}
              onChange={(e) => updateMaterial(i, "name", e.target.value)}
            />
            <Input
              className="min-w-0 flex-1 basis-28"
              placeholder="Miktar"
              aria-label={`Malzeme ${i + 1} miktarı`}
              value={m.quantity}
              onChange={(e) => updateMaterial(i, "quantity", e.target.value)}
            />
            <Input
              className="min-w-0 flex-1 basis-28"
              placeholder="Birim (isteğe bağlı)"
              aria-label={`Malzeme ${i + 1} birimi`}
              value={m.unit}
              onChange={(e) => updateMaterial(i, "unit", e.target.value)}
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
            <Input
              placeholder="Adım başlığı (isteğe bağlı)"
              aria-label={`${i + 1}. adım başlığı`}
              value={s.title}
              onChange={(e) => updateStep(i, "title", e.target.value)}
            />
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

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={loading} aria-busy={submittingAction === "PUBLISHED"}>
          {submittingAction === "PUBLISHED"
            ? projectStatus === "PUBLISHED"
              ? "Kaydediliyor..."
              : "Yayınlanıyor..."
            : submitLabel}
        </Button>
        {projectStatus !== "PUBLISHED" && (
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            aria-busy={submittingAction === "DRAFT"}
            onClick={() => void handleSubmit("DRAFT")}
          >
            {submittingAction === "DRAFT" ? "Taslak kaydediliyor..." : "Taslak olarak kaydet"}
          </Button>
        )}
        {projectStatus === "PUBLISHED" && onUnpublish && (
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            className="border-red-300 text-red-700 hover:bg-red-50"
            onClick={() => setConfirmUnpublishOpen(true)}
          >
            Yayından kaldır
          </Button>
        )}
        <Button type="button" variant="ghost" disabled={loading} onClick={() => router.back()}>
          İptal
        </Button>
      </div>
      </fieldset>
      <ConfirmDialog
        open={confirmUnpublishOpen}
        title="Projeyi yayından kaldırmak istiyor musunuz?"
        description="Bu proje taslak durumuna alınacak; keşfet sayfasında ve herkese açık profilinizde artık görünmeyecek."
        confirmLabel="Yayından kaldır"
        confirmLoadingLabel="Kaldırılıyor..."
        loading={submittingAction === "UNPUBLISH"}
        onConfirm={() => void handleConfirmUnpublish()}
        onCancel={() => setConfirmUnpublishOpen(false)}
      />
    </form>
  );
}
