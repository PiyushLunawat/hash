import { DraftList } from "@/features/drafts/components/draft-list";
import { cn } from "@/lib/utils";
import type { Draft } from "@/types/index";

interface DraftsSidebarProps {
  drafts: Draft[];
  activeDraftId: string | null;
  mobileView: "list" | "editor";
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
}

export function DraftsSidebar({
  drafts,
  activeDraftId,
  mobileView,
  onSelect,
  onDelete,
  onNew,
}: DraftsSidebarProps) {
  return (
    <aside
      className={cn(
        "flex shrink-0 flex-col border-r border-border bg-background",
        "md:w-56 md:flex",
        "w-full",
        mobileView === "editor" ? "hidden md:flex" : "flex",
      )}
    >
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          DRAFTS [{drafts.length}]
        </span>
        <button
          className={cn(
            "font-mono text-[10px] uppercase tracking-widest",
            "text-muted-foreground/60 transition-colors hover:text-foreground",
            "focus-visible:outline-none focus-visible:text-foreground",
            "px-1 py-0.5 active:opacity-60 cursor-pointer",
          )}
          onClick={onNew}
          title="New draft (N)"
          aria-label="New draft"
        >
          [+NEW]
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <DraftList
          drafts={drafts}
          activeDraftId={activeDraftId}
          onSelect={onSelect}
          onDelete={onDelete}
        />
      </div>

      <div className="hidden border-t border-border px-3 py-2 md:block">
        <p className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground/30">
          [N] NEW · [X] DELETE
        </p>
      </div>
    </aside>
  );
}
