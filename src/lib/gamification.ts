import type { Activity, Deck, ExamResult, Flashcard, LessonProgress, PlannerEvent, Profile, SummaryDoc } from "./types";
import { addDays, dateKey, parseKey, seededRandom, shuffle, todayKey } from "./utils";

/**
 * Gamificación de STUDYVERSE.
 *
 * Principio: la XP solo se gana con aprendizaje verificable
 * (respuestas correctas, tarjetas recordadas, lecciones superadas, bloques
 * de concentración completos, misiones cumplidas). Estar conectado no da XP.
 * Toda la XP se deriva del registro de actividades, así que borrar los datos
 * de demostración borra también su XP.
 */

export interface Snapshot {
  profile: Profile | null;
  activities: Activity[];
  exams: ExamResult[];
  cards: Flashcard[];
  decks: Deck[];
  events: PlannerEvent[];
  lessonProgress: Record<string, LessonProgress>;
  summaries: SummaryDoc[];
  claimedMissions: Record<string, string[]>;
}

const LEARNING: Activity["type"][] = ["exam", "flashcards", "lesson", "focus", "summary"];

// ── Niveles ────────────────────────────────────────────────────────────────
/** XP acumulada necesaria para alcanzar el nivel L: 50·L·(L−1) → 0, 100, 300, 600, 1000… */
export const xpForLevel = (level: number) => 50 * level * (level - 1);

export function levelInfo(totalXp: number) {
  let level = 1;
  while (xpForLevel(level + 1) <= totalXp) level++;
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return {
    level,
    current: totalXp - base,
    needed: next - base,
    progress: (totalXp - base) / (next - base),
    title: levelTitle(level),
  };
}

export function levelTitle(level: number): string {
  if (level < 3) return "Aprendiz";
  if (level < 6) return "Explorador";
  if (level < 10) return "Estudioso";
  if (level < 15) return "Erudito";
  if (level < 25) return "Maestro";
  return "Leyenda";
}

export const totalXp = (acts: Activity[]) => acts.reduce((s, a) => s + a.xp, 0);

// ── Rachas y tiempo ───────────────────────────────────────────────────────
export function studyDays(acts: Activity[]): Set<string> {
  return new Set(acts.filter((a) => LEARNING.includes(a.type)).map((a) => a.day));
}

/** Racha actual: días consecutivos con aprendizaje real hasta hoy (o hasta ayer si hoy aún no has estudiado). */
export function currentStreak(acts: Activity[]): { days: number; activeToday: boolean } {
  const days = studyDays(acts);
  const today = todayKey();
  const activeToday = days.has(today);
  let cursor = activeToday ? new Date() : addDays(new Date(), -1);
  let count = 0;
  while (days.has(dateKey(cursor))) {
    count++;
    cursor = addDays(cursor, -1);
  }
  return { days: count, activeToday };
}

export function bestStreak(acts: Activity[]): number {
  const days = [...studyDays(acts)].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of days) {
    if (prev && dateKey(addDays(parseKey(prev), 1)) === d) run++;
    else run = 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

export const totalMinutes = (acts: Activity[]) => acts.reduce((s, a) => s + (a.minutes || 0), 0);

export function dayTotals(acts: Activity[], day = todayKey()) {
  const list = acts.filter((a) => a.day === day);
  return {
    xp: list.reduce((s, a) => s + a.xp, 0),
    minutes: list.reduce((s, a) => s + a.minutes, 0),
    count: list.filter((a) => LEARNING.includes(a.type)).length,
  };
}

/** Últimos 7 días (incluido hoy) con XP y minutos por día. */
export function lastNDays(acts: Activity[], n = 7) {
  const out: { day: string; label: string; xp: number; minutes: number }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = dateKey(addDays(new Date(), -i));
    const t = dayTotals(acts, d);
    out.push({
      day: d,
      label: parseKey(d).toLocaleDateString("es-ES", { weekday: "short" }).replace(".", ""),
      xp: t.xp,
      minutes: Math.round(t.minutes),
    });
  }
  return out;
}

/** Lunes de la semana actual. */
export function weekStart(d = new Date()): string {
  const day = (d.getDay() + 6) % 7;
  return dateKey(addDays(d, -day));
}

// ── Misiones diarias ──────────────────────────────────────────────────────
export interface MissionDef {
  id: string;
  title: string;
  target: number;
  reward: number;
  measure: (s: Snapshot, day: string) => number;
  href: string;
}

const todays = (s: Snapshot, day: string, type?: Activity["type"]) =>
  s.activities.filter((a) => a.day === day && (!type || a.type === type));

export const MISSIONS: MissionDef[] = [
  {
    id: "exam-correct-10",
    title: "Acierta 10 preguntas de examen",
    target: 10,
    reward: 30,
    href: "/exams",
    measure: (s, d) => todays(s, d, "exam").reduce((n, a) => n + (a.correct ?? 0), 0),
  },
  {
    id: "cards-15",
    title: "Repasa 15 flashcards",
    target: 15,
    reward: 25,
    href: "/flashcards",
    measure: (s, d) => todays(s, d, "flashcards").reduce((n, a) => n + (a.total ?? 0), 0),
  },
  {
    id: "cards-recall-10",
    title: "Recuerda bien 10 tarjetas",
    target: 10,
    reward: 25,
    href: "/flashcards",
    measure: (s, d) => todays(s, d, "flashcards").reduce((n, a) => n + (a.correct ?? 0), 0),
  },
  {
    id: "lesson-1",
    title: "Completa una lección de Aprende",
    target: 1,
    reward: 20,
    href: "/learn",
    measure: (s, d) => todays(s, d, "lesson").length,
  },
  {
    id: "focus-1",
    title: "Completa un bloque de concentración",
    target: 1,
    reward: 20,
    href: "/planner?tab=focus",
    measure: (s, d) => todays(s, d, "focus").length,
  },
  {
    id: "exam-score-8",
    title: "Saca un 8 o más en un examen",
    target: 1,
    reward: 35,
    href: "/exams",
    measure: (s, d) => s.exams.filter((e) => dateKey(e.date) === d && e.score >= 8).length,
  },
  {
    id: "summary-1",
    title: "Resume unos apuntes",
    target: 1,
    reward: 15,
    href: "/summarizer",
    measure: (s, d) => todays(s, d, "summary").length,
  },
];

/** 3 misiones por día, elegidas de forma determinista según la fecha. */
export function dailyMissions(s: Snapshot, day = todayKey()) {
  const picked = shuffle(MISSIONS, seededRandom(`missions-${day}`)).slice(0, 3);
  const claimed = s.claimedMissions[day] ?? [];
  return picked.map((m) => {
    const value = m.measure(s, day);
    return {
      ...m,
      value: Math.min(value, m.target),
      done: value >= m.target,
      claimed: claimed.includes(m.id),
    };
  });
}

// ── Objetivos semanales ──────────────────────────────────────────────────
export function weeklyGoals(s: Snapshot) {
  const start = weekStart();
  const inWeek = s.activities.filter((a) => a.day >= start);
  const days = studyDays(inWeek).size;
  const xp = totalXp(inWeek);
  const exams = s.exams.filter((e) => dateKey(e.date) >= start).length;
  const targetDays = s.profile?.weeklyGoalDays ?? 5;
  const targetXp = (s.profile?.dailyGoalXp ?? 50) * targetDays;
  return [
    { id: "days", title: `Estudia ${targetDays} días esta semana`, value: days, target: targetDays },
    { id: "xp", title: `Consigue ${targetXp} XP`, value: xp, target: targetXp },
    { id: "exams", title: "Completa 3 exámenes", value: exams, target: 3 },
  ];
}

// ── Logros e insignias ───────────────────────────────────────────────────
export type Tier = "bronce" | "plata" | "oro";

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string; // nombre de icono lucide
  tier: Tier;
  target: number;
  measure: (s: Snapshot) => number;
}

const countType = (s: Snapshot, t: Activity["type"]) => s.activities.filter((a) => a.type === t).length;

/** ¿Ha mejorado 3+ puntos en algún tema respecto a un intento anterior? */
function bestImprovement(s: Snapshot): number {
  const byTopic = new Map<string, ExamResult[]>();
  for (const e of [...s.exams].sort((a, b) => a.date.localeCompare(b.date))) {
    const k = `${e.subject}::${e.topic}`.toLowerCase();
    byTopic.set(k, [...(byTopic.get(k) ?? []), e]);
  }
  let best = 0;
  for (const list of byTopic.values()) {
    for (let i = 1; i < list.length; i++) {
      const minBefore = Math.min(...list.slice(0, i).map((e) => e.score));
      best = Math.max(best, list[i].score - minBefore);
    }
  }
  return best;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first-step", title: "Primer paso", description: "Completa tu primera actividad de aprendizaje", icon: "Footprints", tier: "bronce", target: 1, measure: (s) => s.activities.filter((a) => LEARNING.includes(a.type)).length },
  { id: "first-exam", title: "A prueba", description: "Termina tu primer examen", icon: "ClipboardCheck", tier: "bronce", target: 1, measure: (s) => s.exams.length },
  { id: "exam-10", title: "Opositor", description: "Completa 10 exámenes", icon: "Files", tier: "plata", target: 10, measure: (s) => s.exams.length },
  { id: "perfect", title: "Matrícula de honor", description: "Saca un 10 en un examen de 5+ preguntas", icon: "Trophy", tier: "oro", target: 1, measure: (s) => s.exams.filter((e) => e.score >= 10 && e.questions.length >= 5).length },
  { id: "comeback", title: "Remontada", description: "Mejora 3 puntos en un tema que ya habías examinado", icon: "TrendingUp", tier: "oro", target: 3, measure: (s) => Math.floor(bestImprovement(s)) },
  { id: "polymath", title: "Polímata", description: "Haz exámenes de 4 asignaturas distintas", icon: "Shapes", tier: "plata", target: 4, measure: (s) => new Set(s.exams.map((e) => e.subject)).size },
  { id: "cards-100", title: "Memoria de elefante", description: "Repasa 100 flashcards", icon: "Layers", tier: "plata", target: 100, measure: (s) => s.cards.reduce((n, c) => n + c.reviews, 0) },
  { id: "mastered-20", title: "Dominado", description: "Lleva 20 tarjetas a un intervalo de 3+ semanas", icon: "BrainCircuit", tier: "oro", target: 20, measure: (s) => s.cards.filter((c) => c.interval >= 21).length },
  { id: "streak-3", title: "Calentando motores", description: "Racha de 3 días", icon: "Flame", tier: "bronce", target: 3, measure: (s) => bestStreak(s.activities) },
  { id: "streak-7", title: "Semana perfecta", description: "Racha de 7 días", icon: "Flame", tier: "plata", target: 7, measure: (s) => bestStreak(s.activities) },
  { id: "streak-30", title: "Imparable", description: "Racha de 30 días", icon: "Flame", tier: "oro", target: 30, measure: (s) => bestStreak(s.activities) },
  { id: "focus-10", title: "Modo monje", description: "Completa 10 bloques de concentración", icon: "Timer", tier: "plata", target: 10, measure: (s) => countType(s, "focus") },
  { id: "lessons-5", title: "Mente curiosa", description: "Completa 5 lecciones de Aprende", icon: "Lightbulb", tier: "bronce", target: 5, measure: (s) => Object.keys(s.lessonProgress).length },
  { id: "explorer", title: "Explorador del saber", description: "Completa lecciones de 5 categorías distintas", icon: "Compass", tier: "plata", target: 5, measure: (s) => new Set(Object.keys(s.lessonProgress).map((id) => id.split("-")[0])).size },
  { id: "summaries-5", title: "Sintetizador", description: "Crea 5 resúmenes", icon: "FileText", tier: "bronce", target: 5, measure: (s) => s.summaries.length },
  { id: "planner-10", title: "Organizado", description: "Marca como hechas 10 tareas o sesiones del planificador", icon: "CalendarCheck", tier: "plata", target: 10, measure: (s) => s.events.filter((e) => e.done).length },
  { id: "level-5", title: "Nivel 5", description: "Alcanza el nivel 5", icon: "Star", tier: "plata", target: 5, measure: (s) => levelInfo(totalXp(s.activities)).level },
  { id: "level-10", title: "Nivel 10", description: "Alcanza el nivel 10", icon: "Crown", tier: "oro", target: 10, measure: (s) => levelInfo(totalXp(s.activities)).level },
];

export function achievementStatus(s: Snapshot) {
  return ACHIEVEMENTS.map((a) => {
    const value = a.measure(s);
    return { ...a, value: Math.min(value, a.target), unlocked: value >= a.target };
  });
}

// ── XP de cada actividad ─────────────────────────────────────────────────
export function examXp(answers: { verdict: string }[], score: number): number {
  const base = answers.reduce((n, a) => n + (a.verdict === "correct" ? 10 : a.verdict === "partial" ? 5 : 0), 0);
  const bonus = score >= 8 && answers.length >= 5 ? 20 : 0;
  return base + bonus;
}

export const lessonXp = (correct: number) => 15 + correct * 5;
export const FOCUS_XP = 15;
export const SUMMARY_XP = 5;
