import { useEffect, useState } from "react";
import { deleteLiveLink, fetchLiveLinks, saveLiveLink, type LiveLink } from "../live.api";
import { parseEmbed } from "../live.utils";

// What is playing right now is per-browser UI state; the saved list lives in the DB.
const CURRENT_KEY = "hash:live:current";

function message(err: unknown, fallback: string) {
  return err instanceof Error ? err.message : fallback;
}

export function useLive() {
  const [current, setCurrentState] = useState<string | null>(() => localStorage.getItem(CURRENT_KEY));
  const [links, setLinks] = useState<LiveLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLiveLinks()
      .then(setLinks)
      .catch((err: unknown) => setError(message(err, "Failed to load saved links")))
      .finally(() => setLoading(false));
  }, []);

  function setCurrent(src: string | null) {
    setCurrentState(src);
    if (src) localStorage.setItem(CURRENT_KEY, src);
    else localStorage.removeItem(CURRENT_KEY);
  }

  /** Parse what was pasted, play it, and save it. Returns false if it wasn't a usable link. */
  function play(input: string): boolean {
    const result = parseEmbed(input);
    if (!result.ok) {
      setError(result.error);
      return false;
    }
    setError(null);
    setCurrent(result.src);
    saveLiveLink(result.src)
      .then((saved) => setLinks((prev) => [saved, ...prev.filter((l) => l.id !== saved.id)]))
      .catch((err: unknown) => setError(message(err, "Failed to save link")));
    return true;
  }

  function select(src: string) {
    setError(null);
    setCurrent(src);
  }

  async function remove(link: LiveLink) {
    const before = links;
    setLinks((prev) => prev.filter((l) => l.id !== link.id));
    if (current === link.src) setCurrent(null);
    try {
      await deleteLiveLink(link.id);
    } catch (err) {
      setLinks(before); // put it back so the list matches the DB
      setError(message(err, "Failed to delete link"));
    }
  }

  const stop = () => setCurrent(null);

  return { current, links, loading, error, play, select, remove, stop };
}
