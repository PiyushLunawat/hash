import { Avatar } from "@/components/avatar";
import { ThemeToggle } from "@/components/theme-toggle";
import { features } from "@/config/features";
import { paths } from "@/config/paths";
import { cn } from "@/lib/utils";
import { RiArrowLeftSLine, RiHome5Line } from "@remixicon/react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

const apps = [{ name: "home", href: paths.home.getHref(), icon: RiHome5Line }, ...features];

/**
 * A small "<" tab on the right edge that slides out a panel listing every
 * page as an app-style grid, with the avatar on top and the theme switch below.
 */
export function FeaturePanel() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* Edge tab */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open pages panel"
        aria-expanded={open}
        aria-controls="feature-panel"
        className={cn(
          "fixed right-0 top-1/2 z-40 flex h-12 w-5 -translate-y-1/2 items-center justify-center",
          "rounded-l-md border border-r-0 border-border bg-background/80 backdrop-blur",
          "text-muted-foreground transition-all hover:w-6 hover:text-foreground cursor-pointer",
          "focus-visible:outline-none focus-visible:text-foreground",
          open && "pointer-events-none opacity-0",
        )}
      >
        <RiArrowLeftSLine size={16} aria-hidden />
      </button>

      {/* Backdrop */}
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={cn(
          "fixed inset-0 z-40 bg-black/40 transition-opacity duration-200",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      {/* Panel */}
      <aside
        id="feature-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Pages"
        inert={!open}
        className={cn(
          "fixed right-0 top-0 z-50 flex h-[100dvh] w-auto flex-col items-center gap-4 border-l border-border bg-background px-3 py-4 font-mono",
          "transition-transform duration-200 ease-out",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        {/* Top: Avatar */}
        <Avatar className="size-12" />

        {/* Middle: Feature buttons */}
        <nav aria-label="Pages" className="flex flex-1 flex-col items-center justify-center gap-2">
          {apps.map(({ name, href, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                to={href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                aria-label={name}
                className="group focus-visible:outline-none"
              >
                <span
                  className={cn(
                    "flex size-12 items-center justify-center rounded-lg border transition-colors",
                    active
                      ? "border-foreground/30 bg-foreground text-background"
                      : "border-border bg-muted text-muted-foreground group-hover:text-foreground group-focus-visible:border-ring",
                  )}
                >
                  <Icon size={20} aria-hidden />
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom: Theme toggle */}
        <ThemeToggle />
      </aside>
    </>
  );
}
