import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";
import { RiContrast2Fill, RiContrast2Line } from "@remixicon/react";

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export function ThemeToggle({ className, showLabel = false }: ThemeToggleProps) {
  const { theme, toggle } = useTheme();
  // In dark mode show the fill variant; in light mode show the line variant
  const Icon = theme === "dark" ? RiContrast2Fill : RiContrast2Line;
  const label = theme === "dark" ? "DARK MODE" : "LIGHT MODE";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
      className={cn(
        "flex items-center gap-2 cursor-pointer text-muted-foreground transition-colors hover:text-foreground",
        "focus-visible:outline-none focus-visible:text-foreground",
        className,
      )}
    >
      <Icon size={16} aria-hidden />
      {showLabel && (
        <span className="font-mono text-[10px] uppercase tracking-widest">{label}</span>
      )}
    </button>
  );
}
