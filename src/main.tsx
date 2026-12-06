import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AppProvider } from "./app";
import "./index.css";

// PWA support was removed. Unregister any service worker (and clear its
// caches) that an earlier version of the app installed in this browser.
if ("serviceWorker" in navigator) {
  void navigator.serviceWorker
    .getRegistrations()
    .then((regs) => regs.forEach((reg) => void reg.unregister()));
}
if ("caches" in window) {
  void caches
    .keys()
    .then((keys) => keys.forEach((key) => void caches.delete(key)));
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppProvider />
  </StrictMode>,
);
