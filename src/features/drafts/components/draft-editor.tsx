import { cn } from "@/lib/utils";
import type { Draft } from "@/types/draft";
import { useEffect, useRef } from "react";

interface DraftEditorProps {
  draft: Draft;
  onTitleChange: (value: string) => void;
  onContentChange: (value: string) => void;
  /** Mobile: go back to the list view */
  onBack?: () => void;
}

export function DraftEditor({
  draft,
  onTitleChange,
  onContentChange,
  onBack,
}: DraftEditorProps) {
  const titleRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Focus title when a brand-new (empty) draft is selected
  useEffect(() => {
    if (!draft.content && !draft.title) {
      titleRef.current?.focus();
      titleRef.current?.select();
    }
  }, [draft.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const wordCount = draft.content.trim().split(/\s+/).filter(Boolean).length;
  const charCount = draft.content.length;

  return (
    <div className="flex h-full flex-col">
      {/* Title bar */}
      <div className="flex items-center gap-2 border-b border-border px-3 py-2 md:px-4">
        {/* Back button — mobile only */}
        {onBack && (
          <button
            className={cn(
              "shrink-0 font-mono text-[10px] uppercase tracking-widest md:hidden",
              "text-muted-foreground/60 transition-colors hover:text-foreground active:opacity-60",
              "focus-visible:outline-none focus-visible:text-foreground",
              "pr-2 border-r border-border mr-1",
            )}
            onClick={onBack}
            aria-label="Back to drafts list"
          >
            ← LIST
          </button>
        )}

        <input
          ref={titleRef}
          className={cn(
            "min-w-0 flex-1 bg-transparent font-mono text-sm font-semibold tracking-widest uppercase",
            "text-foreground placeholder:text-muted-foreground/40",
            "outline-none focus:outline-none",
          )}
          value={draft.title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="UNTITLED"
          aria-label="Draft title"
          spellCheck={false}
        />
      </div>

      {/* Editor area */}
      <div className="relative flex-1 overflow-hidden">
        <textarea
          ref={textareaRef}
          className={cn(
            "h-full w-full resize-none bg-transparent p-4",
            "font-mono text-sm leading-relaxed text-foreground",
            "placeholder:text-muted-foreground/30",
            "outline-none focus:outline-none",
          )}
          value={draft.content}
          onChange={(e) => onContentChange(e.target.value)}
          placeholder="> START WRITING..."
          aria-label="Draft content"
          spellCheck={false}
        />
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between border-t border-border px-3 py-1.5 md:px-4">
        <span className="truncate font-mono text-[10px] uppercase tracking-widest text-muted-foreground/50">
          {draft.title || "UNTITLED"}
        </span>
        <span className="shrink-0 font-mono text-[10px] uppercase tracking-widest text-muted-foreground/50">
          {wordCount}W {charCount}C
        </span>
      </div>
    </div>
  );
}
