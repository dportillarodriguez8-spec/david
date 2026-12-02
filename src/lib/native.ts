"use client";

/**
 * Integración nativa (solo cuando la web se ejecuta dentro de la app de Android/iOS).
 * En el navegador todas estas funciones no hacen nada.
 */
import { Capacitor } from "@capacitor/core";
import type { PlannerEvent } from "./types";
import { parseKey } from "./utils";

export const isNative = () => typeof window !== "undefined" && Capacitor.isNativePlatform();

/** Id numérico estable (las notificaciones nativas requieren enteros de 32 bits). */
function numericId(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return Math.abs(h % 2_000_000_000) + 1000;
}

const FOCUS_ID = 42;
const KIND = { exam: "Examen", task: "Tarea", session: "Sesión de estudio", goal: "Objetivo" } as const;

async function notificationsPlugin() {
  const { LocalNotifications } = await import("@capacitor/local-notifications");
  return LocalNotifications;
}

export async function ensureNotificationPermission(): Promise<boolean> {
  if (!isNative()) return false;
  const LN = await notificationsPlugin();
  let perm = await LN.checkPermissions();
  if (perm.display === "prompt" || perm.display === "prompt-with-rationale") perm = await LN.requestPermissions();
  return perm.display === "granted";
}

/**
 * Programa en el sistema los recordatorios del planificador para que lleguen
 * aunque la app esté cerrada. Se recalcula cada vez que cambian los eventos.
 */
export async function syncNativeReminders(events: PlannerEvent[]) {
  if (!isNative()) return;
  const LN = await notificationsPlugin();
  const pending = await LN.getPending();
  const ours = pending.notifications.filter((n) => n.id !== FOCUS_ID);
  if (ours.length) await LN.cancel({ notifications: ours.map((n) => ({ id: n.id })) });

  const now = Date.now();
  const list = events
    .filter((e) => e.remind && !e.done)
    .map((e) => {
      const [h, m] = (e.time ?? "09:00").split(":").map(Number);
      const at = parseKey(e.date);
      at.setHours(h, m, 0, 0);
      const fireAt = new Date(at.getTime() - e.remindMinutesBefore * 60_000);
      return { e, fireAt };
    })
    .filter(({ fireAt }) => fireAt.getTime() > now + 5_000)
    .slice(0, 60); // iOS admite como máximo 64 notificaciones programadas

  if (!list.length) return;
  if (!(await ensureNotificationPermission())) return;
  await LN.schedule({
    notifications: list.map(({ e, fireAt }) => ({
      id: numericId(e.id),
      title: `${KIND[e.type]}: ${e.title}`,
      body: e.remindMinutesBefore >= 1440 ? `Es ${e.remindMinutesBefore === 1440 ? "mañana" : "en unos días"}${e.time ? ` a las ${e.time}` : ""}. ¡Prepáralo con STUDYVERSE!` : e.time ? `Hoy a las ${e.time}` : "Hoy",
      schedule: { at: fireAt, allowWhileIdle: true },
      extra: { url: "/planner" },
    })),
  });
}

/** Aviso del sistema cuando termina el bloque de concentración (con la app en segundo plano). */
export async function scheduleFocusEnd(endsAt: number | null, phase: "work" | "short" | "long") {
  if (!isNative()) return;
  const LN = await notificationsPlugin();
  await LN.cancel({ notifications: [{ id: FOCUS_ID }] });
  if (!endsAt || endsAt <= Date.now()) return;
  if (!(await ensureNotificationPermission())) return;
  await LN.schedule({
    notifications: [
      {
        id: FOCUS_ID,
        title: phase === "work" ? "¡Bloque de concentración completado!" : "Descanso terminado",
        body: phase === "work" ? "Abre STUDYVERSE para registrar tu XP y descansar." : "Vuelve a concentrarte cuando quieras.",
        schedule: { at: new Date(endsAt), allowWhileIdle: true },
        extra: { url: "/planner?tab=focus" },
      },
    ],
  });
}

/** Ajustes al arrancar dentro de la app nativa: barra de estado, botón atrás, splash, toques en notificaciones. */
export async function initNative(navigate: (url: string) => void) {
  if (!isNative()) return () => {};
  const [{ App }, { StatusBar, Style }, { SplashScreen }, LN] = await Promise.all([
    import("@capacitor/app"),
    import("@capacitor/status-bar"),
    import("@capacitor/splash-screen"),
    notificationsPlugin(),
  ]);
  document.documentElement.classList.add("native");
  const applyBar = () => {
    const dark = document.documentElement.classList.contains("dark");
    StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => {});
    if (Capacitor.getPlatform() === "android") StatusBar.setBackgroundColor({ color: dark ? "#07080d" : "#f7f8fc" }).catch(() => {});
  };
  applyBar();
  const obs = new MutationObserver(applyBar);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  SplashScreen.hide().catch(() => {});

  const back = await App.addListener("backButton", ({ canGoBack }) => {
    if (canGoBack && location.pathname !== "/") history.back();
    else App.minimizeApp();
  });
  const tap = await LN.addListener("localNotificationActionPerformed", (a) => {
    const url = (a.notification.extra as { url?: string } | undefined)?.url;
    if (url) navigate(url);
  });
  return () => {
    obs.disconnect();
    back.remove();
    tap.remove();
  };
}
