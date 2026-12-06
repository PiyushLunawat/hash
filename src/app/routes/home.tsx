import { paths } from "@/config/paths";
import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <div className="flex h-screen w-full items-center justify-center font-mono">
      <div className="flex flex-col gap-2 text-xs uppercase tracking-widest text-muted-foreground">
        <Link
          to={paths.drafts.root.getHref()}
          className="transition-colors hover:text-foreground"
        >
          → DRAFTS
        </Link>
      </div>
    </div>
  );
}
