import { DraftEditor } from "@/features/drafts/components/draft-editor";
import { useDrafts } from "@/features/drafts/hooks/use-drafts";
import { cn } from "@/lib/utils";
import { useCallback, useEffect, useState } from "react";
import { DraftsSidebar } from "./drafts-sidebar";

export default function DraftsPage() {
  const {
    drafts,
    activeDraft,
    activeDraftId,
    newDraft,
    selectDraft,
    patchDraft,
    removeDraft,
  } = useDrafts();

  const [mobileView, setMobileView] = useState<"list" | "editor">("list");

  const handleSelect = useCallback(
    (id: string) => {
      selectDraft(id);
      setMobileView("editor");
    },
    [selectDraft],
  );

  const handleNew = useCallback(() => {
    newDraft();
    setMobileView("editor");
  }, [newDraft]);

  // Keyboard shortcut: N = new draft (when no input is focused)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.key.toLowerCase() !== "n" ||
        e.metaKey ||
        e.ctrlKey ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      handleNew();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleNew]);

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background font-mono">
      <DraftsSidebar
        drafts={drafts}
        activeDraftId={activeDraftId}
        mobileView={mobileView}
        onSelect={handleSelect}
        onDelete={removeDraft}
        onNew={handleNew}
      />

      <main
        className={cn(
          "flex flex-1 flex-col overflow-hidden",
          mobileView === "list" ? "hidden md:flex" : "flex",
        )}
      >
        {activeDraft ? (
          <DraftEditor
            draft={activeDraft}
            onTitleChange={(title) => patchDraft(activeDraft.id, { title })}
            onContentChange={(content) =>
              patchDraft(activeDraft.id, { content })
            }
            onBack={() => setMobileView("list")}
          />
        ) : (
          <EmptyState onNew={handleNew} />
        )}
      </main>
    </div>
  );
}

function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground/50">
        NO DRAFT SELECTED
      </p>
      <button
        className={cn(
          "font-mono text-xs uppercase tracking-widest",
          "border border-border px-4 py-2",
          "text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground",
          "focus-visible:outline-none focus-visible:border-ring",
          "active:opacity-60 cursor-pointer",
        )}
        onClick={onNew}
      >
        [+] NEW DRAFT
      </button>
      <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/30">
        OR PRESS N
      </p>
    </div>
  );
}
