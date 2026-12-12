import { Avatar } from "@/components/avatar";
import { features } from "@/config/features";
import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <div className="relative flex h-[100dvh] w-full items-center justify-center bg-background font-mono">
      {/* Transparent header floating over the page */}
      <header className="absolute inset-x-0 top-0 flex items-center justify-between bg-transparent px-4 py-3 md:px-6">
        <span className="text-sm font-semibold tracking-widest text-foreground select-none">/&gt;</span>
        <Avatar className="size-8" />
      </header>

      <nav className="flex flex-col gap-2 text-xs uppercase tracking-widest text-muted-foreground">
        {features.map((f) => (
          <Link key={f.href} to={f.href} className="transition-colors hover:text-foreground">
            → {f.name}
          </Link>
        ))}
      </nav>
    </div>
  );
}
