import { useBulletEditor } from "@/features/drafts/hooks/use-bullet-editor";
import { cn } from "@/lib/utils";
import type { Draft } from "@/types/draft";
import { useEffect, useRef } from "react";

interface DraftEditorProps {
  draft: Draft;
  onTitleChange: (value: string) => void;
  onContentChange: (value: string) => void;
  onBack?: () => void;
}

// Bullet prefix per indent level — terminal aesthetic
const BULLET_CHARS = ["·", "–", "›", "·", "–", "›", "·"];
// Indent width in px per level
const INDENT_PX = 16;

export function DraftEditor({
  draft,
  onTitleChange,
  onContentChange,
  onBack,
}: DraftEditorProps) {
  const titleRef = useRef<HTMLInputElement>(null);

  const {
    lines,
    lineRefs,
    handleKeyDown,
    handleTouchStart,
    handleTouchEnd,
    handleInput,
    setFocusIdx,
  } = useBulletEditor({
    initialContent: draft.content,
    onChange: onContentChange,
  });

  // Focus title on brand-new empty draft
  useEffect(() => {
    if (!draft.content && !draft.title) {
      titleRef.current?.focus();
    }
  }, [draft.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const wordCount = draft.content.trim().split(/\s+/).filter(Boolean).length;
  const charCount = draft.content.length;

  return (
    <div className="flex h-full flex-col">
      {/* ── Title bar ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 border-b border-border px-3 py-2 md:px-4">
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

      {/* ── Editor area ───────────────────────────────────────────── */}
      <div
        className="flex-1 overflow-y-auto p-3 md:p-4"
        // Clicking blank space below lines focuses last line
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setFocusIdx(lines.length - 1);
          }
        }}
        aria-label="Draft content"
      >
        {lines.map((line, idx) => {
          const bullet = BULLET_CHARS[line.indent % BULLET_CHARS.length];
          return (
            <div
              key={line.id}
              className="flex items-baseline gap-1.5 py-[3px] group"
              style={{ paddingLeft: line.indent * INDENT_PX }}
            >
              {/* Bullet marker */}
              <span
                className={cn(
                  "shrink-0 select-none font-mono text-xs leading-relaxed",
                  "text-muted-foreground/40 transition-colors",
                  "group-focus-within:text-muted-foreground/70",
                )}
                aria-hidden="true"
              >
                {bullet}
              </span>

              {/* Editable line */}
              <div
                ref={(el) => {
                  if (el) lineRefs.current.set(line.id, el);
                  else lineRefs.current.delete(line.id);
                }}
                contentEditable
                suppressContentEditableWarning
                spellCheck={false}
                data-line-id={line.id}
                className={cn(
                  "min-w-0 flex-1 break-words font-mono text-sm leading-relaxed",
                  "text-foreground outline-none caret-foreground",
                  "empty:before:content-[attr(data-placeholder)]",
                  "empty:before:text-muted-foreground/25",
                  "empty:before:pointer-events-none",
                )}
                data-placeholder={idx === 0 ? "> START WRITING..." : ""}
                onInput={(e) => handleInput(e, line.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                onTouchStart={(e) => handleTouchStart(e, idx)}
                onTouchEnd={(e) => handleTouchEnd(e, idx)}
                onFocus={() => setFocusIdx(idx)}
                // Keep DOM in sync when lines change externally (draft switch)
                dangerouslySetInnerHTML={{ __html: escapeHtml(line.text) }}
              />

              {/* Indent hint — visible on focus, desktop only */}
              {line.indent > 0 && (
                <span
                  className="hidden shrink-0 select-none font-mono text-[9px] text-muted-foreground/20 md:inline"
                  aria-hidden="true"
                >
                  L{line.indent}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Status bar ────────────────────────────────────────────── */}
      <div className="flex items-center justify-between border-t border-border px-3 py-1.5 md:px-4">
        <span className="truncate font-mono text-[10px] uppercase tracking-widest text-muted-foreground/50">
          {draft.title || "UNTITLED"}
        </span>
        <span className="shrink-0 font-mono text-[10px] uppercase tracking-widest text-muted-foreground/50">
          {wordCount}W {charCount}C · {lines.length}L
        </span>
      </div>
    </div>
  );
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
