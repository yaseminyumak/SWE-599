import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export const CATEGORIES = [
  { value: "wood-painting-dekopaj", label: "Ahşap Boyama & Dekopaj" },
  { value: "ceramics-clay", label: "Seramik & Kil Sanatları" },
  { value: "yarn-knitting", label: "İplik & Örgü Sanatları" },
  { value: "wood-carving-carpentry", label: "Ahşap Oyma & Marangozluk" },
  { value: "paper-print", label: "Kağıt & Baskı Sanatları" },
  { value: "jewelry-accessory", label: "Takı & Aksesuar Tasarımı" },
  { value: "candle-soap-natural", label: "Mum, Sabun & Doğal Yaşam" },
  { value: "sewing-upcycling", label: "Dikiş & İleri Dönüşüm" },
  { value: "resin-glass-decor", label: "Reçine, Cam & Ev Dekorasyonu" },
] as const;

const LEGACY_CATEGORIES: Record<string, string> = {
  pottery: "ceramics-clay",
  knitting: "yarn-knitting",
  embroidery: "yarn-knitting",
  woodworking: "wood-carving-carpentry",
  jewelry: "jewelry-accessory",
  painting: "wood-painting-dekopaj",
  sewing: "sewing-upcycling",
};

export function getCategoryValue(value: string): string {
  return LEGACY_CATEGORIES[value] ?? value;
}

export function getCategoryLabel(value: string): string {
  if (value === "other") return "Diğer";
  return CATEGORIES.find((c) => c.value === getCategoryValue(value))?.label ?? value;
}

export const DIFFICULTIES = [
  { value: "easy", label: "Kolay" },
  { value: "medium", label: "Orta" },
  { value: "hard", label: "Zor" },
] as const;

export function getDifficultyLabel(value: string | null | undefined): string | null {
  return DIFFICULTIES.find((d) => d.value === value)?.label ?? null;
}

type DiscoverableProject = {
  category: string;
  difficulty?: string | null;
  _count: { likes: number };
};

export type ProjectFilters = { category?: string; difficulty?: string; sort?: string };

export function filterProjects<T extends DiscoverableProject>(projects: T[], { category, difficulty, sort }: ProjectFilters): T[] {
  return projects
    .filter((project) => !category || getCategoryValue(project.category) === category)
    .filter((project) => !difficulty || project.difficulty === difficulty)
    .sort((a, b) => sort === "popular" ? b._count.likes - a._count.likes : 0);
}
