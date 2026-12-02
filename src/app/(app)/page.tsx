"use client";

import { motion } from "framer-motion";
import {
  ArrowRight, BarChart3, Bot, CalendarDays, CalendarPlus, CheckCircle2, ClipboardList, Clock, FileText, Flame, Gift, Layers, Lightbulb, Sparkles, Target, Trophy, Zap,
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useStore } from "@/lib/store";
import { useSnapshot } from "@/lib/hooks";
import { currentStreak, dailyMissions, dayTotals, lastNDays, levelInfo, totalMinutes, totalXp, weeklyGoals } from "@/lib/gamification";
import { recommendations } from "@/lib/analytics";
import { isDue } from "@/lib/srs";
import { lessonOfTheDay, categoryName } from "@/lib/content/lessons";
import { daysBetween, formatMinutes, greeting, relativeDay, todayKey, cn } from "@/lib/utils";
import { subjectColor } from "@/lib/constants";
import { Badge, Button, Card, CardTitle, DemoBadge, EmptyState, ProgressBar, ProgressRing } from "@/components/ui";
import { toast } from "@/components/toast";

const QUICK = [
  { href: "/tutor", label: "Profesor IA", desc: "Pregunta lo que quieras", icon: Bot, color: "from-blue-500 to-indigo-600" },
  { href: "/exams", label: "Exámenes", desc: "Ponte a prueba", icon: ClipboardList, color: "from-violet-500 to-purple-600" },
  { href: "/flashcards", label: "Flashcards", desc: "Memoriza mejor", icon: Layers, color: "from-cyan-500 to-blue-600" },
  { href: "/summarizer", label: "Resumidor", desc: "PDF, fotos y apuntes", icon: FileText, color: "from-fuchsia-500 to-violet-600" },
  { href: "/learn", label: "Aprende", desc: "Lección del día", icon: Lightbulb, color: "from-amber-500 to-orange-600" },
  { href: "/planner", label: "Planificador", desc: "Calendario y foco", icon: CalendarDays, color: "from-emerald-500 to-teal-600" },
  { href: "/achievements", label: "Logros", desc: "XP, insignias, misiones", icon: Trophy, color: "from-rose-500 to-pink-600" },
  { href: "/stats", label: "Estadísticas", desc: "Tu progreso", icon: BarChart3, color: "from-indigo-500 to-blue-700" },
];

const toneClass = {
  primary: "border-primary/25 bg-primary/5",
  warning: "border-warning/30 bg-warning/5",
  danger: "border-danger/30 bg-danger/5",
  success: "border-success/30 bg-success/5",
  accent: "border-accent/30 bg-accent/5",
};

export default function DashboardPage() {
  const snap = useSnapshot();
  const { profile, activities, events, cards } = snap;
  const claimMission = useStore((s) => s.claimMission);
  const lessonProgress = useStore((s) => s.lessonProgress);

  const xp = totalXp(activities);
  const lvl = levelInfo(xp);
  const streak = currentStreak(activities);
  const today = dayTotals(activities);
  const week = useMemo(() => lastNDays(activities, 7), [activities]);
  const missions = dailyMissions(snap);
  const weekly = weeklyGoals(snap);
  const recs = useMemo(() => recommendations(snap).slice(0, 4), [snap]);
  const lesson = lessonOfTheDay();
  const lessonDone = !!lessonProgress[lesson.id];
  const dueCards = cards.filter((c) => isDue(c)).length;
  const upcomingExams = events.filter((e) => e.type === "exam" && !e.done && e.date >= todayKey()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  const goalXp = profile?.dailyGoalXp ?? 50;
  const goalMin = profile?.dailyGoalMinutes ?? 30;
  const hasWeekData = week.some((d) => d.xp > 0 || d.minutes > 0);

  return (
    <div className="flex min-w-0 flex-col gap-6">
      {/* Saludo */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-surface p-6 shadow-card sm:p-8">
        <div aria-hidden className="gradient-brand absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-20 blur-3xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium text-muted">{new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })}</p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {greeting()}, {profile?.name} <span className="inline-block">{profile?.avatar}</span>
            </h1>
            <p className="mt-2 max-w-lg text-muted">
              {streak.activeToday
                ? today.xp >= goalXp
                  ? "¡Meta diaria cumplida! Todo lo que hagas hoy es un extra. 🎉"
                  : `Vas bien: llevas ${today.xp} de ${goalXp} XP hoy.`
                : streak.days > 0
                  ? `Llevas ${streak.days} día${streak.days === 1 ? "" : "s"} seguidos. ¡Estudia hoy para no perder la racha!`
                  : "Cada experto empezó siendo principiante. ¿Empezamos?"}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button href="/tutor">
                <Sparkles className="h-4 w-4" /> Preguntar al profesor
              </Button>
              {dueCards > 0 && (
                <Button href="/flashcards?review=1" variant="outline">
                  <Layers className="h-4 w-4" /> Repasar {dueCards} tarjetas
                </Button>
              )}
            </div>
          </div>
          <div className="flex items-center gap-5">
            <ProgressRing value={lvl.progress} size={112} stroke={10}>
              <div className="text-center">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Nivel</p>
                <p className="font-display text-3xl font-bold leading-none">{lvl.level}</p>
              </div>
            </ProgressRing>
            <div>
              <p className="font-display text-lg font-semibold">{lvl.title}</p>
              <p className="text-sm text-muted">
                {lvl.current} / {lvl.needed} XP
              </p>
              <p className="mt-1 text-xs text-muted">{xp} XP en total</p>
            </div>
          </div>
        </div>
      </section>

      {/* Métricas */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: <Flame className="h-5 w-5" />, label: "Racha", value: `${streak.days} día${streak.days === 1 ? "" : "s"}`, sub: streak.activeToday ? "Hoy ya cuenta ✔" : "Estudia hoy", color: "text-orange-500 bg-orange-500/10" },
          { icon: <Clock className="h-5 w-5" />, label: "Tiempo total", value: formatMinutes(totalMinutes(activities)), sub: `Hoy: ${formatMinutes(today.minutes)}`, color: "text-primary bg-primary/10" },
          { icon: <Zap className="h-5 w-5" />, label: "XP de hoy", value: `${today.xp} / ${goalXp}`, sub: today.xp >= goalXp ? "Meta cumplida" : `Faltan ${goalXp - today.xp}`, color: "text-accent bg-accent/10" },
          { icon: <Layers className="h-5 w-5" />, label: "Tarjetas pendientes", value: dueCards, sub: dueCards ? "Para hoy" : "Al día", color: "text-cyan-500 bg-cyan-500/10" },
        ].map((m, i) => (
          <motion.div key={m.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="flex h-full items-center gap-3 p-4">
              <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", m.color)}>{m.icon}</div>
              <div className="min-w-0">
                <p className="text-xs text-muted">{m.label}</p>
                <p className="truncate font-display text-lg font-bold">{m.value}</p>
                <p className="truncate text-[11px] text-muted">{m.sub}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          {/* Objetivos diarios */}
          <Card>
            <CardTitle icon={<Target className="h-5 w-5" />}>Objetivos de hoy</CardTitle>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-medium">Experiencia</span>
                  <span className="tabular-nums text-muted">
                    {today.xp}/{goalXp} XP
                  </span>
                </div>
                <ProgressBar value={today.xp / goalXp} />
              </div>
              <div>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-medium">Tiempo de estudio</span>
                  <span className="tabular-nums text-muted">
                    {Math.round(today.minutes)}/{goalMin} min
                  </span>
                </div>
                <ProgressBar value={today.minutes / goalMin} color="rgb(var(--accent))" />
              </div>
            </div>

            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold">Misiones diarias</p>
              <div className="flex flex-col gap-2">
                {missions.map((m) => (
                  <div key={m.id} className={cn("flex items-center gap-3 rounded-xl border p-3 transition", m.claimed ? "border-success/30 bg-success/5" : "border-border")}>
                    <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", m.done ? "bg-success/15 text-success" : "bg-surface-2 text-muted")}>
                      {m.done ? <CheckCircle2 className="h-5 w-5" /> : <Target className="h-5 w-5" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{m.title}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <ProgressBar value={m.value / m.target} className="h-1.5" />
                        <span className="shrink-0 text-[11px] tabular-nums text-muted">
                          {m.value}/{m.target}
                        </span>
                      </div>
                    </div>
                    {m.claimed ? (
                      <Badge tone="success">+{m.reward} XP</Badge>
                    ) : m.done ? (
                      <Button
                        size="sm"
                        onClick={() => {
                          claimMission(todayKey(), m.id, m.reward, m.title);
                          toast.success(`Misión completada: +${m.reward} XP`);
                        }}
                      >
                        <Gift className="h-3.5 w-3.5" /> Reclamar
                      </Button>
                    ) : (
                      <Button size="sm" variant="ghost" href={m.href}>
                        Ir <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Progreso semanal */}
          <Card>
            <CardTitle icon={<BarChart3 className="h-5 w-5" />} action={<Link href="/stats" className="text-xs font-medium text-primary hover:underline">Ver estadísticas</Link>}>
              Progreso semanal
            </CardTitle>
            {hasWeekData ? (
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={week} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgb(var(--primary))" />
                        <stop offset="100%" stopColor="rgb(var(--accent))" />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "rgb(var(--muted))", fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fill: "rgb(var(--muted))", fontSize: 11 }} allowDecimals={false} />
                    <Tooltip cursor={{ fill: "rgb(var(--surface-2))" }} contentStyle={{ background: "rgb(var(--surface))", border: "1px solid rgb(var(--border))", borderRadius: 12, fontSize: 12 }} formatter={(v: number, n: string) => [n === "xp" ? `${v} XP` : `${v} min`, n === "xp" ? "Experiencia" : "Tiempo"]} />
                    <Bar dataKey="xp" fill="url(#barGrad)" radius={[8, 8, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState icon={<BarChart3 className="h-6 w-6" />} title="Aún no hay actividad esta semana" description="Haz un examen, repasa tarjetas o completa una lección y aquí verás tu evolución." />
            )}
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {weekly.map((g) => (
                <div key={g.id} className="rounded-xl bg-surface-2/60 p-3">
                  <p className="text-xs font-medium">{g.title}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <ProgressBar value={g.value / g.target} className="h-1.5" />
                    <span className="shrink-0 text-[11px] tabular-nums text-muted">
                      {g.value}/{g.target}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Acceso rápido */}
          <section>
            <h2 className="mb-3 font-display text-lg font-semibold">Acceso rápido</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {QUICK.map((q, i) => (
                <motion.div key={q.href} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }} whileHover={{ y: -3 }}>
                  <Link href={q.href} className="card group flex h-full flex-col gap-3 p-4 transition hover:border-primary/40 hover:shadow-glow">
                    <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white", q.color)}>
                      <q.icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">{q.label}</span>
                      <span className="block text-xs text-muted">{q.desc}</span>
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          {/* Recomendaciones */}
          <Card>
            <CardTitle icon={<Sparkles className="h-5 w-5" />}>Recomendado para ti</CardTitle>
            <div className="flex flex-col gap-2.5">
              {recs.map((r) => (
                <Link key={r.id} href={r.href} className={cn("group rounded-xl border p-3 transition hover:shadow-card", toneClass[r.tone])}>
                  <p className="text-sm font-semibold">{r.title}</p>
                  <p className="mt-0.5 text-xs text-muted">{r.detail}</p>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    {r.cta} <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-muted">Basado en tus resultados, tarjetas pendientes y calendario.</p>
          </Card>

          {/* Próximos exámenes */}
          <Card>
            <CardTitle icon={<CalendarDays className="h-5 w-5" />} action={<Button size="sm" variant="ghost" href="/planner?new=exam"><CalendarPlus className="h-4 w-4" /> Añadir</Button>}>
              Próximos exámenes
            </CardTitle>
            {upcomingExams.length ? (
              <ul className="flex flex-col gap-2">
                {upcomingExams.map((e) => {
                  const d = daysBetween(todayKey(), e.date);
                  return (
                    <li key={e.id} className="flex items-center gap-3 rounded-xl border border-border p-3">
                      <span className="h-9 w-1.5 shrink-0 rounded-full" style={{ background: subjectColor(e.subject) }} />
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 truncate text-sm font-medium">
                          {e.title} <DemoBadge show={!!e.demo} />
                        </p>
                        <p className="text-xs text-muted">
                          {relativeDay(e.date)}
                          {e.time ? ` · ${e.time}` : ""}
                        </p>
                      </div>
                      <Badge tone={d <= 3 ? "danger" : d <= 7 ? "warning" : "default"}>{d === 0 ? "Hoy" : `${d} d`}</Badge>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState icon={<CalendarDays className="h-6 w-6" />} title="Sin exámenes a la vista" description="Añádelos al planificador y te ayudaremos a prepararlos." action={<Button size="sm" href="/planner?new=exam">Añadir examen</Button>} />
            )}
          </Card>

          {/* Lección del día */}
          <Card className="relative overflow-hidden">
            <div aria-hidden className="gradient-brand absolute -bottom-10 -right-10 h-32 w-32 rounded-full opacity-20 blur-2xl" />
            <CardTitle icon={<Lightbulb className="h-5 w-5" />}>Lección del día</CardTitle>
            <Badge tone="accent">{categoryName(lesson.category)}</Badge>
            <p className="mt-2 font-display text-lg font-semibold leading-snug">{lesson.title}</p>
            <p className="mt-1 text-sm text-muted">{lesson.hook}</p>
            <Button className="mt-4 w-full" variant={lessonDone ? "outline" : "primary"} href={`/learn?lesson=${lesson.id}`}>
              {lessonDone ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-success" /> Completada · repasar
                </>
              ) : (
                <>Empezar · {lesson.minutes} min</>
              )}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
