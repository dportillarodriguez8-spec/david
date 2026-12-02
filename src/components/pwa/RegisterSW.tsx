"use client";

import { useEffect } from "react";

/** Registra el service worker (solo en producción, para no interferir con el modo desarrollo). */
export function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* sin service worker la app sigue funcionando online */
    });
  }, []);
  return null;
}
