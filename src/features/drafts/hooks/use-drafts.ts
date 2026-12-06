import type { Draft } from "@/types/index";
import { useCallback, useEffect, useState } from "react";
import {
    createDraft,
    deleteDraft,
    loadDrafts,
    saveDrafts,
    updateDraft,
} from "../drafts.storage";

export function useDrafts() {
  const [drafts, setDrafts] = useState<Draft[]>(() => loadDrafts());
  const [activeDraftId, setActiveDraftId] = useState<string | null>(
    () => loadDrafts()[0]?.id ?? null,
  );

  // Persist whenever drafts change
  useEffect(() => {
    saveDrafts(drafts);
  }, [drafts]);

  const activeDraft = drafts.find((d) => d.id === activeDraftId) ?? null;

  const newDraft = useCallback(() => {
    const draft = createDraft();
    setDrafts((prev) => [draft, ...prev]);
    setActiveDraftId(draft.id);
    return draft;
  }, []);

  const selectDraft = useCallback((id: string) => {
    setActiveDraftId(id);
  }, []);

  const patchDraft = useCallback(
    (id: string, patch: Partial<Pick<Draft, "title" | "content">>) => {
      setDrafts((prev) => updateDraft(prev, id, patch));
    },
    [],
  );

  const removeDraft = useCallback(
    (id: string) => {
      setDrafts((prev) => {
        const next = deleteDraft(prev, id);
        if (activeDraftId === id) {
          setActiveDraftId(next[0]?.id ?? null);
        }
        return next;
      });
    },
    [activeDraftId],
  );

  return {
    drafts,
    activeDraft,
    activeDraftId,
    newDraft,
    selectDraft,
    patchDraft,
    removeDraft,
  };
}
