"use client";

import { withBase } from "@/lib/utils";

import { AnimatePresence, motion } from "framer-motion";
import { Flame, Menu, Moon, Pause, Sun, Timer, X, Zap, FlaskConical, Trash2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { hasDemoData, useStore } from "@/lib/store";
import { currentStreak, levelInfo, totalXp } from "@/lib/gamification";
import { useStatus } from "@/lib/ai/client";
import { useHydrated } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { Button, LoadingBlock } from "@/components/ui";
import { NAV } from "./nav";
import { AchievementWatcher, CloudSync, FocusTicker, NativeSync, ReminderWatcher, StatusLoader, ThemeSync } from "./services";
import { toast } from "@/components/toast";

function Logo({ compact }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="STUDYVERSE, inicio">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={withBase("/icon.svg")} alt="" className="h-9 w-9 rounded-xl shadow-glow" />
      {!compact && <span className="font-display text-lg font-bold tracking-tight">STUDY<span className="gradient-text">VERSE</span></span>}
    </Link>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1" aria-label="Navegación principal">
      {NAV.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn("group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition", active ? "text-fg" : "text-muted hover:bg-surface-2 hover:text-fg")}
          >
            {active && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-xl border border-primary/20 bg-primary/10" transition={{ type: "spring", duration: 0.4 }} />}
            <Icon className={cn("relative h-[18px] w-[18px]", active && "text-primary")} />
            <span className="relative">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function FocusMini() {
  const focus = useStore((s) => s.focus);
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!focus.running) return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [focus.running]);
  if (!focus.running || !focus.endsAt) return null;
  const ms = Math.max(0, focus.endsAt - Date.now());
  const mm = String(Math.floor(ms / 60000)).padStart(2, "0");
  const ss = String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
  return (
    <Link href="/planner?tab=focus" className="flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent" title="Temporizador de concentración">
      {focus.phase === "work" ? <Timer className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
      <span className="tabular-nums">{mm}:{ss}</span>
    </Link>
  );
}

function ThemeToggle() {
  const theme = useStore((s) => s.theme);
  const setTheme = useStore((s) => s.setTheme);
  const [isDark, setIsDark] = useState(false);
  useEffect(() => setIsDark(document.documentElement.classList.contains("dark")), [theme]);
  return (
    <Button variant="ghost" size="icon" aria-label={isDark ? "Activar modo claro" : "Activar modo oscuro"} onClick={() => setTheme(isDark ? "light" : "dark")}>
      {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </Button>
  );
}

function TopStats() {
  const activities = useStore((s) => s.activities);
  const { level, progress } = useMemo(() => levelInfo(totalXp(activities)), [activities]);
  const streak = useMemo(() => currentStreak(activities), [activities]);
  return (
    <div className="flex items-center gap-2">
      <Link href="/achievements" className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-semibold" title={`Racha: ${streak.days} días${streak.activeToday ? "" : " (estudia hoy para mantenerla)"}`}>
        <Flame className={cn("h-4 w-4", streak.activeToday ? "text-orange-500" : "text-muted")} />
        <span className="tabular-nums">{streak.days}</span>
      </Link>
      <Link href="/achievements" className="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3 text-xs font-semibold" title="Nivel y experiencia">
        <span className="gradient-brand flex h-6 w-6 items-center justify-center rounded-full text-[11px] text-white">{level}</span>
        <span className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-surface-2 sm:block">
          <span className="gradient-brand block h-full" style={{ width: `${progress * 100}%` }} />
        </span>
        <Zap className="h-3.5 w-3.5 text-primary sm:hidden" />
      </Link>
    </div>
  );
}

function DemoBanner() {
  const state = useStore();
  const show = hasDemoData(state);
  if (!show) return null;
  return (
    <div className="mb-5 flex flex-col gap-2 rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-center gap-2 text-fg">
        <FlaskConical className="h-4 w-4 shrink-0 text-warning" />
        <span>
          Estás viendo <strong>datos de demostración</strong> (marcados con <span className="rounded bg-warning/20 px-1 text-[10px] font-bold text-warning">DEMO</span>). No son resultados reales.
        </span>
      </p>
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          state.clearDemo();
          toast.success("Datos de demostración eliminados");
        }}
      >
        <Trash2 className="h-3.5 w-3.5" /> Quitar demo
      </Button>
    </div>
  );
}

function AIModeBadge() {
  const { loaded, ai } = useStatus();
  if (!loaded) return null;
  return (
    <Link
      href="/profile#conexiones"
      className={cn("hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold md:flex", ai ? "bg-success/10 text-success" : "bg-warning/10 text-warning")}
      title={ai ? "IA conectada" : "Sin API de IA: modo demostración"}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", ai ? "bg-success" : "bg-warning")} />
      {ai ? "IA activa" : "Modo demo"}
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const profile = useStore((s) => s.profile);
  const router = useRouter();
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    if (hydrated && !profile) router.replace("/welcome");
  }, [hydrated, profile, router]);

  useEffect(() => setDrawer(false), [pathname]);

  const services = (
    <>
      <ThemeSync />
      <StatusLoader />
      <CloudSync />
      <ReminderWatcher />
      <AchievementWatcher />
      <FocusTicker />
      <NativeSync />
    </>
  );

  if (!hydrated || !profile) {
    return (
      <>
        {services}
        <div className="flex min-h-dvh items-center justify-center">
          <LoadingBlock label="Preparando tu espacio de estudio…" />
        </div>
      </>
    );
  }

  const mobileItems = NAV.filter((n) => n.mobile);

  return (
    <div className="min-h-dvh">
      {services}
      {/* Fondo decorativo */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/3 h-[420px] w-[420px] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute -bottom-40 right-0 h-[380px] w-[380px] rounded-full bg-accent/10 blur-[120px]" />
      </div>

      {/* Menú lateral (escritorio) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-surface/80 px-4 py-5 backdrop-blur-xl lg:flex">
        <div className="mb-8 px-2">
          <Logo />
        </div>
        <div className="flex-1 overflow-y-auto">
          <NavLinks />
        </div>
        <Link href="/profile" className="mt-4 flex items-center gap-3 rounded-xl border border-border bg-surface-2/60 p-3 transition hover:border-primary/30">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-xl">{profile.avatar}</span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{profile.name}</span>
            <span className="block truncate text-xs text-muted">{profile.course}</span>
          </span>
        </Link>
      </aside>

      {/* Cajón móvil */}
      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)}>
            <motion.aside
              className="h-full w-72 border-r border-border bg-surface px-4 pb-5 pt-[calc(env(safe-area-inset-top)+1.25rem)]"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex items-center justify-between px-2">
                <Logo />
                <Button variant="ghost" size="icon" onClick={() => setDrawer(false)} aria-label="Cerrar menú">
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <NavLinks onNavigate={() => setDrawer(false)} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="lg:pl-64">
        {/* Barra superior */}
        <header className="sticky top-0 z-20 border-b border-border/60 bg-bg/75 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
            <div className="flex items-center gap-2 lg:hidden">
              <Button variant="ghost" size="icon" onClick={() => setDrawer(true)} aria-label="Abrir menú">
                <Menu className="h-5 w-5" />
              </Button>
              <Logo compact />
            </div>
            <div className="hidden lg:block" />
            <div className="flex items-center gap-2">
              <AIModeBadge />
              <FocusMini />
              <TopStats />
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:pb-12">
          {!pathname.startsWith("/tutor") && <DemoBanner />}
          <motion.div key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: "easeOut" }}>
            {children}
          </motion.div>
        </main>
      </div>

      {/* Barra inferior (móvil) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden" aria-label="Navegación rápida">
        <div className="grid grid-cols-5">
          {mobileItems.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={cn("flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium", active ? "text-primary" : "text-muted")}>
                <Icon className="h-5 w-5" />
                {item.label.replace("Profesor IA", "Profesor")}
              </Link>
            );
          })}
          <button onClick={() => setDrawer(true)} className="flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium text-muted">
            <Menu className="h-5 w-5" />
            Más
          </button>
        </div>
      </nav>
    </div>
  );
}
