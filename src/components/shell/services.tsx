"use client";

import { withBase } from "@/lib/utils";

import { useEffect, useRef } from "react";
import { create } from "zustand";
import type { Session } from "@supabase/supabase-js";
import { phaseMs, pickData, useStore } from "@/lib/store";
import { achievementStatus, FOCUS_XP } from "@/lib/gamification";
import { getSupabase } from "@/lib/supabase/client";
import { fetchRemote, pushRemote } from "@/lib/supabase/sync";
import { toast } from "@/components/toast";
import { parseKey } from "@/lib/utils";
import { useStatus } from "@/lib/ai/client";
import { useHydrated } from "@/lib/hooks";
import { initNative, isNative, scheduleFocusEnd, syncNativeReminders } from "@/lib/native";
import { useRouter } from "next/navigation";

/* ───────────────────────── Tema ───────────────────────── */
export function ThemeSync() {
  const theme = useStore((s) => s.theme);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => document.documentElement.classList.toggle("dark", theme === "dark" || (theme === "system" && mq.matches));
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);
  return null;
}

/* ─────────────────────── Nube (Supabase) ─────────────────────── */
type CloudStatus = "off" | "signed-out" | "syncing" | "synced" | "error";
interface CloudState {
  status: CloudStatus;
  email: string | null;
  userId: string | null;
  error: string | null;
  lastSync: string | null;
  set: (p: Partial<CloudState>) => void;
}
export const useCloud = create<CloudState>((set) => ({ status: "off", email: null, userId: null, error: null, lastSync: null, set: (p) => set(p) }));

export function CloudSync() {
  const hydrated = useHydrated();
  const updatedAt = useStore((s) => s.updatedAt);
  const userId = useCloud((s) => s.userId);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipNextPush = useRef(false);

  // Sesión y descarga inicial
  useEffect(() => {
    if (!hydrated) return;
    const sb = getSupabase();
    if (!sb) {
      useCloud.getState().set({ status: "off" });
      return;
    }
    const onSession = async (session: Session | null) => {
      if (!session) {
        useCloud.getState().set({ status: "signed-out", email: null, userId: null });
        return;
      }
      const uid = session.user.id;
      useCloud.getState().set({ status: "syncing", email: session.user.email ?? null, userId: uid, error: null });
      try {
        const remote = await fetchRemote(uid);
        const local = pickData(useStore.getState());
        if (remote && remote.data && new Date(remote.updated_at) > new Date(local.updatedAt)) {
          skipNextPush.current = true;
          useStore.getState().importData({ ...remote.data, focus: local.focus, updatedAt: remote.updated_at });
        } else if (local.profile) {
          await pushRemote(uid, local);
        }
        useCloud.getState().set({ status: "synced", lastSync: new Date().toISOString() });
      } catch (e) {
        useCloud.getState().set({ status: "error", error: (e as Error).message });
      }
    };
    sb.auth.getSession().then(({ data }) => onSession(data.session));
    const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") onSession(session);
    });
    return () => sub.subscription.unsubscribe();
  }, [hydrated]);

  // Subida con retardo tras cada cambio
  useEffect(() => {
    if (!userId || !hydrated) return;
    if (skipNextPush.current) {
      skipNextPush.current = false;
      return;
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try {
        useCloud.getState().set({ status: "syncing" });
        await pushRemote(userId, pickData(useStore.getState()));
        useCloud.getState().set({ status: "synced", lastSync: new Date().toISOString(), error: null });
      } catch (e) {
        useCloud.getState().set({ status: "error", error: (e as Error).message });
      }
    }, 2000);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [updatedAt, userId, hydrated]);

  return null;
}

/* ─────────────────────── Notificaciones ─────────────────────── */
export function notify(title: string, body: string, url = "/") {
  try {
    if (!("Notification" in window) || Notification.permission !== "granted" || document.visibilityState === "visible") return;
    // En Android, Chrome solo permite notificaciones a través del service worker.
    if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then((reg) => reg.showNotification(title, { body, icon: withBase("/icons/icon-192.png"), badge: withBase("/icons/icon-192.png"), data: { url: withBase(url) } }));
    } else {
      new Notification(title, { body, icon: withBase("/icons/icon-192.png") });
    }
  } catch {
    /* sin notificaciones del sistema: quedan los avisos dentro de la app */
  }
}

export function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.25, 0.5].forEach((t, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = [660, 880, 990][i];
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.22);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.25);
    });
    setTimeout(() => ctx.close(), 1200);
  } catch {
    /* sin audio */
  }
}

/* ─────────────────────── Recordatorios ─────────────────────── */
export function ReminderWatcher() {
  const hydrated = useHydrated();
  useEffect(() => {
    if (!hydrated) return;
    const check = () => {
      const { events, updateEvent } = useStore.getState();
      const now = Date.now();
      for (const e of events) {
        if (!e.remind || e.done || e.notified) continue;
        const [h, m] = (e.time ?? "09:00").split(":").map(Number);
        const at = parseKey(e.date);
        at.setHours(h, m, 0, 0);
        const remindAt = at.getTime() - e.remindMinutesBefore * 60_000;
        if (now >= remindAt && now <= at.getTime() + 3_600_000) {
          const kind = { exam: "Examen", task: "Tarea", session: "Sesión de estudio", goal: "Objetivo" }[e.type];
          const when = e.remindMinutesBefore >= 1440 ? "mañana" : e.time ? `a las ${e.time}` : "hoy";
          toast.reminder(`${kind}: ${e.title}`, `Recordatorio — ${when}`);
          notify(`${kind}: ${e.title}`, `Recordatorio — ${when}`);
          updateEvent(e.id, { notified: true });
        }
      }
    };
    check();
    const id = setInterval(check, 30_000);
    return () => clearInterval(id);
  }, [hydrated]);
  return null;
}

/* ─────────────────────── Logros nuevos ─────────────────────── */
export function AchievementWatcher() {
  const s = useStore();
  const hydrated = useHydrated();
  const { seenAchievements, markAchievementsSeen } = s;
  const statusKey = s.activities.length + s.exams.length + s.cards.length + Object.keys(s.lessonProgress).length + s.events.filter((e) => e.done).length + s.summaries.length;
  useEffect(() => {
    if (!hydrated || !s.profile) return;
    const unlocked = achievementStatus(s).filter((a) => a.unlocked && !seenAchievements.includes(a.id));
    if (!unlocked.length) return;
    unlocked.slice(0, 3).forEach((a) => toast.achievement(`¡Logro desbloqueado: ${a.title}!`, a.description));
    markAchievementsSeen(unlocked.map((a) => a.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, statusKey]);
  return null;
}

/* ───────────── Temporizador de concentración (global) ───────────── */
export function FocusTicker() {
  const running = useStore((s) => s.focus.running);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const { focus, focusSettings, setFocus, addActivity } = useStore.getState();
      if (!focus.running || !focus.endsAt || Date.now() < focus.endsAt) return;
      if (focusSettings.sound) beep();
      if (focus.phase === "work") {
        const cycle = focus.cycle + 1;
        addActivity({ type: "focus", subject: focus.subject, minutes: focusSettings.workMin, xp: FOCUS_XP, label: `Concentración: ${focusSettings.workMin} min${focus.subject ? ` · ${focus.subject}` : ""}` });
        const next = cycle % focusSettings.cyclesBeforeLong === 0 ? "long" : "short";
        setFocus({ phase: next, running: false, endsAt: null, cycle, remainingMs: phaseMs(next, focusSettings) });
        toast.success(`¡Bloque completado! +${FOCUS_XP} XP`, next === "long" ? "Te has ganado un descanso largo." : "Toca un descanso corto.");
        notify("¡Bloque de concentración completado!", "Es hora de descansar.");
      } else {
        setFocus({ phase: "work", running: false, endsAt: null, remainingMs: phaseMs("work", focusSettings) });
        toast.info("Descanso terminado", "Cuando quieras, empieza el siguiente bloque.");
        notify("Descanso terminado", "Vuelve a concentrarte cuando quieras.");
      }
    }, 500);
    return () => clearInterval(id);
  }, [running]);
  return null;
}

/* ─────────────────────── Estado del servidor ─────────────────────── */
export function StatusLoader() {
  const load = useStatus((s) => s.load);
  useEffect(() => {
    load();
  }, [load]);
  return null;
}

/* ─────────────────────── App nativa (Android / iOS) ─────────────────────── */
export function NativeSync() {
  const router = useRouter();
  const hydrated = useHydrated();
  const events = useStore((s) => s.events);
  const endsAt = useStore((s) => s.focus.endsAt);
  const phase = useStore((s) => s.focus.phase);

  useEffect(() => {
    if (!isNative()) return;
    let cleanup: (() => void) | undefined;
    initNative((url) => router.push(url)).then((c) => (cleanup = c));
    return () => cleanup?.();
  }, [router]);

  useEffect(() => {
    if (!hydrated || !isNative()) return;
    const t = setTimeout(() => syncNativeReminders(events).catch(() => {}), 800);
    return () => clearTimeout(t);
  }, [events, hydrated]);

  useEffect(() => {
    if (!isNative()) return;
    scheduleFocusEnd(endsAt, phase).catch(() => {});
  }, [endsAt, phase]);

  return null;
}
