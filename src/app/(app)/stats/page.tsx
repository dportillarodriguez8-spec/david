"use client";

import { AlertTriangle, ArrowRight, BarChart3, BookCheck, Clock, Crosshair, GraduationCap, Layers, LineChart as LineIcon, PieChart as PieIcon, Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useSnapshot } from "@/lib/hooks";
import { frequentErrors, overallAccuracy, recommendations, scoreEvolution, subjectStats, topicStats } from "@/lib/analytics";
import { lastNDays, totalMinutes } from "@/lib/gamification";
import { formatMinutes, cn } from "@/lib/utils";
import { subjectColor } from "@/lib/constants";
import { Badge, Button, Card, CardTitle, EmptyState, PageHeader, Stat } from "@/components/ui";

const tooltipStyle = { background: "rgb(var(--surface))", border: "1px solid rgb(var(--border))", borderRadius: 12, fontSize: 12, color: "rgb(var(--fg))" };
const axisTick = { fill: "rgb(var(--muted))", fontSize: 11 };

export default function StatsPage() {
  const snap = useSnapshot();
  const subjects = useMemo(() => subjectStats(snap), [snap]);
  const topics = useMemo(() => topicStats(snap), [snap]);
  const errors = useMemo(() => frequentErrors(snap, 8), [snap]);
  const evolution = useMemo(() => scoreEvolution(snap), [snap]);
  const month = useMemo(() => lastNDays(snap.activities, 30), [snap.activities]);
  const accuracy = overallAccuracy(snap);
  const recs = useMemo(() => recommendations(snap).slice(0, 4), [snap]);
  const minutes = totalMinutes(snap.activities);
  const avgScore = snap.exams.length ? snap.exams.reduce((n, e) => n + e.score, 0) / snap.exams.length : null;
  const mastered = topics.filter((t) => t.status === "dominado");
  const pending = topics.filter((t) => t.status !== "dominado");
  const timeBySubject = subjects.filter((s) => s.minutes > 0).map((s) => ({ name: s.subject, value: Math.round(s.minutes) }));
  const graded = subjects.filter((s) => s.avgScore !== null);
  const best = graded[0];
  const worst = graded.length > 1 ? graded[graded.length - 1] : null;
  const hasAny = snap.activities.length > 0;

  if (!hasAny)
    return (
      <div>
        <PageHeader title="Estadísticas" subtitle="Analiza tu rendimiento y descubre dónde enfocar tu estudio." icon={<BarChart3 className="h-5 w-5" />} />
        <EmptyState icon={<BarChart3 className="h-6 w-6" />} title="Aún no hay datos que analizar" description="Tus estadísticas se construyen con tus exámenes, repasos, lecciones y sesiones de concentración. ¡Empieza con un examen!" action={<Button href="/exams">Hacer un examen</Button>} />
      </div>
    );

  return (
    <div>
      <PageHeader title="Estadísticas" subtitle="Analiza tu rendimiento y descubre dónde enfocar tu estudio." icon={<BarChart3 className="h-5 w-5" />} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={<Clock className="h-5 w-5" />} label="Tiempo de estudio" value={formatMinutes(minutes)} sub={`${month.reduce((n, d) => n + d.minutes, 0)} min en 30 días`} />
        <Stat icon={<Crosshair className="h-5 w-5" />} label="Respuestas correctas" value={accuracy === null ? "—" : `${Math.round(accuracy * 100)}%`} sub="Exámenes + flashcards" />
        <Stat icon={<GraduationCap className="h-5 w-5" />} label="Nota media" value={avgScore === null ? "—" : avgScore.toFixed(1)} sub={`${snap.exams.length} exámenes`} />
        <Stat icon={<BookCheck className="h-5 w-5" />} label="Temas dominados" value={`${mastered.length}/${topics.length}`} sub={`${snap.cards.filter((c) => c.interval >= 21).length} tarjetas dominadas`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <CardTitle icon={<LineIcon className="h-5 w-5" />}>Evolución de las notas</CardTitle>
          {evolution.length >= 2 ? (
            <div className="h-64 lg:h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={evolution} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="rgb(var(--primary))" />
                      <stop offset="100%" stopColor="rgb(var(--accent))" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" vertical={false} />
                  <XAxis dataKey="date" tick={axisTick} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} tick={axisTick} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [v, "Nota"]} labelFormatter={(l, p) => `${l} · ${p?.[0]?.payload?.subject ?? ""}: ${p?.[0]?.payload?.topic ?? ""}`} />
                  <Line type="monotone" dataKey="score" stroke="url(#lineGrad)" strokeWidth={3} dot={{ r: 4, fill: "rgb(var(--primary))" }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState icon={<LineIcon className="h-6 w-6" />} title="Necesitas al menos 2 exámenes" description="Haz otro examen para ver tu evolución." action={<Button size="sm" href="/exams">Hacer examen</Button>} />
          )}
        </Card>

        <Card>
          <CardTitle icon={<Sparkles className="h-5 w-5" />}>Recomendaciones</CardTitle>
          <ul className="flex flex-col gap-2">
            {recs.map((r) => (
              <li key={r.id}>
                <Link href={r.href} className="group block rounded-xl border border-border p-3 transition hover:border-primary/40">
                  <p className="text-sm font-semibold">{r.title}</p>
                  <p className="text-xs text-muted">{r.detail}</p>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary">{r.cta} <ArrowRight className="h-3 w-3" /></span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle icon={<BarChart3 className="h-5 w-5" />}>Rendimiento por asignatura</CardTitle>
          {graded.length ? (
            <>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={graded.map((s) => ({ name: s.subject, nota: Math.round(s.avgScore! * 10) / 10 }))} layout="vertical" margin={{ left: 10, right: 20 }}>
                    <XAxis type="number" domain={[0, 10]} tick={axisTick} tickLine={false} axisLine={false} />
                    <YAxis type="category" dataKey="name" tick={axisTick} tickLine={false} axisLine={false} width={110} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgb(var(--surface-2))" }} formatter={(v: number) => [v, "Nota media"]} />
                    <Bar dataKey="nota" radius={[0, 8, 8, 0]} maxBarSize={26}>
                      {graded.map((s) => <Cell key={s.subject} fill={subjectColor(s.subject)} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {best && (
                  <div className="rounded-xl border border-success/30 bg-success/5 p-3">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-success"><TrendingUp className="h-4 w-4" /> Mejores resultados</p>
                    <p className="mt-1 font-semibold">{best.subject}</p>
                    <p className="text-xs text-muted">Media {best.avgScore!.toFixed(1)} · {best.exams} exámenes</p>
                  </div>
                )}
                {worst && (
                  <div className="rounded-xl border border-warning/30 bg-warning/5 p-3">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-warning"><TrendingDown className="h-4 w-4" /> Necesita más trabajo</p>
                    <p className="mt-1 font-semibold">{worst.subject}</p>
                    <p className="text-xs text-muted">Media {worst.avgScore!.toFixed(1)} · <Link className="text-primary hover:underline" href={`/exams?subject=${encodeURIComponent(worst.subject)}`}>practicar</Link></p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <EmptyState icon={<BarChart3 className="h-6 w-6" />} title="Sin exámenes todavía" />
          )}
        </Card>

        <Card>
          <CardTitle icon={<Clock className="h-5 w-5" />}>Tiempo de estudio (30 días)</CardTitle>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={month} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgb(var(--accent))" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="rgb(var(--accent))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tickFormatter={(d: string) => d.slice(8)} tick={axisTick} tickLine={false} axisLine={false} interval={4} />
                <YAxis tick={axisTick} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v} min`, "Estudio"]} />
                <Area type="monotone" dataKey="minutes" stroke="rgb(var(--accent))" strokeWidth={2} fill="url(#areaGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {timeBySubject.length > 0 && (
            <div className="mt-4 flex items-center gap-4">
              <div className="h-32 w-32 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={timeBySubject} dataKey="value" nameKey="name" innerRadius={34} outerRadius={60} paddingAngle={2} stroke="none">
                      {timeBySubject.map((s) => <Cell key={s.name} fill={subjectColor(s.name)} />)}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v} min`]} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
                <li className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-muted"><PieIcon className="h-3.5 w-3.5" /> Por asignatura</li>
                {timeBySubject.sort((a, b) => b.value - a.value).slice(0, 5).map((s) => (
                  <li key={s.name} className="flex items-center justify-between gap-2"><span className="flex min-w-0 items-center gap-2 truncate"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: subjectColor(s.name) }} />{s.name}</span><span className="text-muted">{formatMinutes(s.value)}</span></li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card>
          <CardTitle icon={<BookCheck className="h-5 w-5" />}>Temas dominados</CardTitle>
          {mastered.length ? (
            <ul className="flex flex-col gap-2">{mastered.map((t) => <li key={t.subject + t.topic} className="flex items-center justify-between gap-2 rounded-xl bg-success/5 p-2.5 text-sm"><span className="min-w-0"><span className="block truncate font-medium">{t.topic}</span><span className="text-xs text-muted">{t.subject}</span></span><Badge tone="success">{t.lastScore.toFixed(1)}</Badge></li>)}</ul>
          ) : <p className="text-sm text-muted">Un tema se considera dominado cuando tu media en los 2 últimos exámenes es ≥ 8.</p>}
        </Card>
        <Card>
          <CardTitle icon={<Layers className="h-5 w-5" />}>Temas pendientes</CardTitle>
          {pending.length ? (
            <ul className="flex flex-col gap-2">{pending.map((t) => (
              <li key={t.subject + t.topic} className="flex items-center justify-between gap-2 rounded-xl border border-border p-2.5 text-sm">
                <span className="min-w-0"><span className="block truncate font-medium">{t.topic}</span><span className="text-xs text-muted">{t.subject} · {t.attempts} intento(s)</span></span>
                <Link href={`/exams?subject=${encodeURIComponent(t.subject)}&topic=${encodeURIComponent(t.topic)}`}><Badge tone={t.status === "pendiente" ? "danger" : "warning"}>{t.lastScore.toFixed(1)} →</Badge></Link>
              </li>
            ))}</ul>
          ) : <p className="text-sm text-muted">¡No tienes temas pendientes!</p>}
        </Card>
        <Card>
          <CardTitle icon={<AlertTriangle className="h-5 w-5" />}>Errores frecuentes</CardTitle>
          {errors.length ? (
            <ul className="flex flex-col gap-2">{errors.map((e) => (
              <li key={e.subject + e.concept} className="text-sm">
                <div className="flex items-center justify-between gap-2"><span className="truncate font-medium">{e.concept}</span><span className="shrink-0 text-xs text-muted">{e.fails}/{e.total} fallos</span></div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2"><div className={cn("h-full rounded-full bg-danger/70")} style={{ width: `${(e.fails / e.total) * 100}%` }} /></div>
                <p className="text-[11px] text-muted">{e.subject}</p>
              </li>
            ))}</ul>
          ) : <p className="text-sm text-muted">Sin errores registrados todavía.</p>}
        </Card>
      </div>

      {subjects.length > 0 && (
        <Card className="mt-6 overflow-x-auto">
          <CardTitle icon={<GraduationCap className="h-5 w-5" />}>Detalle por asignatura</CardTitle>
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="border-b border-border text-left text-xs text-muted"><th className="pb-2 font-medium">Asignatura</th><th className="pb-2 font-medium">Exámenes</th><th className="pb-2 font-medium">Media</th><th className="pb-2 font-medium">Última</th><th className="pb-2 font-medium">Tendencia</th><th className="pb-2 font-medium">Aciertos</th><th className="pb-2 font-medium">Tiempo</th></tr></thead>
            <tbody className="divide-y divide-border">
              {subjects.map((s) => (
                <tr key={s.subject}>
                  <td className="py-2.5 font-medium"><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ background: subjectColor(s.subject) }} />{s.subject}</td>
                  <td className="py-2.5">{s.exams}</td>
                  <td className="py-2.5">{s.avgScore?.toFixed(1) ?? "—"}</td>
                  <td className="py-2.5">{s.lastScore?.toFixed(1) ?? "—"}</td>
                  <td className="py-2.5">{s.trend === null ? <span className="text-muted">—</span> : s.trend >= 0 ? <span className="text-success">▲ {s.trend.toFixed(1)}</span> : <span className="text-danger">▼ {Math.abs(s.trend).toFixed(1)}</span>}</td>
                  <td className="py-2.5">{s.accuracy === null ? "—" : `${Math.round(s.accuracy * 100)}%`}</td>
                  <td className="py-2.5">{formatMinutes(s.minutes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
