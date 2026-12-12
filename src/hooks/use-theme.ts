import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

// Same key index.html reads before React loads, so the first paint is already themed.
const STORAGE_KEY = "hash:theme";
const listeners = new Set<() => void>();

function read(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function setTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
  localStorage.setItem(STORAGE_KEY, theme);
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Current theme, shared by every toggle on the page. */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, read);
  const toggle = () => setTheme(theme === "dark" ? "light" : "dark");
  return { theme, setTheme, toggle };
}
