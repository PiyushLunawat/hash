import avatarSrc from "@/assets/images/camila cabello.jpg";
import { cn } from "@/lib/utils";

export function Avatar({ className }: { className?: string }) {
  return (
    <img
      src={avatarSrc}
      alt="Profile"
      draggable={false}
      className={cn("aspect-square shrink-0 rounded-none object-cover", className)}
    />
  );
}
