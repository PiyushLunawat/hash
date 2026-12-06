import type { Draft } from "@/types/index";

const STORAGE_KEY = "hash:drafts";

export function loadDrafts(): Draft[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Draft[];
  } catch {
    return [];
  }
}

export function saveDrafts(drafts: Draft[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
}

export function createDraft(title = "Untitled"): Draft {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    title,
    content: "",
    createdAt: now,
    updatedAt: now,
  };
}

export function updateDraft(drafts: Draft[], id: string, patch: Partial<Pick<Draft, "title" | "content">>): Draft[] {
  return drafts.map((d) =>
    d.id === id ? { ...d, ...patch, updatedAt: Date.now() } : d,
  );
}

export function deleteDraft(drafts: Draft[], id: string): Draft[] {
  return drafts.filter((d) => d.id !== id);
}
