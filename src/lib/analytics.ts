import type { Snapshot } from "./gamification";
import { currentStreak, dayTotals } from "./gamification";
import { isDue } from "./srs";
import { dateKey, daysBetween, formatDateShort, todayKey } from "./utils";
import type { ExamResult } from "./types";

/**
 * Análisis de rendimiento a partir de los datos reales del estudiante.
 * Nada aquí es inventado: si no hay datos, las funciones devuelven listas vacías
 * y la interfaz muestra estados vacíos.
 */

export interface SubjectStat {
  subject: string;
  exams: number;
  avgScore: number | null;
  lastScore: number | null;
  trend: number | null; // diferencia entre la media de los 2 últimos y los 2 anteriores
  accuracy: number | null; // % de respuestas correctas en exámenes
  minutes: number;
  cardsAccuracy: number | null;
}

export function subjectStats(s: Snapshot): SubjectStat[] {
  const subjects = new Set<string>([...s.exams.map((e) => e.subject), ...s.activities.filter((a) => a.subject).map((a) => a.subject!)]);
  const deckSubject = new Map(s.decks.map((d) => [d.id, d.subject]));
  return [...subjects]
    .map((subject) => {
      const exams = s.exams.filter((e) => e.subject === subject).sort((a, b) => a.date.localeCompare(b.date));
      const scores = exams.map((e) => e.score);
      const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
      let trend: number | null = null;
      if (scores.length >= 3) {
        const recent = scores.slice(-2);
        const before = scores.slice(-4, -2);
        trend = recent.reduce((a, b) => a + b, 0) / recent.length - before.reduce((a, b) => a + b, 0) / before.length;
      }
      const answers = exams.flatMap((e) => e.answers);
      const accuracy = answers.length ? (answers.filter((a) => a.verdict === "correct").length + 0.5 * answers.filter((a) => a.verdict === "partial").length) / answers.length : null;
      const cards = s.cards.filter((c) => deckSubject.get(c.deckId) === subject && c.reviews > 0);
      const totalRev = cards.reduce((n, c) => n + c.reviews, 0);
      const cardsAccuracy = totalRev ? cards.reduce((n, c) => n + c.correctReviews, 0) / totalRev : null;
      const minutes = s.activities.filter((a) => a.subject === subject).reduce((n, a) => n + a.minutes, 0);
      return { subject, exams: exams.length, avgScore: avg, lastScore: scores.at(-1) ?? null, trend, accuracy, minutes, cardsAccuracy };
    })
    .sort((a, b) => (b.avgScore ?? -1) - (a.avgScore ?? -1));
}

export interface TopicStat {
  subject: string;
  topic: string;
  attempts: number;
  lastScore: number;
  best: number;
  status: "dominado" | "en progreso" | "pendiente";
}

export function topicStats(s: Snapshot): TopicStat[] {
  const map = new Map<string, ExamResult[]>();
  for (const e of s.exams) {
    const k = `${e.subject}::${e.topic}`;
    map.set(k, [...(map.get(k) ?? []), e]);
  }
  return [...map.entries()]
    .map(([k, list]) => {
      const sorted = list.sort((a, b) => a.date.localeCompare(b.date));
      const [subject, topic] = k.split("::");
      const lastScore = sorted.at(-1)!.score;
      const recent = sorted.slice(-2).map((e) => e.score);
      const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
      const status: TopicStat["status"] = recentAvg >= 8 ? "dominado" : lastScore >= 5 ? "en progreso" : "pendiente";
      return { subject, topic, attempts: sorted.length, lastScore, best: Math.max(...sorted.map((e) => e.score)), status };
    })
    .sort((a, b) => a.lastScore - b.lastScore);
}

/** Conceptos que más se fallan (errores frecuentes). */
export function frequentErrors(s: Snapshot, limit = 8) {
  const count = new Map<string, { concept: string; subject: string; fails: number; total: number }>();
  for (const e of s.exams) {
    e.questions.forEach((q, i) => {
      const concept = q.concept?.trim() || e.topic;
      const k = `${e.subject}::${concept}`;
      const cur = count.get(k) ?? { concept, subject: e.subject, fails: 0, total: 0 };
      cur.total++;
      if (e.answers[i]?.verdict !== "correct") cur.fails++;
      count.set(k, cur);
    });
  }
  return [...count.values()].filter((c) => c.fails > 0).sort((a, b) => b.fails / b.total - a.fails / a.total || b.fails - a.fails).slice(0, limit);
}

export function scoreEvolution(s: Snapshot) {
  return [...s.exams]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => ({ date: formatDateShort(dateKey(e.date)), score: Math.round(e.score * 10) / 10, subject: e.subject, topic: e.topic }));
}

export function overallAccuracy(s: Snapshot): number | null {
  const answers = s.exams.flatMap((e) => e.answers);
  const cardsRev = s.cards.reduce((n, c) => n + c.reviews, 0);
  const cardsOk = s.cards.reduce((n, c) => n + c.correctReviews, 0);
  const total = answers.length + cardsRev;
  if (!total) return null;
  const ok = answers.filter((a) => a.verdict === "correct").length + 0.5 * answers.filter((a) => a.verdict === "partial").length + cardsOk;
  return ok / total;
}

// ── Recomendaciones inteligentes ─────────────────────────────────────────
export interface Recommendation {
  id: string;
  title: string;
  detail: string;
  href: string;
  cta: string;
  priority: number; // mayor = más importante
  tone: "primary" | "warning" | "danger" | "success" | "accent";
}

export function recommendations(s: Snapshot): Recommendation[] {
  const out: Recommendation[] = [];
  const today = todayKey();

  // 1. Exámenes próximos
  const upcoming = s.events.filter((e) => e.type === "exam" && !e.done && e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  for (const ex of upcoming.slice(0, 2)) {
    const days = daysBetween(today, ex.date);
    if (days > 14) continue;
    const practiced = s.exams.some((r) => r.subject === ex.subject && daysBetween(dateKey(r.date), today) <= 7);
    out.push({
      id: `exam-${ex.id}`,
      title: days === 0 ? `¡Hoy tienes examen: ${ex.title}!` : `${ex.title} en ${days} día${days === 1 ? "" : "s"}`,
      detail: practiced ? "Ya has practicado esta semana. Haz un repaso de tus errores frecuentes." : "Aún no has hecho ningún examen de práctica de esta asignatura esta semana.",
      href: `/exams?subject=${encodeURIComponent(ex.subject ?? "")}`,
      cta: "Practicar ahora",
      priority: 100 - days * 5,
      tone: days <= 3 ? "danger" : "warning",
    });
  }

  // 2. Tarjetas pendientes
  const due = s.cards.filter((c) => isDue(c, today)).length;
  if (due > 0) out.push({ id: "due-cards", title: `${due} flashcard${due === 1 ? "" : "s"} para repasar hoy`, detail: "Repasar justo a tiempo es lo que hace que la memoria dure.", href: "/flashcards?review=1", cta: "Repasar", priority: 70 + Math.min(due, 20), tone: "primary" });

  // 3. Asignatura más floja
  const weak = subjectStats(s).filter((x) => x.avgScore !== null && x.avgScore < 6 && x.exams >= 1).sort((a, b) => a.avgScore! - b.avgScore!)[0];
  if (weak) out.push({ id: `weak-${weak.subject}`, title: `Refuerza ${weak.subject}`, detail: `Tu media es ${weak.avgScore!.toFixed(1)}. Pide al Profesor IA que te explique los conceptos que fallas.`, href: `/tutor?subject=${encodeURIComponent(weak.subject)}`, cta: "Preguntar al profesor", priority: 65, tone: "warning" });

  // 4. Error frecuente
  const err = frequentErrors(s, 1)[0];
  if (err && err.fails >= 2) out.push({ id: `err-${err.concept}`, title: `Repasa «${err.concept}»`, detail: `Has fallado ${err.fails} de ${err.total} preguntas sobre este concepto (${err.subject}).`, href: `/tutor?subject=${encodeURIComponent(err.subject)}&q=${encodeURIComponent(`Explícame ${err.concept}`)}`, cta: "Entenderlo", priority: 60, tone: "accent" });

  // 5. Racha en riesgo
  const streak = currentStreak(s.activities);
  if (streak.days > 0 && !streak.activeToday) out.push({ id: "streak", title: `Mantén tu racha de ${streak.days} día${streak.days === 1 ? "" : "s"}`, detail: "Hoy aún no has estudiado. Con una lección o 10 tarjetas basta.", href: "/learn", cta: "Lección rápida", priority: 80, tone: "danger" });

  // 6. Mejora conseguida
  const improving = subjectStats(s).find((x) => x.trend !== null && x.trend >= 1.5);
  if (improving) out.push({ id: `up-${improving.subject}`, title: `¡Estás mejorando en ${improving.subject}!`, detail: `Tus últimas notas suben ${improving.trend!.toFixed(1)} puntos. Sigue así con un examen más difícil.`, href: `/exams?subject=${encodeURIComponent(improving.subject)}&difficulty=dificil`, cta: "Subir el nivel", priority: 40, tone: "success" });

  // 7. Meta diaria
  const t = dayTotals(s.activities);
  const goal = s.profile?.dailyGoalXp ?? 50;
  if (t.xp < goal && out.length < 4) out.push({ id: "daily", title: `Te faltan ${goal - t.xp} XP para tu meta de hoy`, detail: "Un examen corto de 5 preguntas puede darte hasta 70 XP.", href: "/exams", cta: "Hacer un examen", priority: 30, tone: "primary" });

  // 8. Sin datos todavía
  if (s.exams.length === 0) out.push({ id: "first-exam", title: "Haz tu primer examen de práctica", detail: "Así STUDYVERSE podrá detectar tus puntos fuertes y débiles.", href: "/exams", cta: "Empezar", priority: 50, tone: "primary" });
  if (s.cards.length === 0) out.push({ id: "first-cards", title: "Crea tus primeras flashcards", detail: "Pega tus apuntes y se generan automáticamente.", href: "/flashcards", cta: "Crear", priority: 35, tone: "accent" });

  return out.sort((a, b) => b.priority - a.priority);
}
