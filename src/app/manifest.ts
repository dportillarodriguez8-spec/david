import type { MetadataRoute } from "next";
import { withBase } from "@/lib/utils";

export const dynamic = "force-static";

/** Manifest de la PWA: permite instalar STUDYVERSE y es la base de la app de Android (TWA/Capacitor). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: withBase("/"),
    name: "STUDYVERSE — Tu plataforma inteligente de aprendizaje",
    short_name: "STUDYVERSE",
    description: "Profesor IA, exámenes, flashcards, resúmenes, planificador y gamificación para estudiar mejor.",
    lang: "es",
    start_url: withBase("/"),
    scope: withBase("/"),
    display: "standalone",
    orientation: "portrait",
    background_color: "#07080d",
    theme_color: "#2563ff",
    categories: ["education", "productivity"],
    icons: [
      { src: withBase("/icons/icon-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
      { src: withBase("/icons/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
      { src: withBase("/icons/maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Profesor IA", url: withBase("/tutor"), icons: [{ src: withBase("/icons/icon-192.png"), sizes: "192x192" }] },
      { name: "Repasar flashcards", url: withBase("/flashcards?review=1"), icons: [{ src: withBase("/icons/icon-192.png"), sizes: "192x192" }] },
      { name: "Planificador", url: withBase("/planner"), icons: [{ src: withBase("/icons/icon-192.png"), sizes: "192x192" }] },
    ],
  };
}
