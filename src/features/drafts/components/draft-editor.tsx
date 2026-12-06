import { useEditor } from "@/features/drafts/hooks/use-editor";
import { cn } from "@/lib/utils";
import type { Draft } from "@/types/index";
import { useEffect, useMemo, useRef } from "react";
import { EditorToolbar } from "./editor-toolbar";

interface DraftEditorProps {
  draft: Draft;
  onTitleChange: (value: string) => void;
  onContentChange: (value: string) => void;
  onBack?: () => void;
}

export function DraftEditor({
  draft,
  onTitleChange,
  onContentChange,
  onBack,
}: DraftEditorProps) {
  const titleRef = useRef<HTMLInputElement>(null);
  const {
    editorRef,
    state,
    handleInput,
    toggleBold, toggleItalic, toggleUnderline, toggleStrike,
    alignLeft, alignCenter, alignRight,
    undo, redo,
    setHeading, setFontSize,
    insertLink, toggleCheckbox,
    refreshState,
  } = useEditor({ onChange: onContentChange });

  // Seed HTML when draft changes (switching between drafts)
  const prevDraftId = useRef<string | null>(null);
  useEffect(() => {
    if (!editorRef.current) return;
    if (prevDraftId.current === draft.id) return;
    prevDraftId.current = draft.id;
    editorRef.current.innerHTML = draft.content ?? "";
    refreshState();

    if (!draft.content && !draft.title) {
      titleRef.current?.focus();
    }
  }, [draft.id, draft.content, editorRef, refreshState]);

  // Word / char count
  const { wordCount, charCount } = useMemo(() => {
    const plain = draft.content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    return {
      wordCount: plain ? plain.split(" ").length : 0,
      charCount: plain.length,
    };
  }, [draft.content]);

  return (
    <div className="draft-editor flex h-full flex-col overflow-hidden">
      {/* ── Title bar ─────────────────────────────────────────── */}
      <div className="flex shrink-0 items-center gap-2 border-b border-border px-3 py-2 md:px-4">
        {onBack && (
          <button
            className={cn(
              "shrink-0 border-r border-border pr-2 mr-1 md:hidden",
              "font-mono text-[10px] uppercase tracking-widest",
              "text-muted-foreground/60 transition-colors hover:text-foreground active:opacity-60",
              "focus-visible:outline-none",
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
            "text-foreground placeholder:text-muted-foreground/40 outline-none",
          )}
          value={draft.title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="UNTITLED"
          aria-label="Draft title"
          spellCheck={false}
        />
      </div>

      {/* ── Toolbar ───────────────────────────────────────────── */}
      <EditorToolbar
        state={state}
        onBold={toggleBold}
        onItalic={toggleItalic}
        onUnderline={toggleUnderline}
        onStrike={toggleStrike}
        onAlignLeft={alignLeft}
        onAlignCenter={alignCenter}
        onAlignRight={alignRight}
        onUndo={undo}
        onRedo={redo}
        onHeading={setHeading}
        onFontSize={setFontSize}
        onLink={insertLink}
        onCheckbox={toggleCheckbox}
      />

      {/* ── Editable content area ─────────────────────────────── */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        spellCheck={false}
        aria-label="Draft content"
        aria-multiline="true"
        role="textbox"
        data-placeholder="> start writing..."
        className={cn(
          "draft-content min-h-0 flex-1 overflow-y-auto",
          "px-4 py-4 outline-none",
          "font-sans text-sm leading-relaxed text-foreground",
          "caret-foreground",
          // Placeholder when empty
          "empty:before:content-[attr(data-placeholder)]",
          "empty:before:text-muted-foreground/30",
          "empty:before:pointer-events-none",
          "empty:before:float-left",
          "empty:before:h-0",
        )}
        onInput={handleInput}
        onKeyUp={refreshState}
        onMouseUp={refreshState}
      />

      {/* ── Status bar ────────────────────────────────────────── */}
      <div className="flex shrink-0 items-center justify-between border-t border-border px-3 py-1.5 md:px-4">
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
