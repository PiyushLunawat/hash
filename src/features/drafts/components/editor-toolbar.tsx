import type { EditorState } from "@/features/drafts/hooks/use-editor";
import { FONT_SIZES } from "@/features/drafts/hooks/use-editor";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface ToolbarProps {
  state: EditorState;
  onBold: () => void;
  onItalic: () => void;
  onUnderline: () => void;
  onStrike: () => void;
  onAlignLeft: () => void;
  onAlignCenter: () => void;
  onAlignRight: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onHeading: (h: EditorState["heading"]) => void;
  onFontSize: (size: string) => void;
  onLink: (url: string, text?: string) => void;
  onCheckbox: () => void;
}

// ── Tiny button ──────────────────────────────────────────────────────────────

function TBtn({
  active,
  disabled,
  title,
  onClick,
  children,
  className,
}: {
  active?: boolean;
  disabled?: boolean;
  title: string;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => {
        // Prevent editor from losing focus on toolbar click
        e.preventDefault();
        onClick();
      }}
      className={cn(
        "flex h-7 min-w-[1.75rem] items-center justify-center px-1",
        "font-mono text-[11px] transition-colors select-none cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
        active
          ? "bg-foreground/10 text-foreground"
          : "text-muted-foreground hover:bg-foreground/8 hover:text-foreground",
        disabled && "pointer-events-none opacity-30",
        className,
      )}
    >
      {children}
    </button>
  );
}

// ── Divider ──────────────────────────────────────────────────────────────────

function Div() {
  return <span className="mx-0.5 h-4 w-px shrink-0 bg-border" aria-hidden />;
}

// ── Link dialog ──────────────────────────────────────────────────────────────

function LinkDialog({
  onConfirm,
  onClose,
}: {
  onConfirm: (url: string) => void;
  onClose: () => void;
}) {
  const [url, setUrl] = useState("https://");

  return (
    <div className="flex items-center gap-1 px-1">
      <input
        autoFocus
        className={cn(
          "h-6 w-44 border border-border bg-transparent px-2",
          "font-mono text-[11px] text-foreground outline-none",
          "placeholder:text-muted-foreground/40",
        )}
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://"
        onKeyDown={(e) => {
          if (e.key === "Enter") { e.preventDefault(); onConfirm(url); }
          if (e.key === "Escape") onClose();
        }}
      />
      <button
        type="button"
        className="font-mono text-[10px] text-muted-foreground hover:text-foreground cursor-pointer"
        onMouseDown={(e) => { e.preventDefault(); onConfirm(url); }}
      >
        [OK]
      </button>
      <button
        type="button"
        className="font-mono text-[10px] text-muted-foreground hover:text-destructive cursor-pointer"
        onMouseDown={(e) => { e.preventDefault(); onClose(); }}
      >
        [X]
      </button>
    </div>
  );
}

// ── Toolbar ──────────────────────────────────────────────────────────────────

export function EditorToolbar({
  state,
  onBold, onItalic, onUnderline, onStrike,
  onAlignLeft, onAlignCenter, onAlignRight,
  onUndo, onRedo,
  onHeading, onFontSize,
  onLink, onCheckbox,
}: ToolbarProps) {
  const [showLink, setShowLink] = useState(false);

  return (
    <div
      className={cn(
        "flex shrink-0 flex-wrap items-center gap-0.5 border-b border-border px-2 py-1",
        "bg-background",
      )}
      // Prevent editor blur on any click inside toolbar
      onMouseDown={(e) => e.preventDefault()}
    >
      {/* Undo / Redo */}
      <TBtn title="Undo (Ctrl+Z)" onClick={onUndo} disabled={!state.canUndo}>↩</TBtn>
      <TBtn title="Redo (Ctrl+Y)" onClick={onRedo} disabled={!state.canRedo}>↪</TBtn>

      <Div />

      {/* Heading */}
      <select
        title="Heading"
        value={state.heading}
        onChange={(e) => onHeading(e.target.value as EditorState["heading"])}
        onMouseDown={(e) => e.stopPropagation()}
        className={cn(
          "h-7 border border-border bg-transparent px-1",
          "font-mono text-[11px] text-muted-foreground",
          "outline-none focus:text-foreground cursor-pointer",
        )}
      >
        <option value="p">¶ Text</option>
        <option value="h1">H1</option>
        <option value="h2">H2</option>
        <option value="h3">H3</option>
        <option value="h4">H4</option>
      </select>

      {/* Font size */}
      <select
        title="Font size"
        value={state.fontSize}
        onChange={(e) => onFontSize(e.target.value)}
        onMouseDown={(e) => e.stopPropagation()}
        className={cn(
          "h-7 border border-border bg-transparent px-1",
          "font-mono text-[11px] text-muted-foreground",
          "outline-none focus:text-foreground cursor-pointer",
        )}
      >
        {FONT_SIZES.map((s) => (
          <option key={s} value={s}>{s}px</option>
        ))}
      </select>

      <Div />

      {/* Inline formats */}
      <TBtn title="Bold (Ctrl+B)"      active={state.bold}          onClick={onBold}>
        <span className="font-bold">B</span>
      </TBtn>
      <TBtn title="Italic (Ctrl+I)"    active={state.italic}        onClick={onItalic}>
        <span className="italic">I</span>
      </TBtn>
      <TBtn title="Underline (Ctrl+U)" active={state.underline}     onClick={onUnderline}>
        <span className="underline">U</span>
      </TBtn>
      <TBtn title="Strikethrough"      active={state.strikethrough} onClick={onStrike}>
        <span className="line-through">S</span>
      </TBtn>

      <Div />

      {/* Alignment */}
      <TBtn title="Align left"   active={state.align === "left"}   onClick={onAlignLeft}>≡</TBtn>
      <TBtn title="Align center" active={state.align === "center"} onClick={onAlignCenter}>≡</TBtn>
      <TBtn title="Align right"  active={state.align === "right"}  onClick={onAlignRight}>≡</TBtn>

      <Div />

      {/* Checkbox */}
      <TBtn title="Toggle checkbox" onClick={onCheckbox}>☐</TBtn>

      {/* Link */}
      {showLink ? (
        <LinkDialog
          onConfirm={(url) => { onLink(url); setShowLink(false); }}
          onClose={() => setShowLink(false)}
        />
      ) : (
        <TBtn title="Insert link" active={state.isLink} onClick={() => setShowLink(true)}>
          🔗
        </TBtn>
      )}
    </div>
  );
}
