"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Flame, Gift, Lock, Medal, Target, Trophy, Zap } from "lucide-react";
import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { useSnapshot } from "@/lib/hooks";
import { achievementStatus, bestStreak, currentStreak, dailyMissions, levelInfo, studyDays, totalXp, weeklyGoals, xpForLevel, type Tier } from "@/lib/gamification";
import { addDays, cn, dateKey, relativeDay, todayKey } from "@/lib/utils";
import { Badge, Button, Card, CardTitle, DemoBadge, EmptyState, PageHeader, ProgressBar, ProgressRing } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { toast } from "@/components/toast";

const TIER: Record<Tier, { label: string; ring: string; bg: string }> = {
  bronce: { label: "Bronce", ring: "ring-amber-700/40", bg: "from-amber-600 to-orange-800" },
  plata: { label: "Plata", ring: "ring-slate-400/50", bg: "from-slate-300 to-slate-500" },
  oro: { label: "Oro", ring: "ring-yellow-400/60", bg: "from-yellow-300 to-amber-500" },
};

export default function AchievementsPage() {
  const snap = useSnapshot();
  const claimMission = useStore((s) => s.claimMission);
  const xp = totalXp(snap.activities);
  const lvl = levelInfo(xp);
  const streak = currentStreak(snap.activities);
  const best = bestStreak(snap.activities);
  const achievements = achievementStatus(snap);
  const unlocked = achievements.filter((a) => a.unlocked).length;
  const missions = dailyMissions(snap);
  const weekly = weeklyGoals(snap);
  const days = useMemo(() => studyDays(snap.activities), [snap.activities]);
  const recentXp = [...snap.activities].filter((a) => a.xp > 0).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12);

  // Mapa de calor: últimas 15 semanas (lunes a domingo)
  const heat = useMemo(() => {
    const today = new Date();
    const start = addDays(today, -((today.getDay() + 6) % 7) - 7 * 14);
    const xpByDay = new Map<string, number>();
    for (const a of snap.activities) xpByDay.set(a.day, (xpByDay.get(a.day) ?? 0) + a.xp);
    return Array.from({ length: 15 }, (_, w) => Array.from({ length: 7 }, (_, d) => {
      const k = dateKey(addDays(start, w * 7 + d));
      return { k, xp: xpByDay.get(k) ?? 0, future: k > todayKey() };
    }));
  }, [snap.activities]);

  return (
    <div>
      <PageHeader title="Logros y progreso" subtitle="La XP se gana aprendiendo de verdad: aciertos, tarjetas recordadas, lecciones superadas y constancia." icon={<Trophy className="h-5 w-5" />} />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="flex flex-col items-center gap-3 text-center">
          <ProgressRing value={lvl.progress} size={150} stroke={12}>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Nivel</p>
              <p className="font-display text-5xl font-bold">{lvl.level}</p>
            </div>
          </ProgressRing>
          <p className="font-display text-xl font-semibold">{lvl.title}</p>
          <p className="text-sm text-muted">{lvl.current} / {lvl.needed} XP para el nivel {lvl.level + 1}</p>
          <div className="mt-2 grid w-full grid-cols-3 gap-2">
            <div className="rounded-xl bg-surface-2/60 p-2"><Zap className="mx-auto h-4 w-4 text-primary" /><p className="font-display font-bold">{xp}</p><p className="text-[10px] text-muted">XP total</p></div>
            <div className="rounded-xl bg-surface-2/60 p-2"><Flame className="mx-auto h-4 w-4 text-orange-500" /><p className="font-display font-bold">{streak.days}</p><p className="text-[10px] text-muted">Racha</p></div>
            <div className="rounded-xl bg-surface-2/60 p-2"><Medal className="mx-auto h-4 w-4 text-warning" /><p className="font-display font-bold">{best}</p><p className="text-[10px] text-muted">Mejor racha</p></div>
          </div>
          <p className="text-[11px] text-muted">Siguiente nivel a los {xpForLevel(lvl.level + 1)} XP acumulados.</p>
        </Card>

        <Card className="min-w-0 lg:col-span-2">
          <CardTitle icon={<Flame className="h-5 w-5" />}>Constancia (últimas 15 semanas)</CardTitle>
          <div className="flex gap-1 overflow-x-auto pb-1">
            <div className="mr-1 flex flex-col gap-1 pt-0.5 text-[9px] text-muted">{["L", "M", "X", "J", "V", "S", "D"].map((d) => <span key={d} className="h-4 leading-4">{d}</span>)}</div>
            {heat.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-1">
                {week.map((d) => (
                  <span
                    key={d.k}
                    title={`${d.k}: ${d.xp} XP`}
                    className={cn("h-4 w-4 rounded-[4px]", d.future ? "bg-transparent" : d.xp === 0 ? "bg-surface-2" : d.xp < 30 ? "bg-primary/30" : d.xp < 80 ? "bg-primary/60" : "gradient-brand")}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <span>{days.size} días de estudio en total</span>
            <span className="flex items-center gap-1">Menos <span className="h-3 w-3 rounded-sm bg-surface-2" /><span className="h-3 w-3 rounded-sm bg-primary/30" /><span className="h-3 w-3 rounded-sm bg-primary/60" /><span className="gradient-brand h-3 w-3 rounded-sm" /> Más</span>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><Target className="h-4 w-4 text-primary" /> Misiones de hoy</p>
              <ul className="flex flex-col gap-2">
                {missions.map((m) => (
                  <li key={m.id} className="rounded-xl border border-border p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium">{m.title}</p>
                      {m.claimed ? <Badge tone="success">+{m.reward}</Badge> : m.done ? <Button size="sm" className="h-7" onClick={() => { claimMission(todayKey(), m.id, m.reward, m.title); toast.success(`+${m.reward} XP`); }}><Gift className="h-3 w-3" /></Button> : <span className="text-[11px] text-muted">{m.value}/{m.target}</span>}
                    </div>
                    <ProgressBar value={m.value / m.target} className="mt-1.5 h-1" />
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><CheckCircle2 className="h-4 w-4 text-accent" /> Objetivos semanales</p>
              <ul className="flex flex-col gap-2">
                {weekly.map((g) => (
                  <li key={g.id} className="rounded-xl border border-border p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium">{g.title}</p>
                      <span className={cn("text-[11px]", g.value >= g.target ? "font-semibold text-success" : "text-muted")}>{g.value >= g.target ? "✔" : `${g.value}/${g.target}`}</span>
                    </div>
                    <ProgressBar value={g.value / g.target} className="mt-1.5 h-1" color="rgb(var(--accent))" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      </div>

      <h2 className="mb-3 mt-8 flex items-center gap-2 font-display text-lg font-semibold"><Medal className="h-5 w-5 text-warning" /> Insignias <span className="text-sm font-normal text-muted">{unlocked}/{achievements.length}</span></h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {achievements.map((a, i) => (
          <motion.div key={a.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.02 }}>
            <Card className={cn("flex h-full flex-col items-center gap-2 p-4 text-center", !a.unlocked && "opacity-70")}>
              <div className={cn("relative flex h-14 w-14 items-center justify-center rounded-2xl ring-4", a.unlocked ? `bg-gradient-to-br text-white ${TIER[a.tier].bg} ${TIER[a.tier].ring}` : "bg-surface-2 text-muted ring-transparent")}>
                <Icon name={a.icon} className="h-7 w-7" />
                {!a.unlocked && <Lock className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-surface p-0.5 text-muted" />}
              </div>
              <p className="text-sm font-semibold leading-tight">{a.title}</p>
              <p className="text-[11px] leading-snug text-muted">{a.description}</p>
              <div className="mt-auto w-full pt-1">
                {a.unlocked ? <Badge tone="success" className="mx-auto">{TIER[a.tier].label} · Conseguido</Badge> : <><ProgressBar value={a.value / a.target} className="h-1.5" /><p className="mt-1 text-[10px] text-muted">{a.value}/{a.target}</p></>}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle icon={<Zap className="h-5 w-5" />}>Últimas recompensas</CardTitle>
          {recentXp.length ? (
            <ul className="divide-y divide-border">
              {recentXp.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="min-w-0"><span className="flex items-center gap-1.5 truncate">{a.label} <DemoBadge show={!!a.demo} /></span><span className="text-[11px] text-muted">{relativeDay(a.day)}</span></span>
                  <Badge tone="accent">+{a.xp}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={<Zap className="h-6 w-6" />} title="Todavía no has ganado XP" description="Haz un examen, repasa flashcards o completa una lección." />
          )}
        </Card>
        <Card>
          <CardTitle icon={<Trophy className="h-5 w-5" />}>Cómo se gana XP</CardTitle>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-border">
              {[
                ["Respuesta correcta en examen", "+10"],
                ["Respuesta parcialmente correcta", "+5"],
                ["Examen con nota ≥ 8 (5+ preguntas)", "+20"],
                ["Flashcard recordada (Bien / Fácil)", "+4"],
                ["Flashcard difícil / fallada", "+2 / +1"],
                ["Lección completada (primera vez)", "+15 +5/acierto"],
                ["Bloque de concentración completo", "+15"],
                ["Resumen creado (máx. 3 al día)", "+5"],
                ["Misiones diarias", "+15 a +35"],
              ].map(([k, v]) => <tr key={k}><td className="py-2 text-muted">{k}</td><td className="py-2 text-right font-semibold">{v}</td></tr>)}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-muted">Estar conectado o abrir la app no da XP: solo cuenta lo que demuestra aprendizaje y constancia.</p>
        </Card>
      </div>
    </div>
  );
}
