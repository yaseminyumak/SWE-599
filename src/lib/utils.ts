import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export const CATEGORIES = [
  { value: "pottery", label: "Pottery" },
  { value: "knitting", label: "Knitting" },
  { value: "embroidery", label: "Embroidery" },
  { value: "woodworking", label: "Woodworking" },
  { value: "jewelry", label: "Jewelry" },
  { value: "painting", label: "Painting" },
  { value: "sewing", label: "Sewing" },
  { value: "other", label: "Other" },
] as const;