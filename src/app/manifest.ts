import type { MetadataRoute } from "next";

/** Manifest de la PWA: permite instalar STUDYVERSE y es la base de la app de Android (TWA/Capacitor). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "STUDYVERSE — Tu plataforma inteligente de aprendizaje",
    short_name: "STUDYVERSE",
    description: "Profesor IA, exámenes, flashcards, resúmenes, planificador y gamificación para estudiar mejor.",
    lang: "es",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#07080d",
    theme_color: "#2563ff",
    categories: ["education", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Profesor IA", url: "/tutor", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Repasar flashcards", url: "/flashcards?review=1", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Planificador", url: "/planner", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
