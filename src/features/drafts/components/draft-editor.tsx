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

// Bullet prefix only shown on indented lines
const BULLET_CHARS = ["–", "›", "·", "–", "›", "·"];
const INDENT_PX = 20;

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
    setFocusIdx,
    handleKeyDown,
    handleTouchStart,
    handleTouchEnd,
    handleInput,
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
      {/* ── Title bar ───────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 border-b border-border px-3 py-2 md:px-4">
        {onBack && (
          <button
            className={cn(
              "shrink-0 font-mono text-[10px] uppercase tracking-widest md:hidden",
              "text-muted-foreground/60 transition-colors hover:text-foreground active:opacity-60",
              "focus-visible:outline-none",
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

      {/* ── Editor area ─────────────────────────────────────────────── */}
      <div
        className="flex-1 overflow-y-auto px-3 py-3 md:px-4"
        onClick={(e) => {
          // Click on blank space below lines → focus last line
          if (e.target === e.currentTarget) {
            setFocusIdx(lines.length - 1);
          }
        }}
      >
        {lines.map((line, idx) => (
          <div
            key={line.id}
            className="flex min-h-[1.6rem] items-baseline"
            style={{ paddingLeft: line.indent * INDENT_PX }}
          >
            {/* Bullet marker — only shown when indented */}
            {line.indent > 0 && (
              <span
                className="mr-1.5 shrink-0 select-none font-mono text-xs text-muted-foreground/40"
                aria-hidden="true"
              >
                {BULLET_CHARS[(line.indent - 1) % BULLET_CHARS.length]}
              </span>
            )}

            {/* The editable line — NO dangerouslySetInnerHTML */}
            <div
              ref={(el) => {
                if (el) {
                  lineRefs.current.set(line.id, el);
                  // Set text content only on initial mount of this element
                  // (avoids caret-reset on every render)
                  if (el.textContent !== line.text) {
                    el.textContent = line.text;
                  }
                } else {
                  lineRefs.current.delete(line.id);
                }
              }}
              contentEditable
              suppressContentEditableWarning
              spellCheck={false}
              role="textbox"
              aria-multiline="false"
              aria-label={`Line ${idx + 1}`}
              data-placeholder={idx === 0 && lines.length === 1 ? "> start writing..." : ""}
              className={cn(
                "min-w-0 flex-1 font-mono text-sm leading-relaxed text-foreground",
                "outline-none caret-foreground whitespace-pre-wrap break-words",
                // Placeholder via CSS on empty first line
                "empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/30 empty:before:pointer-events-none",
              )}
              onInput={(e) => handleInput(e, line.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              onTouchStart={(e) => handleTouchStart(e, idx)}
              onTouchEnd={(e) => handleTouchEnd(e, idx)}
              onFocus={() => setFocusIdx(idx)}
            />
          </div>
        ))}
      </div>

      {/* ── Status bar ──────────────────────────────────────────────── */}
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
