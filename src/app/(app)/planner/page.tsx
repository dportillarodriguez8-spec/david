"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bell, BellOff, BookOpen, CalendarDays, CalendarPlus, Check, ChevronLeft, ChevronRight, Clock, Coffee, Edit3, Flag, ListTodo, Pause, Play, RotateCcw, Settings2, SkipForward, Target, Timer, Trash2, Save } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { phaseMs, useStore } from "@/lib/store";
import type { EventType, PlannerEvent } from "@/lib/types";
import { FOCUS_XP } from "@/lib/gamification";
import { addDays, cn, dateKey, formatDateLong, relativeDay, todayKey, uid } from "@/lib/utils";
import { SUBJECTS, subjectColor } from "@/lib/constants";
import { ensureNotificationPermission, isNative } from "@/lib/native";
import { Badge, Button, Card, CardTitle, DemoBadge, EmptyState, Field, LoadingBlock, Modal, PageHeader, ProgressRing, Segmented, Toggle } from "@/components/ui";
import { toast } from "@/components/toast";

const TYPE_META: Record<EventType, { label: string; icon: typeof Flag; tone: string }> = {
  exam: { label: "Examen", icon: Flag, tone: "text-danger bg-danger/10" },
  task: { label: "Tarea", icon: ListTodo, tone: "text-primary bg-primary/10" },
  session: { label: "Sesión de estudio", icon: BookOpen, tone: "text-accent bg-accent/10" },
  goal: { label: "Objetivo", icon: Target, tone: "text-success bg-success/10" },
};

const REMIND_OPTIONS = [
  { v: 0, l: "A la hora" },
  { v: 10, l: "10 min antes" },
  { v: 30, l: "30 min antes" },
  { v: 60, l: "1 hora antes" },
  { v: 1440, l: "1 día antes" },
  { v: 4320, l: "3 días antes" },
];

type Draft = Omit<PlannerEvent, "id" | "done" | "notified"> & { id?: string };

const emptyDraft = (date = todayKey(), type: EventType = "task"): Draft => ({ type, title: "", subject: "", date, time: "", durationMin: 45, notes: "", remind: type === "exam", remindMinutesBefore: type === "exam" ? 1440 : 30 });

function PlannerInner() {
  const params = useSearchParams();
  const { events, profile, addEvent, updateEvent, deleteEvent } = useStore();
  const [tab, setTab] = useState<"calendar" | "pending" | "focus">((params.get("tab") as "focus") || "calendar");
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selected, setSelected] = useState(todayKey());
  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">("default");

  useEffect(() => {
    if (isNative()) {
      import("@capacitor/local-notifications").then(({ LocalNotifications }) =>
        LocalNotifications.checkPermissions().then((p) => setPerm(p.display === "granted" ? "granted" : p.display === "denied" ? "denied" : "default")),
      );
    } else setPerm("Notification" in window ? Notification.permission : "unsupported");
    const n = params.get("new") as EventType | null;
    if (n && TYPE_META[n]) setDraft(emptyDraft(todayKey(), n));
  }, [params]);

  const days = useMemo(() => {
    const start = addDays(month, -((month.getDay() + 6) % 7));
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [month]);

  const byDay = useMemo(() => {
    const m = new Map<string, PlannerEvent[]>();
    for (const e of events) m.set(e.date, [...(m.get(e.date) ?? []), e]);
    for (const list of m.values()) list.sort((a, b) => (a.time ?? "99").localeCompare(b.time ?? "99"));
    return m;
  }, [events]);

  const save = () => {
    if (!draft) return;
    const e: Record<string, string> = {};
    if (draft.title.trim().length < 2) e.title = "Escribe un título (mín. 2 caracteres).";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)) e.date = "Fecha no válida.";
    if (draft.time && !/^\d{2}:\d{2}$/.test(draft.time)) e.time = "Hora no válida.";
    if (draft.type === "session" && (!draft.durationMin || draft.durationMin < 5 || draft.durationMin > 600)) e.duration = "Entre 5 y 600 minutos.";
    if (draft.remind && draft.remindMinutesBefore < 1440 && !draft.time) e.time = "Indica la hora para avisarte con minutos de antelación.";
    setErrors(e);
    if (Object.keys(e).length) return;
    const clean = { ...draft, title: draft.title.trim(), subject: draft.subject || undefined, time: draft.time || undefined, notes: draft.notes?.trim() || undefined, durationMin: draft.type === "session" ? draft.durationMin : undefined };
    if (draft.id) updateEvent(draft.id, { ...clean, notified: false });
    else addEvent({ ...clean, id: uid("ev"), done: false });
    toast.success(draft.id ? "Cambios guardados" : `${TYPE_META[draft.type].label} añadido`, formatDateLong(draft.date));
    if (draft.remind && perm === "default") requestPerm();
    setSelected(draft.date);
    setDraft(null);
  };

  const requestPerm = async () => {
    if (isNative()) {
      const ok = await ensureNotificationPermission();
      setPerm(ok ? "granted" : "denied");
      if (ok) toast.success("Notificaciones activadas", "Te avisaremos aunque la app esté cerrada.");
      return;
    }
    if (!("Notification" in window)) return;
    const p = await Notification.requestPermission();
    setPerm(p);
    if (p === "granted") toast.success("Notificaciones activadas");
  };

  const toggleDone = (e: PlannerEvent) => {
    updateEvent(e.id, { done: !e.done });
    if (!e.done) toast.success("¡Hecho!", e.title);
  };

  const EventRow = ({ e, showDate }: { e: PlannerEvent; showDate?: boolean }) => {
    const M = TYPE_META[e.type];
    const overdue = !e.done && e.date < todayKey() && e.type !== "goal";
    return (
      <li className={cn("flex items-center gap-3 rounded-xl border p-3 transition", e.done ? "border-border opacity-60" : overdue ? "border-danger/30 bg-danger/5" : "border-border")}>
        <button onClick={() => toggleDone(e)} aria-label={e.done ? "Marcar como pendiente" : "Marcar como hecho"} className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition", e.done ? "border-success bg-success text-white" : "border-border hover:border-primary")}>
          {e.done && <Check className="h-4 w-4" />}
        </button>
        <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", M.tone)}><M.icon className="h-4 w-4" /></span>
        <div className="min-w-0 flex-1">
          <p className={cn("flex items-center gap-1.5 truncate text-sm font-medium", e.done && "line-through")}>{e.title} <DemoBadge show={!!e.demo} /></p>
          <p className="flex flex-wrap items-center gap-x-2 text-[11px] text-muted">
            {showDate && <span className={cn(overdue && "font-semibold text-danger")}>{overdue ? "Atrasado · " : ""}{relativeDay(e.date)}</span>}
            {e.time && <span><Clock className="mr-0.5 inline h-3 w-3" />{e.time}</span>}
            {e.durationMin && <span>{e.durationMin} min</span>}
            {e.subject && <span style={{ color: subjectColor(e.subject) }}>● {e.subject}</span>}
            {e.remind && !e.done && <Bell className="h-3 w-3" />}
          </p>
        </div>
        <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Editar" onClick={() => setDraft({ ...e })}><Edit3 className="h-4 w-4" /></Button>
        <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Eliminar" onClick={() => confirm(`¿Eliminar «${e.title}»?`) && deleteEvent(e.id)}><Trash2 className="h-4 w-4" /></Button>
      </li>
    );
  };

  const pending = events.filter((e) => !e.done).sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? "").localeCompare(b.time ?? ""));
  const overdue = pending.filter((e) => e.date < todayKey() && e.type !== "goal");
  const selectedEvents = byDay.get(selected) ?? [];

  return (
    <div>
      <PageHeader
        title="Planificador"
        subtitle="Organiza exámenes, tareas y sesiones de estudio. Te avisamos a tiempo."
        icon={<CalendarDays className="h-5 w-5" />}
        actions={
          <>
            {perm !== "granted" && perm !== "unsupported" && (
              <Button variant="outline" onClick={requestPerm}><Bell className="h-4 w-4" /> Activar avisos</Button>
            )}
            <Button onClick={() => setDraft(emptyDraft(selected))}><CalendarPlus className="h-4 w-4" /> Añadir</Button>
          </>
        }
      />
      <Segmented className="mb-6" value={tab} onChange={setTab} options={[{ value: "calendar", label: <><CalendarDays className="h-4 w-4" /> Calendario</> }, { value: "pending", label: <><ListTodo className="h-4 w-4" /> Pendientes {pending.length ? `(${pending.length})` : ""}</> }, { value: "focus", label: <><Timer className="h-4 w-4" /> Concentración</> }]} />

      {tab === "calendar" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="min-w-0 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold capitalize">{month.toLocaleDateString("es-ES", { month: "long", year: "numeric" })}</h2>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" aria-label="Mes anterior" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft className="h-5 w-5" /></Button>
                <Button variant="outline" size="sm" onClick={() => { const d = new Date(); setMonth(new Date(d.getFullYear(), d.getMonth(), 1)); setSelected(todayKey()); }}>Hoy</Button>
                <Button variant="ghost" size="icon" aria-label="Mes siguiente" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight className="h-5 w-5" /></Button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase text-muted">
              {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d) => <div key={d} className="py-1">{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {days.map((d) => {
                const k = dateKey(d);
                const list = byDay.get(k) ?? [];
                const inMonth = d.getMonth() === month.getMonth();
                const isToday = k === todayKey();
                const isSel = k === selected;
                return (
                  <button
                    key={k}
                    onClick={() => setSelected(k)}
                    onDoubleClick={() => setDraft(emptyDraft(k))}
                    className={cn("flex min-h-[54px] flex-col items-start rounded-xl border p-1.5 text-left transition sm:min-h-[84px]", isSel ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-transparent hover:bg-surface-2", !inMonth && "opacity-40")}
                    aria-label={`${formatDateLong(k)}, ${list.length} eventos`}
                  >
                    <span className={cn("flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold", isToday && "gradient-brand text-white")}>{d.getDate()}</span>
                    <span className="mt-0.5 hidden w-full flex-col gap-0.5 sm:flex">
                      {list.slice(0, 2).map((e) => (
                        <span key={e.id} className={cn("truncate rounded px-1 py-0.5 text-[10px] font-medium", TYPE_META[e.type].tone, e.done && "line-through opacity-60")}>{e.title}</span>
                      ))}
                      {list.length > 2 && <span className="text-[10px] text-muted">+{list.length - 2} más</span>}
                    </span>
                    <span className="mt-auto flex gap-0.5 sm:hidden">
                      {list.slice(0, 3).map((e) => <span key={e.id} className={cn("h-1.5 w-1.5 rounded-full", e.type === "exam" ? "bg-danger" : e.type === "session" ? "bg-accent" : e.type === "goal" ? "bg-success" : "bg-primary")} />)}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card>
            <CardTitle icon={<CalendarDays className="h-5 w-5" />} action={<Button size="sm" variant="ghost" onClick={() => setDraft(emptyDraft(selected))}><CalendarPlus className="h-4 w-4" /></Button>}>
              <span className="capitalize">{formatDateLong(selected)}</span>
            </CardTitle>
            {selectedEvents.length ? (
              <ul className="flex flex-col gap-2">{selectedEvents.map((e) => <EventRow key={e.id} e={e} />)}</ul>
            ) : (
              <EmptyState icon={<CalendarPlus className="h-6 w-6" />} title="Día libre" description="Añade un examen, una tarea o una sesión de estudio." action={<Button size="sm" onClick={() => setDraft(emptyDraft(selected))}>Añadir</Button>} />
            )}
          </Card>
        </div>
      )}

      {tab === "pending" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="min-w-0 lg:col-span-2">
            <CardTitle icon={<ListTodo className="h-5 w-5" />}>Pendientes</CardTitle>
            {pending.length ? <ul className="flex flex-col gap-2">{pending.map((e) => <EventRow key={e.id} e={e} showDate />)}</ul> : <EmptyState icon={<Check className="h-6 w-6" />} title="¡Todo al día!" description="No tienes tareas pendientes." />}
          </Card>
          <div className="flex min-w-0 flex-col gap-6">
            <Card>
              <CardTitle icon={<Flag className="h-5 w-5" />}>Resumen</CardTitle>
              <div className="grid grid-cols-2 gap-3 text-center">
                {(Object.keys(TYPE_META) as EventType[]).map((t) => (
                  <div key={t} className="rounded-xl bg-surface-2/60 p-3">
                    <p className="font-display text-2xl font-bold">{pending.filter((e) => e.type === t).length}</p>
                    <p className="text-xs text-muted">{TYPE_META[t].label}</p>
                  </div>
                ))}
              </div>
              {overdue.length > 0 && <p className="mt-3 rounded-xl bg-danger/10 p-3 text-sm text-danger">Tienes {overdue.length} elemento(s) atrasado(s).</p>}
            </Card>
            <Card>
              <CardTitle icon={perm === "granted" ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}>Recordatorios</CardTitle>
              <p className="text-sm text-muted">
                {perm === "granted" ? "Recibirás notificaciones del navegador y avisos dentro de la app." : perm === "denied" ? "Has bloqueado las notificaciones del navegador; verás los avisos dentro de la app mientras esté abierta." : perm === "unsupported" ? "Tu navegador no admite notificaciones; verás los avisos dentro de la app." : "Activa las notificaciones para recibir avisos aunque estés en otra pestaña."}
              </p>
              {perm === "default" && <Button className="mt-3" variant="outline" onClick={requestPerm}>Activar notificaciones</Button>}
              <p className="mt-3 text-[11px] text-muted">{isNative() ? "En la app, los recordatorios llegan aunque esté cerrada." : "En el navegador, los avisos funcionan mientras STUDYVERSE está abierto en alguna pestaña. Instala la app para recibirlos siempre."}</p>
            </Card>
          </div>
        </div>
      )}

      {tab === "focus" && <FocusTimer subjects={profile?.subjects ?? []} />}

      {/* Modal de evento */}
      <Modal open={!!draft} onClose={() => { setDraft(null); setErrors({}); }} title={draft?.id ? "Editar" : "Añadir al planificador"} footer={<><Button variant="ghost" onClick={() => setDraft(null)}>Cancelar</Button><Button onClick={save}>Guardar</Button></>}>
        {draft && (
          <form className="flex flex-col gap-4" noValidate onSubmit={(e) => { e.preventDefault(); save(); }}>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(Object.keys(TYPE_META) as EventType[]).map((t) => {
                const M = TYPE_META[t];
                return (
                  <button type="button" key={t} onClick={() => setDraft({ ...draft, type: t, remind: t === "exam" ? true : draft.remind, remindMinutesBefore: t === "exam" ? 1440 : draft.remindMinutesBefore })} className={cn("flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-medium transition", draft.type === t ? "border-primary bg-primary/10 text-primary" : "border-border text-muted hover:bg-surface-2")} aria-pressed={draft.type === t}>
                    <M.icon className="h-4 w-4" />{M.label}
                  </button>
                );
              })}
            </div>
            <Field label="Título" error={errors.title} htmlFor="ev-title">
              <input id="ev-title" className="input" autoFocus maxLength={100} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder={draft.type === "exam" ? "Examen de Matemáticas: tema 4" : draft.type === "task" ? "Ejercicios pág. 52" : draft.type === "session" ? "Repasar la célula" : "Terminar el tema 3"} />
            </Field>
            <Field label="Asignatura" htmlFor="ev-subj">
              <select id="ev-subj" className="input" value={draft.subject ?? ""} onChange={(e) => setDraft({ ...draft, subject: e.target.value })}>
                <option value="">Sin asignatura</option>
                {[...new Set([...(profile?.subjects ?? []), ...SUBJECTS])].map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Fecha" error={errors.date} htmlFor="ev-date"><input id="ev-date" type="date" className="input" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></Field>
              <Field label="Hora (opcional)" error={errors.time} htmlFor="ev-time"><input id="ev-time" type="time" className="input" value={draft.time ?? ""} onChange={(e) => setDraft({ ...draft, time: e.target.value })} /></Field>
            </div>
            {draft.type === "session" && (
              <Field label="Duración (minutos)" error={errors.duration} htmlFor="ev-dur"><input id="ev-dur" type="number" min={5} max={600} className="input" value={draft.durationMin ?? 45} onChange={(e) => setDraft({ ...draft, durationMin: Number(e.target.value) })} /></Field>
            )}
            <Field label="Notas (opcional)" htmlFor="ev-notes"><textarea id="ev-notes" className="input min-h-[60px]" maxLength={500} value={draft.notes ?? ""} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} /></Field>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
              <div className="flex items-center gap-2 text-sm font-medium"><Bell className="h-4 w-4 text-primary" /> Recordatorio</div>
              <div className="flex items-center gap-2">
                {draft.remind && (
                  <select className="input h-9 w-auto py-1 text-xs" value={draft.remindMinutesBefore} onChange={(e) => setDraft({ ...draft, remindMinutesBefore: Number(e.target.value) })} aria-label="Antelación del recordatorio">
                    {REMIND_OPTIONS.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
                  </select>
                )}
                <Toggle checked={draft.remind} onChange={(v) => setDraft({ ...draft, remind: v })} label="Activar recordatorio" />
              </div>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

/* ───────────── Temporizador de concentración ───────────── */
function FocusTimer({ subjects }: { subjects: string[] }) {
  const { focus, focusSettings, setFocus, setFocusSettings, addActivity, activities } = useStore();
  const [, setTick] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [draft, setDraft] = useState(focusSettings);

  useEffect(() => {
    if (!focus.running) return;
    const id = setInterval(() => setTick((t) => t + 1), 250);
    return () => clearInterval(id);
  }, [focus.running]);

  const total = phaseMs(focus.phase, focusSettings);
  const remaining = focus.running && focus.endsAt ? Math.max(0, focus.endsAt - Date.now()) : focus.remainingMs;
  const mm = String(Math.floor(remaining / 60000)).padStart(2, "0");
  const ss = String(Math.floor((remaining % 60000) / 1000)).padStart(2, "0");
  const elapsedMin = Math.floor((total - remaining) / 60000);

  useEffect(() => {
    document.title = focus.running ? `${mm}:${ss} · ${focus.phase === "work" ? "Concentración" : "Descanso"}` : "Planificador · STUDYVERSE";
    return () => {
      document.title = "STUDYVERSE";
    };
  }, [mm, ss, focus.running, focus.phase]);

  const start = () => {
    if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
    setFocus({ running: true, endsAt: Date.now() + remaining });
  };
  const pause = () => setFocus({ running: false, endsAt: null, remainingMs: remaining });
  const reset = () => setFocus({ running: false, endsAt: null, remainingMs: total });
  const skip = () => {
    const next = focus.phase === "work" ? ((focus.cycle + 1) % focusSettings.cyclesBeforeLong === 0 ? "long" : "short") : "work";
    setFocus({ phase: next, running: false, endsAt: null, remainingMs: phaseMs(next, focusSettings) });
  };
  const saveRaw = () => {
    if (elapsedMin < 5) return toast.info("Guarda bloques de al menos 5 minutos");
    addActivity({ type: "focus", subject: focus.subject, minutes: elapsedMin, xp: 0, label: `Concentración parcial: ${elapsedMin} min` });
    toast.success(`${elapsedMin} min de estudio guardados`, `Completa bloques enteros para ganar +${FOCUS_XP} XP.`);
    setFocus({ running: false, endsAt: null, remainingMs: total });
  };

  const today = todayKey();
  const todayFocus = activities.filter((a) => a.type === "focus" && a.day === today);
  const phaseLabel = focus.phase === "work" ? "Concentración" : focus.phase === "short" ? "Descanso corto" : "Descanso largo";

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="flex flex-col items-center gap-6 py-10 lg:col-span-2">
        <Segmented value={focus.phase} onChange={(p) => !focus.running && setFocus({ phase: p, remainingMs: phaseMs(p, focusSettings) })} options={[{ value: "work", label: <><Timer className="h-4 w-4" /> Foco</> }, { value: "short", label: <><Coffee className="h-4 w-4" /> Corto</> }, { value: "long", label: <><Coffee className="h-4 w-4" /> Largo</> }]} />
        <ProgressRing value={1 - remaining / total} size={260} stroke={14}>
          <div className="text-center">
            <p className="font-display text-6xl font-bold tabular-nums">{mm}:{ss}</p>
            <p className="mt-1 text-sm text-muted">{phaseLabel}</p>
            <p className="text-xs text-muted">Bloque {(focus.cycle % focusSettings.cyclesBeforeLong) + (focus.phase === "work" ? 1 : 0)} de {focusSettings.cyclesBeforeLong}</p>
          </div>
        </ProgressRing>
        <select className="input h-9 w-56 text-sm" value={focus.subject ?? ""} disabled={focus.running} onChange={(e) => setFocus({ subject: e.target.value || undefined })} aria-label="Asignatura del bloque">
          <option value="">¿Qué vas a estudiar?</option>
          {subjects.map((s) => <option key={s}>{s}</option>)}
        </select>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button variant="ghost" size="icon" onClick={reset} aria-label="Reiniciar"><RotateCcw className="h-5 w-5" /></Button>
          <AnimatePresence mode="wait">
            {focus.running ? (
              <motion.div key="pause" initial={{ scale: 0.9 }} animate={{ scale: 1 }}><Button size="lg" variant="secondary" onClick={pause} className="w-36"><Pause className="h-5 w-5" /> Pausar</Button></motion.div>
            ) : (
              <motion.div key="play" initial={{ scale: 0.9 }} animate={{ scale: 1 }}><Button size="lg" onClick={start} className="w-36"><Play className="h-5 w-5" /> {remaining < total ? "Seguir" : "Empezar"}</Button></motion.div>
            )}
          </AnimatePresence>
          <Button variant="ghost" size="icon" onClick={skip} aria-label="Saltar fase"><SkipForward className="h-5 w-5" /></Button>
        </div>
        {focus.phase === "work" && elapsedMin >= 5 && (
          <Button variant="outline" size="sm" onClick={saveRaw}><Save className="h-4 w-4" /> Terminar y guardar {elapsedMin} min</Button>
        )}
        <p className="max-w-sm text-center text-xs text-muted">El temporizador sigue funcionando aunque cambies de sección. Cada bloque completo suma +{FOCUS_XP} XP.</p>
      </Card>

      <div className="flex min-w-0 flex-col gap-6">
        <Card>
          <CardTitle icon={<Settings2 className="h-5 w-5" />} action={<Button size="sm" variant="ghost" onClick={() => { setDraft(focusSettings); setShowSettings(!showSettings); }}>{showSettings ? "Cerrar" : "Editar"}</Button>}>Configuración</CardTitle>
          {showSettings ? (
            <form className="flex flex-col gap-3" onSubmit={(e) => {
              e.preventDefault();
              const ok = draft.workMin >= 1 && draft.workMin <= 180 && draft.shortBreakMin >= 1 && draft.shortBreakMin <= 60 && draft.longBreakMin >= 1 && draft.longBreakMin <= 120 && draft.cyclesBeforeLong >= 1 && draft.cyclesBeforeLong <= 10;
              if (!ok) return toast.error("Valores no válidos", "Foco 1-180 min, descansos 1-60/120 min, ciclos 1-10.");
              setFocusSettings(draft);
              setShowSettings(false);
              toast.success("Configuración guardada");
            }}>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Foco (min)" htmlFor="f-w"><input id="f-w" type="number" className="input" min={1} max={180} value={draft.workMin} onChange={(e) => setDraft({ ...draft, workMin: Number(e.target.value) })} /></Field>
                <Field label="Descanso corto" htmlFor="f-s"><input id="f-s" type="number" className="input" min={1} max={60} value={draft.shortBreakMin} onChange={(e) => setDraft({ ...draft, shortBreakMin: Number(e.target.value) })} /></Field>
                <Field label="Descanso largo" htmlFor="f-l"><input id="f-l" type="number" className="input" min={1} max={120} value={draft.longBreakMin} onChange={(e) => setDraft({ ...draft, longBreakMin: Number(e.target.value) })} /></Field>
                <Field label="Bloques hasta descanso largo" htmlFor="f-c"><input id="f-c" type="number" className="input" min={1} max={10} value={draft.cyclesBeforeLong} onChange={(e) => setDraft({ ...draft, cyclesBeforeLong: Number(e.target.value) })} /></Field>
              </div>
              <div className="flex items-center justify-between text-sm"><span>Sonido al terminar</span><Toggle checked={draft.sound} onChange={(v) => setDraft({ ...draft, sound: v })} label="Sonido" /></div>
              <div className="flex flex-wrap gap-1.5">
                {[[25, 5, 15], [50, 10, 20], [90, 15, 30]].map(([w, s, l]) => (
                  <button type="button" key={w} className="chip hover:text-fg" onClick={() => setDraft({ ...draft, workMin: w, shortBreakMin: s, longBreakMin: l })}>{w}/{s}</button>
                ))}
              </div>
              <Button type="submit">Guardar</Button>
            </form>
          ) : (
            <ul className="flex flex-col gap-1.5 text-sm">
              <li className="flex justify-between"><span className="text-muted">Concentración</span><span className="font-medium">{focusSettings.workMin} min</span></li>
              <li className="flex justify-between"><span className="text-muted">Descanso corto</span><span className="font-medium">{focusSettings.shortBreakMin} min</span></li>
              <li className="flex justify-between"><span className="text-muted">Descanso largo</span><span className="font-medium">{focusSettings.longBreakMin} min</span></li>
              <li className="flex justify-between"><span className="text-muted">Bloques por serie</span><span className="font-medium">{focusSettings.cyclesBeforeLong}</span></li>
              <li className="flex justify-between"><span className="text-muted">Sonido</span><span className="font-medium">{focusSettings.sound ? "Sí" : "No"}</span></li>
            </ul>
          )}
        </Card>
        <Card>
          <CardTitle icon={<Timer className="h-5 w-5" />}>Hoy</CardTitle>
          <p className="font-display text-3xl font-bold">{todayFocus.reduce((n, a) => n + a.minutes, 0)} <span className="text-base font-medium text-muted">min</span></p>
          <p className="text-sm text-muted">{todayFocus.length} bloque(s) de concentración</p>
          {todayFocus.length > 0 && (
            <ul className="mt-3 flex flex-col gap-1 text-xs text-muted">
              {todayFocus.slice(-5).map((a) => <li key={a.id} className="flex items-center gap-1.5"><Check className="h-3 w-3 text-success" />{a.label}</li>)}
            </ul>
          )}
          {todayFocus.length === 0 && <Badge className="mt-2">Empieza tu primer bloque</Badge>}
        </Card>
      </div>
    </div>
  );
}

export default function PlannerPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <PlannerInner />
    </Suspense>
  );
}

