import type { Draft } from "@/types/index";

// In dev, Vite proxies /api to the local server; in production, call the deployed API.
const API_URL = import.meta.env.PROD
  ? (import.meta.env.VITE_APP_API_URL as string)
  : "";
const BASE = `${API_URL}/api/drafts`;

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

export async function fetchDrafts(): Promise<Draft[]> {
  const res = await fetch(BASE, { headers: headers() });
  return handle<Draft[]>(res);
}

export async function createDraftApi(title = "Untitled"): Promise<Draft> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ title, content: "" }),
  });
  return handle<Draft>(res);
}

export async function updateDraftApi(
  id: string,
  patch: Partial<Pick<Draft, "title" | "content">>,
): Promise<Draft> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PATCH",
    headers: headers(),
    body: JSON.stringify(patch),
  });
  return handle<Draft>(res);
}

export async function deleteDraftApi(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "DELETE",
    headers: headers(),
  });
  return handle<void>(res);
}
