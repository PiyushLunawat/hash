export interface LiveLink {
  id: string;
  src: string;
  createdAt: number;
  updatedAt: number;
}

// Same as drafts.api.ts: in dev, Vite proxies /api to the local server.
const API_URL = import.meta.env.PROD
  ? (import.meta.env.VITE_APP_API_URL as string)
  : "";
const BASE = `${API_URL}/api/lives`;

function headers(): HeadersInit {
  return {
    "Content-Type": "application/json",
    "x-api-key": import.meta.env.VITE_APP_SECRET_KEY as string,
  };
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`[api] ${res.status} ${text}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export async function fetchLiveLinks(): Promise<LiveLink[]> {
  return handle<LiveLink[]>(await fetch(BASE, { headers: headers() }));
}

/** Saves the link, or bumps it to the top if it is already saved. */
export async function saveLiveLink(src: string): Promise<LiveLink> {
  return handle<LiveLink>(
    await fetch(BASE, { method: "POST", headers: headers(), body: JSON.stringify({ src }) }),
  );
}

export async function deleteLiveLink(id: string): Promise<void> {
  return handle<void>(await fetch(`${BASE}/${id}`, { method: "DELETE", headers: headers() }));
}
