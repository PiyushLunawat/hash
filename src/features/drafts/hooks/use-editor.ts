import { useCallback, useEffect, useRef, useState } from "react";

export interface EditorState {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  align: "left" | "center" | "right";
  heading: "p" | "h1" | "h2" | "h3" | "h4";
  fontSize: string;
  canUndo: boolean;
  canRedo: boolean;
  isLink: boolean;
}

const DEFAULT_STATE: EditorState = {
  bold: false,
  italic: false,
  underline: false,
  strikethrough: false,
  align: "left",
  heading: "p",
  fontSize: "14",
  canUndo: false,
  canRedo: false,
  isLink: false,
};

export const FONT_SIZES = ["10", "12", "14", "16", "18", "20", "24", "28", "32"] as const;

function queryState(el: HTMLElement): EditorState {
  const bold = document.queryCommandState("bold");
  const italic = document.queryCommandState("italic");
  const underline = document.queryCommandState("underline");
  const strikethrough = document.queryCommandState("strikeThrough");

  // Alignment
  const alignCenter = document.queryCommandState("justifyCenter");
  const alignRight = document.queryCommandState("justifyRight");
  const align = alignRight ? "right" : alignCenter ? "center" : "left";

  // Heading — walk up from selection
  const sel = window.getSelection();
  let heading: EditorState["heading"] = "p";
  let fontSize = "14";
  let isLink = false;

  if (sel && sel.rangeCount > 0) {
    let node: Node | null = sel.getRangeAt(0).commonAncestorContainer;
    while (node && node !== el) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const tag = (node as Element).tagName.toLowerCase();
        if (tag === "h1") { heading = "h1"; break; }
        if (tag === "h2") { heading = "h2"; break; }
        if (tag === "h3") { heading = "h3"; break; }
        if (tag === "h4") { heading = "h4"; break; }
        if (tag === "a") isLink = true;
      }
      node = node.parentNode;
    }

    // Font size from computed style
    const anchor = sel.anchorNode;
    if (anchor) {
      const el2 = anchor.nodeType === Node.ELEMENT_NODE
        ? (anchor as HTMLElement)
        : anchor.parentElement;
      if (el2) {
        const computed = window.getComputedStyle(el2).fontSize;
        if (computed) {
          const px = parseFloat(computed);
          if (!isNaN(px)) fontSize = String(Math.round(px));
        }
      }
    }
  }

  // Undo/redo availability
  const canUndo = document.queryCommandEnabled("undo");
  const canRedo = document.queryCommandEnabled("redo");

  return { bold, italic, underline, strikethrough, align, heading, fontSize, canUndo, canRedo, isLink };
}

interface Options {
  onChange: (html: string) => void;
}

export function useEditor({ onChange }: Options) {
  const editorRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const [state, setState] = useState<EditorState>(DEFAULT_STATE);

  // Refresh toolbar state on selection change / keyup
  const refreshState = useCallback(() => {
    if (!editorRef.current) return;
    setState(queryState(editorRef.current));
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", refreshState);
    return () => document.removeEventListener("selectionchange", refreshState);
  }, [refreshState]);

  // Emit HTML on any input
  const handleInput = useCallback(() => {
    if (!editorRef.current) return;
    onChangeRef.current(editorRef.current.innerHTML);
    refreshState();
  }, [refreshState]);

  // ── Commands ──────────────────────────────────────────────────────────────

  const exec = useCallback((cmd: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    if (editorRef.current) onChangeRef.current(editorRef.current.innerHTML);
    refreshState();
  }, [refreshState]);

  const toggleBold        = useCallback(() => exec("bold"), [exec]);
  const toggleItalic      = useCallback(() => exec("italic"), [exec]);
  const toggleUnderline   = useCallback(() => exec("underline"), [exec]);
  const toggleStrike      = useCallback(() => exec("strikeThrough"), [exec]);
  const alignLeft         = useCallback(() => exec("justifyLeft"), [exec]);
  const alignCenter       = useCallback(() => exec("justifyCenter"), [exec]);
  const alignRight        = useCallback(() => exec("justifyRight"), [exec]);
  const undo              = useCallback(() => exec("undo"), [exec]);
  const redo              = useCallback(() => exec("redo"), [exec]);

  const setHeading = useCallback((tag: EditorState["heading"]) => {
    editorRef.current?.focus();
    // formatBlock wraps the current block in the given tag
    document.execCommand("formatBlock", false, tag === "p" ? "p" : tag);
    if (editorRef.current) onChangeRef.current(editorRef.current.innerHTML);
    refreshState();
  }, [refreshState]);

  const setFontSize = useCallback((px: string) => {
    editorRef.current?.focus();
    // execCommand fontSize uses 1-7 scale — we use a span with inline style instead
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    const span = document.createElement("span");
    span.style.fontSize = `${px}px`;
    try {
      range.surroundContents(span);
    } catch {
      // Partial selection across elements — fallback
      const fragment = range.extractContents();
      span.appendChild(fragment);
      range.insertNode(span);
    }
    sel.removeAllRanges();
    const newRange = document.createRange();
    newRange.selectNodeContents(span);
    sel.addRange(newRange);
    if (editorRef.current) onChangeRef.current(editorRef.current.innerHTML);
    refreshState();
  }, [refreshState]);

  const insertLink = useCallback((url: string, text?: string) => {
    editorRef.current?.focus();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    if (sel.isCollapsed) {
      // No selection — insert anchor with text
      const a = document.createElement("a");
      a.href = url;
      a.textContent = text || url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      sel.getRangeAt(0).insertNode(a);
    } else {
      document.execCommand("createLink", false, url);
      // Set target on the created link
      const a = sel.anchorNode?.parentElement?.closest("a");
      if (a) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    }
    if (editorRef.current) onChangeRef.current(editorRef.current.innerHTML);
    refreshState();
  }, [refreshState]);

  const toggleCheckbox = useCallback(() => {
    editorRef.current?.focus();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;

    // Check if current line already has a checkbox wrapper
    let node: Node | null = sel.getRangeAt(0).commonAncestorContainer;
    while (node && node !== editorRef.current) {
      if (
        node.nodeType === Node.ELEMENT_NODE &&
        (node as Element).classList.contains("editor-checkbox-line")
      ) {
        // Remove checkbox — unwrap
        const parent = node.parentNode;
        const textNode = document.createTextNode(
          (node as HTMLElement).querySelector(".editor-checkbox-text")?.textContent ?? "",
        );
        parent?.replaceChild(textNode, node);
        if (editorRef.current) onChangeRef.current(editorRef.current.innerHTML);
        refreshState();
        return;
      }
      node = node.parentNode;
    }

    // Insert checkbox line
    const range = sel.getRangeAt(0);
    // Get the block element containing the selection
    let block: Node | null = sel.anchorNode;
    while (block && block !== editorRef.current && block.nodeType !== Node.ELEMENT_NODE) {
      block = block.parentNode;
    }
    if (!block || block === editorRef.current) {
      // Wrap selection in a div
      const wrapper = document.createElement("div");
      wrapper.className = "editor-checkbox-line";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.className = "editor-checkbox";
      const span = document.createElement("span");
      span.className = "editor-checkbox-text";
      try {
        const content = range.extractContents();
        span.appendChild(content);
      } catch {
        span.textContent = sel.toString();
      }
      wrapper.appendChild(cb);
      wrapper.appendChild(span);
      range.insertNode(wrapper);
    } else {
      const wrapper = document.createElement("div");
      wrapper.className = "editor-checkbox-line";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.className = "editor-checkbox";
      const span = document.createElement("span");
      span.className = "editor-checkbox-text";
      span.textContent = (block as HTMLElement).textContent ?? "";
      wrapper.appendChild(cb);
      wrapper.appendChild(span);
      (block as HTMLElement).replaceWith(wrapper);
    }

    if (editorRef.current) onChangeRef.current(editorRef.current.innerHTML);
    refreshState();
  }, [refreshState]);

  return {
    editorRef,
    state,
    handleInput,
    toggleBold,
    toggleItalic,
    toggleUnderline,
    toggleStrike,
    alignLeft,
    alignCenter,
    alignRight,
    undo,
    redo,
    setHeading,
    setFontSize,
    insertLink,
    toggleCheckbox,
    refreshState,
  };
}
