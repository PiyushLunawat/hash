import { DraftEditor } from "@/features/drafts/components/draft-editor";
import { DraftList } from "@/features/drafts/components/draft-list";
import { useDrafts } from "@/features/drafts/use-drafts";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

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

  // Mobile: "list" | "editor"
  const [mobileView, setMobileView] = useState<"list" | "editor">("list");

  // When a draft is selected on mobile, switch to editor view
  function handleSelect(id: string) {
    selectDraft(id);
    setMobileView("editor");
  }

  // New draft → switch to editor immediately
  function handleNew() {
    newDraft();
    setMobileView("editor");
  }

  // Keyboard shortcut: N = new draft (desktop)
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (
        e.key.toLowerCase() === "n" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        handleNew();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleNew]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background font-mono">
      {/* ── Sidebar ───────────────────────────────────────────────────────── */}
      {/* Desktop: always visible. Mobile: visible only when mobileView="list" */}
      <aside
        className={cn(
          "flex shrink-0 flex-col border-r border-border bg-background",
          // Desktop: fixed width column
          "md:w-56 md:flex",
          // Mobile: full-width, hidden when editor is open
          "w-full",
          mobileView === "editor" ? "hidden md:flex" : "flex",
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            DRAFTS [{drafts.length}]
          </span>
          <button
            className={cn(
              "font-mono text-[10px] uppercase tracking-widest",
              "text-muted-foreground/60 transition-colors hover:text-foreground",
              "focus-visible:outline-none focus-visible:text-foreground",
              "px-1 py-0.5 active:opacity-60",
            )}
            onClick={handleNew}
            title="New draft (N)"
            aria-label="New draft"
          >
            [+NEW]
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          <DraftList
            drafts={drafts}
            activeDraftId={activeDraftId}
            onSelect={handleSelect}
            onDelete={removeDraft}
          />
        </div>

        {/* Footer hint — hidden on mobile to save space */}
        <div className="hidden border-t border-border px-3 py-2 md:block">
          <p className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground/30">
            [N] NEW · [X] DELETE
          </p>
        </div>
      </aside>

      {/* ── Editor pane ───────────────────────────────────────────────────── */}
      {/* Desktop: always visible. Mobile: visible only when mobileView="editor" */}
      <main
        className={cn(
          "flex flex-1 flex-col overflow-hidden",
          // Mobile: full-width, hidden when list is open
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
                "active:opacity-60",
              )}
              onClick={handleNew}
            >
              [+] NEW DRAFT
            </button>
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/30">
              OR PRESS N
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
