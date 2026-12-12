import { withEmbedParent } from "../live.utils";

interface LivePlayerProps {
  src: string;
}

/** 16:9 frame for a pasted embed. `key={src}` on the iframe forces a clean reload. */
export function LivePlayer({ src }: LivePlayerProps) {
  return (
    <div className="relative w-full overflow-hidden border border-border bg-black aspect-video">
      <iframe
        key={src}
        src={withEmbedParent(src)}
        title="Live video"
        className="absolute inset-0 h-full w-full"
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        // Lets the player run, but blocks it from navigating this page or opening popups uninvited.
        sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
      />
    </div>
  );
}
