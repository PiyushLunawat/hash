import { LivePlayer, labelFor, useLive } from "@/features/live";
import { cn } from "@/lib/utils";
import { useState } from "react";

export default function LivePage() {
  const { current, links, loading, error, play, select, remove, stop } = useLive();
  const [input, setInput] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (play(input)) setInput("");
  }

  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-background font-mono">
      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="flex shrink-0 items-center gap-3 border-b border-border px-3 py-2 md:px-4">
        <span className="text-sm font-semibold uppercase tracking-widest text-foreground">
          LIVE
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 p-3 md:p-6">
        {/* ── Paste box ────────────────────────────────────────── */}
        <form onSubmit={submit} className="flex flex-col gap-1.5">
          <div className="flex gap-2">
            <input
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="> paste an embed link or <iframe> code"
              aria-label="Embed link or iframe code"
              spellCheck={false}
              className={cn(
                "h-9 min-w-0 flex-1 border border-border bg-transparent px-3",
                "text-xs text-foreground outline-none placeholder:text-muted-foreground/40",
                "focus:border-foreground/30",
                error && "border-destructive/60",
              )}
            />
            <button
              type="submit"
              className={cn(
                "h-9 shrink-0 border border-border px-4 cursor-pointer",
                "text-xs uppercase tracking-widest text-muted-foreground",
                "transition-colors hover:border-foreground/30 hover:text-foreground active:opacity-60",
              )}
            >
              [▶] PLAY
            </button>
          </div>
          {error && (
            <p role="alert" className="text-[10px] uppercase tracking-widest text-destructive">
              {error}
            </p>
          )}
        </form>

        {/* ── Player ───────────────────────────────────────────── */}
        {current ? (
          <div className="flex flex-col gap-1.5">
            <LivePlayer src={current} />
            <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-widest text-muted-foreground/50">
              <span className="truncate normal-case">{labelFor(current)}</span>
              <button
                type="button"
                onClick={stop}
                className="shrink-0 cursor-pointer transition-colors hover:text-destructive"
              >
                [■] STOP
              </button>
            </div>
          </div>
        ) : (
          <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 border border-dashed border-border text-center">
            <p className="text-xs uppercase tracking-widest text-muted-foreground/50">NOTHING PLAYING</p>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground/30">
              YOUTUBE · TWITCH · VIMEO · ANY EMBED
            </p>
          </div>
        )}

        {/* ── Saved (stored in the DB) ─────────────────────────── */}
        {loading ? (
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground/50 animate-pulse">
            LOADING SAVED...
          </p>
        ) : links.length > 0 && (
          <section className="flex flex-col gap-1">
            <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground/50">
              SAVED [{links.length}]
            </h2>
            <ul className="flex flex-col border-t border-border">
              {links.map((link) => (
                <li key={link.id} className="flex items-center border-b border-border">
                  <button
                    type="button"
                    onClick={() => select(link.src)}
                    className={cn(
                      "min-w-0 flex-1 truncate px-2 py-1.5 text-left text-[11px] cursor-pointer transition-colors",
                      link.src === current
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {link.src === current ? "→ " : "  "}
                    {labelFor(link.src)}
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(link)}
                    aria-label={`Delete ${labelFor(link.src)}`}
                    title="Delete from saved"
                    className="shrink-0 px-2 py-1.5 text-[10px] text-muted-foreground/50 cursor-pointer transition-colors hover:text-destructive"
                  >
                    [X]
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
