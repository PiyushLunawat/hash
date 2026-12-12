import type { Draft } from "@/types/index";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  createDraftApi,
  deleteDraftApi,
  fetchDrafts,
  updateDraftApi,
} from "../drafts.api";

const AUTOSAVE_DELAY = 800; // ms

export function useDrafts() {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounce timer ref for autosave
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Load on mount ──────────────────────────────────────────────────────────
  useEffect(() => {
    fetchDrafts()
      .then((data) => {
        setDrafts(data);
        setActiveDraftId(data[0]?.id ?? null);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load drafts");
      })
      .finally(() => setLoading(false));
  }, []);

  const activeDraft = drafts.find((d) => d.id === activeDraftId) ?? null;

  // ── New draft ──────────────────────────────────────────────────────────────
  const newDraft = useCallback(async () => {
    try {
      const draft = await createDraftApi();
      setDrafts((prev) => [draft, ...prev]);
      setActiveDraftId(draft.id);
      return draft;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create draft");
    }
  }, []);

  // ── Select draft ──────────────────────────────────────────────────────────
  const selectDraft = useCallback((id: string) => {
    setActiveDraftId(id);
  }, []);

  // ── Patch draft (debounced autosave) ──────────────────────────────────────
  const patchDraft = useCallback(
    (id: string, patch: Partial<Pick<Draft, "title" | "content">>) => {
      // Optimistic update
      setDrafts((prev) =>
        prev.map((d) =>
          d.id === id ? { ...d, ...patch, updatedAt: Date.now() } : d,
        ),
      );

      // Debounce the API call
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        updateDraftApi(id, patch).catch((err: unknown) => {
          setError(err instanceof Error ? err.message : "Failed to save draft");
        });
      }, AUTOSAVE_DELAY);
    },
    [],
  );

  // ── Remove draft ──────────────────────────────────────────────────────────
  const removeDraft = useCallback(
    async (id: string) => {
      try {
        await deleteDraftApi(id);
        setDrafts((prev) => {
          const next = prev.filter((d) => d.id !== id);
          if (activeDraftId === id) {
            setActiveDraftId(next[0]?.id ?? null);
          }
          return next;
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to delete draft");
      }
    },
    [activeDraftId],
  );

  return {
    drafts,
    activeDraft,
    activeDraftId,
    loading,
    error,
    newDraft,
    selectDraft,
    patchDraft,
    removeDraft,
  };
}
