export type ParseResult =
  | { ok: true; src: string }
  | { ok: false; error: string };

/**
 * Turn whatever the user pasted — a full `<iframe ...>` snippet, an embed URL,
 * or a normal watch/channel URL — into a URL that can go in an iframe's `src`.
 */
export function parseEmbed(input: string): ParseResult {
  const raw = input.trim();
  if (!raw) return { ok: false, error: "Paste a link or iframe code" };

  let candidate = raw;
  if (/<iframe[\s>]/i.test(raw)) {
    const iframe = new DOMParser()
      .parseFromString(raw, "text/html")
      .querySelector("iframe");
    const src = iframe?.getAttribute("src");
    if (!src) return { ok: false, error: "No src found in the iframe code" };
    candidate = src;
  }

  // Allow protocol-relative (//host/path) and bare domains (youtube.com/...)
  if (candidate.startsWith("//")) candidate = `https:${candidate}`;
  else if (!/^[a-z][a-z0-9+.-]*:/i.test(candidate)) candidate = `https://${candidate}`;

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return { ok: false, error: "That doesn't look like a valid link" };
  }
  // Block javascript:, data:, etc. — only real web pages go in the frame.
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return { ok: false, error: "Only http(s) links are supported" };
  }

  return { ok: true, src: toEmbedUrl(url) };
}

/** Rewrite common watch/channel URLs to their embeddable player URL. */
function toEmbedUrl(url: URL): string {
  const host = url.hostname.replace(/^(www\.|m\.)/, "");
  const parts = url.pathname.split("/").filter(Boolean);

  // YouTube
  if (host === "youtu.be" && parts[0]) {
    return `https://www.youtube.com/embed/${parts[0]}`;
  }
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (parts[0] === "embed") return url.toString();
    const v = url.searchParams.get("v");
    if (parts[0] === "watch" && v) return `https://www.youtube.com/embed/${v}`;
    if ((parts[0] === "live" || parts[0] === "shorts") && parts[1]) {
      return `https://www.youtube.com/embed/${parts[1]}`;
    }
  }

  // Twitch: saved without `parent`; withEmbedParent() adds it at play time
  if (host === "twitch.tv" && parts[0]) {
    if (parts[0] === "videos" && parts[1]) {
      return `https://player.twitch.tv/?video=${parts[1]}`;
    }
    return `https://player.twitch.tv/?channel=${parts[0]}`;
  }
  if (host === "player.twitch.tv") {
    url.searchParams.delete("parent");
    return url.toString();
  }

  // Vimeo
  if (host === "vimeo.com" && /^\d+$/.test(parts[0] ?? "")) {
    return `https://player.vimeo.com/video/${parts[0]}`;
  }

  return url.toString();
}

/**
 * Twitch only plays when `parent` names the site embedding it, so it is added
 * here, at play time, for whichever host (localhost, surge.sh) is showing it.
 */
export function withEmbedParent(src: string): string {
  try {
    const url = new URL(src);
    if (url.hostname !== "player.twitch.tv") return src;
    url.searchParams.set("parent", window.location.hostname);
    return url.toString();
  } catch {
    return src;
  }
}

/** Short label for the recent list, e.g. "youtube.com/embed/abc123". */
export function labelFor(src: string): string {
  try {
    const url = new URL(src);
    return `${url.hostname.replace(/^www\./, "")}${url.pathname}`.replace(/\/$/, "");
  } catch {
    return src;
  }
}
