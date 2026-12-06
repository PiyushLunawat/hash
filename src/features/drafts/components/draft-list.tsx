import { cn } from "@/lib/utils";
import type { Draft } from "@/types/index";

interface DraftListProps {
  drafts: Draft[];
  activeDraftId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function DraftList({
  drafts,
  activeDraftId,
  onSelect,
  onDelete,
}: DraftListProps) {
  if (drafts.length === 0) {
    return (
      <div className="px-3 py-6 text-center font-mono text-xs text-muted-foreground">
        NO DRAFTS YET
        <br />
        <span className="opacity-50">PRESS [N] TO CREATE ONE</span>
      </div>
    );
  }

  return (
    <ul className="flex flex-col">
      {drafts.map((draft) => {
        const isActive = draft.id === activeDraftId;
        return (
          <li key={draft.id}>
            <button
              className={cn(
                "group w-full border-b border-border px-3 py-2.5 text-left transition-colors",
                "hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:outline-none",
                isActive && "bg-muted/60",
              )}
              onClick={() => onSelect(draft.id)}
              aria-current={isActive ? "true" : undefined}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={cn(
                    "truncate font-mono text-xs font-semibold tracking-wide",
                    isActive ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {isActive && (
                    <span className="mr-1 text-foreground/50">→</span>
                  )}
                  {draft.title || "UNTITLED"}
                </span>
                <button
                  className={cn(
                    "shrink-0 font-mono text-[10px] text-muted-foreground/40 transition-opacity cursor-pointer",
                    "hover:text-destructive focus-visible:outline-none focus-visible:text-destructive",
                    // Desktop: reveal on row hover. Mobile: always visible.
                    "opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100",
                  )}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(draft.id);
                  }}
                  aria-label={`Delete ${draft.title || "untitled"}`}
                >
                  [X]
                </button>
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-muted-foreground/50">
                {formatDate(draft.updatedAt)}
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
