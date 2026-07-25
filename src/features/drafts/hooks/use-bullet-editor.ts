import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from "react";

// ─── Data model ──────────────────────────────────────────────────────────────

export interface BulletLine {
  id: string;
  text: string;
  indent: number; // 0–6
}

const MAX_INDENT = 6;
const INDENT_CHARS = 2; // spaces per indent level in serialised form

// ─── Serialise / parse ───────────────────────────────────────────────────────

/** Convert BulletLine[] → plain-text string stored in the draft */
export function serialise(lines: BulletLine[]): string {
  return lines
    .map((l) => " ".repeat(l.indent * INDENT_CHARS) + l.text)
    .join("\n");
}

/** Parse plain-text string → BulletLine[] */
export function parse(raw: string): BulletLine[] {
  if (!raw) return [{ id: uid(), text: "", indent: 0 }];
  const parsed = raw.split("\n").map((line) => {
    const stripped = line.replace(/^\s*/, "");
    const spaces = line.length - stripped.length;
    return {
      id: uid(),
      text: stripped,
      indent: Math.min(Math.floor(spaces / INDENT_CHARS), MAX_INDENT),
    };
  });
  return parsed.length ? parsed : [{ id: uid(), text: "", indent: 0 }];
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
  const [lines, setLines] = useState<BulletLine[]>(() =>
    parse(initialContent),
  );
  // index of the focused line
  const [focusIdx, setFocusIdx] = useState<number>(0);
  // caret position within the focused line's text
  const caretRef = useRef<number | null>(null);
  // refs to each line's contentEditable div
  const lineRefs = useRef<Map<string, HTMLElement>>(new Map());
  // avoid re-parsing when we ourselves trigger onChange
  const suppressParseRef = useRef(false);

  // Re-parse when the draft switches (new draft selected)
  const prevContentRef = useRef(initialContent);
  useEffect(() => {
    if (prevContentRef.current !== initialContent && !suppressParseRef.current) {
      prevContentRef.current = initialContent;
      setLines(parse(initialContent));
      setFocusIdx(0);
    }
    suppressParseRef.current = false;
  }, [initialContent]);

  // Emit serialised content upward whenever lines change
  const linesRef = useRef(lines);
  linesRef.current = lines;
  useEffect(() => {
    const serialised = serialise(lines);
    if (serialised !== initialContent) {
      suppressParseRef.current = true;
      onChange(serialised);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines]);

  // Focus the correct DOM node after state changes
  useLayoutEffect(() => {
    const line = lines[focusIdx];
    if (!line) return;
    const el = lineRefs.current.get(line.id);
    if (!el) return;
    el.focus();
    // Restore caret position
    const pos =
      caretRef.current !== null
        ? Math.min(caretRef.current, el.textContent?.length ?? 0)
        : el.textContent?.length ?? 0;
    setCaretPosition(el, pos);
    caretRef.current = null;
  }, [lines, focusIdx]);

  // ── Mutators ───────────────────────────────────────────────────────────────

  const updateText = useCallback((id: string, text: string) => {
    setLines((prev) =>
      prev.map((l) => (l.id === id ? { ...l, text } : l)),
    );
  }, []);

  const insertAfter = useCallback((idx: number, indent: number) => {
    const newLine: BulletLine = { id: uid(), text: "", indent };
    setLines((prev) => [
      ...prev.slice(0, idx + 1),
      newLine,
      ...prev.slice(idx + 1),
    ]);
    setFocusIdx(idx + 1);
    caretRef.current = 0;
  }, []);

  const removeLine = useCallback(
    (idx: number) => {
      setLines((prev) => {
        if (prev.length === 1) return [{ id: uid(), text: "", indent: 0 }];
        return prev.filter((_, i) => i !== idx);
      });
      const newFocus = Math.max(0, idx - 1);
      setFocusIdx(newFocus);
      // put caret at end of the line above
      caretRef.current = Infinity;
    },
    [],
  );

  const mergeWithPrev = useCallback(
    (idx: number) => {
      if (idx === 0) return;
      setLines((prev) => {
        const above = prev[idx - 1];
        const current = prev[idx];
        const merged: BulletLine = {
          ...above,
          text: above.text + current.text,
        };
        const next = [...prev];
        next.splice(idx - 1, 2, merged);
        return next;
      });
      caretRef.current = linesRef.current[idx - 1]?.text.length ?? 0;
      setFocusIdx(idx - 1);
    },
    [],
  );

  const indent = useCallback((idx: number) => {
    setLines((prev) =>
      prev.map((l, i) =>
        i === idx ? { ...l, indent: Math.min(l.indent + 1, MAX_INDENT) } : l,
      ),
    );
  }, []);

  const unindent = useCallback((idx: number) => {
    setLines((prev) =>
      prev.map((l, i) =>
        i === idx ? { ...l, indent: Math.max(l.indent - 1, 0) } : l,
      ),
    );
  }, []);

  // ── Keyboard handler (attach to each line div) ─────────────────────────────

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>, idx: number) => {
      const line = linesRef.current[idx];

      if (e.key === "Enter") {
        e.preventDefault();
        // Split text at caret
        const el = e.currentTarget;
        const caret = getCaretPosition(el);
        const before = line.text.slice(0, caret);
        const after = line.text.slice(caret);
        // Update current line to "before", insert new line with "after"
        const newId = uid();
        setLines((prev) => {
          const updated = prev.map((l, i) =>
            i === idx ? { ...l, text: before } : l,
          );
          const newLine: BulletLine = {
            id: newId,
            text: after,
            indent: line.indent,
          };
          return [
            ...updated.slice(0, idx + 1),
            newLine,
            ...updated.slice(idx + 1),
          ];
        });
        setFocusIdx(idx + 1);
        caretRef.current = 0;
        return;
      }

      if (e.key === "Backspace") {
        const el = e.currentTarget;
        const caret = getCaretPosition(el);
        if (caret === 0 && line.text === "") {
          e.preventDefault();
          removeLine(idx);
          return;
        }
        if (caret === 0 && line.text !== "") {
          e.preventDefault();
          mergeWithPrev(idx);
          return;
        }
      }

      if (e.key === "Tab") {
        e.preventDefault();
        if (e.shiftKey) {
          unindent(idx);
        } else {
          indent(idx);
        }
        return;
      }

      if (e.key === "ArrowUp") {
        if (idx > 0) {
          e.preventDefault();
          caretRef.current = getCaretPosition(e.currentTarget);
          setFocusIdx(idx - 1);
        }
        return;
      }

      if (e.key === "ArrowDown") {
        if (idx < linesRef.current.length - 1) {
          e.preventDefault();
          caretRef.current = getCaretPosition(e.currentTarget);
          setFocusIdx(idx + 1);
        }
        return;
      }
    },
    [indent, unindent, removeLine, mergeWithPrev],
  );

  // ── Touch/swipe handler ────────────────────────────────────────────────────

  const touchStartX = useRef<number>(0);
  const touchStartY = useRef<number>(0);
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
      // Only count horizontal swipe (dx > 40px, vertical movement < 20px)
      if (Math.abs(dx) > 40 && dy < 20) {
        swipeFired.current = true;
        if (dx > 0) {
          indent(idx);
        } else {
          unindent(idx);
        }
      }
    },
    [indent, unindent],
  );

  // ── ContentEditable input handler ─────────────────────────────────────────

  const handleInput = useCallback(
    (e: React.FormEvent<HTMLElement>, id: string) => {
      const text = e.currentTarget.textContent ?? "";
      updateText(id, text);
    },
    [updateText],
  );

  return {
    lines,
    focusIdx,
    lineRefs,
    setFocusIdx,
    handleKeyDown,
    handleTouchStart,
    handleTouchEnd,
    handleInput,
    indent,
    unindent,
    insertAfter,
  };
}

// ─── DOM caret helpers ───────────────────────────────────────────────────────

function getCaretPosition(el: HTMLElement): number {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return 0;
  const range = sel.getRangeAt(0);
  const pre = range.cloneRange();
  pre.selectNodeContents(el);
  pre.setEnd(range.endContainer, range.endOffset);
  return pre.toString().length;
}

function setCaretPosition(el: HTMLElement, pos: number) {
  const sel = window.getSelection();
  if (!sel) return;
  const text = el.textContent ?? "";
  const safePos = pos === Infinity ? text.length : Math.min(pos, text.length);
  const range = document.createRange();
  // Walk text nodes to find position
  let remaining = safePos;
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
