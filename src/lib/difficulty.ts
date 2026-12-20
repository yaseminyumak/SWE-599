export const DIFFICULTY_OPTIONS = [
  { value: "easy", label: "Kolay" },
  { value: "medium", label: "Orta" },
  { value: "hard", label: "Zor" },
] as const;

export function getDifficultyLabel(value: string | null | undefined): string | null {
  return DIFFICULTY_OPTIONS.find((option) => option.value === value)?.label ?? null;
}

export function filterByDifficulty<T extends { difficulty?: string | null }>(projects: T[], difficulty: string): T[] {
  return difficulty ? projects.filter((project) => project.difficulty === difficulty) : projects;
}
