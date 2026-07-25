import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

// ─── Data model ──────────────────────────────────────────────────────────────

export interface BulletLine {
  id: string;
  text: string;
  indent: number; // 0–6
}

const MAX_INDENT = 6;
const INDENT_CHARS = 2; // spaces per indent level in serialised form

// ─── Serialise / parse ───────────────────────────────────────────────────────

export function serialise(lines: BulletLine[]): string {
  return lines
    .map((l) => " ".repeat(l.indent * INDENT_CHARS) + l.text)
    .join("\n");
}

export function parse(raw: string): BulletLine[] {
  if (!raw) return [makeLine("", 0)];
  const result = raw.split("\n").map((line) => {
    const stripped = line.replace(/^\s+/, "");
    const spaces = line.length - stripped.length;
    return makeLine(stripped, Math.min(Math.floor(spaces / INDENT_CHARS), MAX_INDENT));
  });
  return result.length ? result : [makeLine("", 0)];
}

function makeLine(text: string, indent: number): BulletLine {
  return { id: uid(), text, indent };
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

// ─── Hook ────────────────────────────────────────────────────────────────────

interface Options {
  initialContent: string;
  onChange: (serialised: string) => void;
}

export function useBulletEditor({ initialContent, onChange }: Options) {
  const [lines, setLines] = useState<BulletLine[]>(() => parse(initialContent));

  // Which line index should receive focus next render
  const pendingFocusIdx = useRef<number | null>(null);
  // Caret position to restore after programmatic focus
  const pendingCaret = useRef<number | null>(null);

  // Map from line id → contentEditable DOM element
  const lineRefs = useRef<Map<string, HTMLElement>>(new Map());

  // Keep a ref-copy of lines so event handlers always see current value
  // without being re-created on every render
  const linesRef = useRef(lines);
  linesRef.current = lines;

  // Tracks whether *we* just triggered onChange so we don't re-parse our own update
  const suppressRef = useRef(false);

  // ── Sync DOM text → state only for non-typing operations ─────────────────
  // For normal typing we do NOT touch the DOM — we only read from it.
  // We push DOM content → React state lazily via onInput.

  // ── Re-parse when an external draft switch happens ────────────────────────
  const prevContentRef = useRef(initialContent);
  useEffect(() => {
    if (initialContent === prevContentRef.current) return;
    if (suppressRef.current) {
      suppressRef.current = false;
      prevContentRef.current = initialContent;
      return;
    }
    prevContentRef.current = initialContent;
    const parsed = parse(initialContent);
    setLines(parsed);
    pendingFocusIdx.current = 0;
    pendingCaret.current = 0;
  }, [initialContent]);

  // ── Emit serialised content upward whenever lines change ─────────────────
  useEffect(() => {
    const s = serialise(linesRef.current);
    suppressRef.current = true;
    prevContentRef.current = s;
    onChange(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines]);

  // ── After each render: sync DOM text for lines whose text changed
  //    programmatically (Enter split, indent, merge, draft switch).
  //    We identify "needs sync" by comparing DOM textContent to model text.
  //    This way normal typing (where DOM is already correct) does nothing.
  useLayoutEffect(() => {
    lines.forEach((line) => {
      const el = lineRefs.current.get(line.id);
      if (!el) return;
      if (el.textContent !== line.text) {
        el.textContent = line.text;
      }
    });

    // Focus + caret
    if (pendingFocusIdx.current !== null) {
      const idx = pendingFocusIdx.current;
      const line = lines[idx];
      pendingFocusIdx.current = null;
      if (line) {
        const el = lineRefs.current.get(line.id);
        if (el) {
          el.focus();
          const pos =
            pendingCaret.current === null
              ? (el.textContent?.length ?? 0)
              : pendingCaret.current === Infinity
                ? (el.textContent?.length ?? 0)
                : Math.min(pendingCaret.current, el.textContent?.length ?? 0);
          pendingCaret.current = null;
          setCaretAt(el, pos);
        }
      }
    }
  });

  // ── Input handler — reads DOM, updates model ──────────────────────────────
  const handleInput = useCallback((e: React.FormEvent<HTMLElement>, id: string) => {
    const text = e.currentTarget.textContent ?? "";
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, text } : l)));
  }, []);

  // ── Keyboard handler ──────────────────────────────────────────────────────
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>, idx: number) => {
      const line = linesRef.current[idx];
      const el = e.currentTarget;

      if (e.key === "Enter") {
        e.preventDefault();
        const caret = getCaretPos(el);
        const before = line.text.slice(0, caret);
        const after = line.text.slice(caret);
        setLines((prev) => {
          const updated = prev.map((l, i) => (i === idx ? { ...l, text: before } : l));
          const newLine = makeLine(after, line.indent);
          return [...updated.slice(0, idx + 1), newLine, ...updated.slice(idx + 1)];
        });
        pendingFocusIdx.current = idx + 1;
        pendingCaret.current = 0;
        return;
      }

      if (e.key === "Backspace") {
        const caret = getCaretPos(el);
        if (line.text === "" && linesRef.current.length > 1) {
          e.preventDefault();
          setLines((prev) => prev.filter((_, i) => i !== idx));
          pendingFocusIdx.current = Math.max(0, idx - 1);
          pendingCaret.current = Infinity;
          return;
        }
        if (caret === 0 && line.text !== "" && idx > 0) {
          e.preventDefault();
          const above = linesRef.current[idx - 1];
          const joinPos = above.text.length;
          setLines((prev) => {
            const merged = makeLine(above.text + line.text, above.indent);
            merged.id = above.id; // keep above's id so its DOM el stays mounted
            const next = [...prev];
            next.splice(idx - 1, 2, merged);
            return next;
          });
          pendingFocusIdx.current = idx - 1;
          pendingCaret.current = joinPos;
          return;
        }
      }

      if (e.key === "Tab") {
        e.preventDefault();
        if (e.shiftKey) {
          setLines((prev) =>
            prev.map((l, i) => (i === idx ? { ...l, indent: Math.max(l.indent - 1, 0) } : l)),
          );
        } else {
          setLines((prev) =>
            prev.map((l, i) => (i === idx ? { ...l, indent: Math.min(l.indent + 1, MAX_INDENT) } : l)),
          );
        }
        pendingFocusIdx.current = idx;
        pendingCaret.current = getCaretPos(el);
        return;
      }

      if (e.key === "ArrowUp" && idx > 0) {
        e.preventDefault();
        pendingFocusIdx.current = idx - 1;
        pendingCaret.current = getCaretPos(el);
        // Force layout effect to run by nudging state
        setLines((p) => p);
        return;
      }

      if (e.key === "ArrowDown" && idx < linesRef.current.length - 1) {
        e.preventDefault();
        pendingFocusIdx.current = idx + 1;
        pendingCaret.current = getCaretPos(el);
        setLines((p) => p);
        return;
      }
    },
    [],
  );

  // ── Touch / swipe handler ─────────────────────────────────────────────────
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const swipeFired = useRef(false);

  const handleTouchStart = useCallback((e: React.TouchEvent, _idx: number) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    swipeFired.current = false;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent, idx: number) => {
      if (swipeFired.current) return;
      const dx = e.changedTouches[0].clientX - touchStartX.current;
      const dy = Math.abs(e.changedTouches[0].clientY - touchStartY.current);
      if (Math.abs(dx) > 48 && dy < 24) {
        swipeFired.current = true;
        const el = lineRefs.current.get(linesRef.current[idx]?.id ?? "");
        const caret = el ? getCaretPos(el) : 0;
        if (dx > 0) {
          setLines((prev) =>
            prev.map((l, i) => (i === idx ? { ...l, indent: Math.min(l.indent + 1, MAX_INDENT) } : l)),
          );
        } else {
          setLines((prev) =>
            prev.map((l, i) => (i === idx ? { ...l, indent: Math.max(l.indent - 1, 0) } : l)),
          );
        }
        pendingFocusIdx.current = idx;
        pendingCaret.current = caret;
      }
    },
    [],
  );

  const setFocusIdx = useCallback((idx: number) => {
    pendingFocusIdx.current = idx;
    pendingCaret.current = Infinity;
    setLines((p) => p);
  }, []);

  return {
    lines,
    lineRefs,
    setFocusIdx,
    handleKeyDown,
    handleTouchStart,
    handleTouchEnd,
    handleInput,
  };
}

// ─── DOM caret helpers ───────────────────────────────────────────────────────

function getCaretPos(el: HTMLElement): number {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return 0;
  const range = sel.getRangeAt(0);
  const pre = range.cloneRange();
  pre.selectNodeContents(el);
  pre.setEnd(range.endContainer, range.endOffset);
  return pre.toString().length;
}

function setCaretAt(el: HTMLElement, pos: number) {
  const sel = window.getSelection();
  if (!sel) return;
  const text = el.textContent ?? "";
  const safe = Math.min(pos, text.length);
  const range = document.createRange();
  let remaining = safe;
  let found = false;

  function walk(node: Node) {
    if (found) return;
    if (node.nodeType === Node.TEXT_NODE) {
      const len = node.textContent?.length ?? 0;
      if (remaining <= len) {
        range.setStart(node, remaining);
        range.collapse(true);
        found = true;
      } else {
        remaining -= len;
      }
    } else {
      node.childNodes.forEach(walk);
    }
  }

  walk(el);
  if (!found) {
    range.selectNodeContents(el);
    range.collapse(false);
  }
  sel.removeAllRanges();
  sel.addRange(range);
}
