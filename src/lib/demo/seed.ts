import type { Activity, Deck, ExamAnswer, ExamResult, Flashcard, PlannerEvent, SummaryDoc } from "../types";
import { addDays, dateKey, uid } from "../utils";
import { generateBankExam } from "./questionBank";
import { newCardFields } from "../srs";
import { examXp } from "../gamification";

/**
 * DATOS DE DEMOSTRACIÓN.
 * Todos llevan `demo: true`, se muestran con la etiqueta "DEMO" y se pueden
 * eliminar desde el banner superior o desde Perfil → Datos.
 * Sirven para ver cómo se ven las estadísticas antes de tener datos propios.
 */
export function buildDemoData() {
  const iso = (daysAgo: number, hour = 18) => {
    const d = addDays(new Date(), -daysAgo);
    d.setHours(hour, 15, 0, 0);
    return d.toISOString();
  };

  const activities: Activity[] = [];
  const exams: ExamResult[] = [];

  const mkExam = (subject: string, topic: string, daysAgo: number, correctRatio: number) => {
    const qs = generateBankExam(subject, topic, "media", 6, ["mcq", "tf", "open"]) ?? [];
    const answers: ExamAnswer[] = qs.map((q, i) => {
      const ok = i / qs.length < correctRatio;
      if (q.type === "mcq") return { value: ok ? q.correctIndex! : (q.correctIndex! + 1) % (q.options!.length), verdict: ok ? "correct" : "incorrect" };
      if (q.type === "tf") return { value: ok ? q.correctBool! : !q.correctBool, verdict: ok ? "correct" : "incorrect" };
      return { value: ok ? q.modelAnswer! : "No me acuerdo", verdict: ok ? "correct" : "incorrect", feedback: ok ? "Respuesta completa." : `Respuesta modelo: ${q.modelAnswer}` };
    });
    const correct = answers.filter((a) => a.verdict === "correct").length;
    const score = Math.round((correct / Math.max(1, qs.length)) * 100) / 10;
    const date = iso(daysAgo);
    const e: ExamResult = { id: uid("exam"), subject, topic, difficulty: "media", date, durationMin: 8, questions: qs, answers, score, source: "demo-bank", demo: true };
    exams.push(e);
    activities.push({ id: uid("act"), type: "exam", date, day: dateKey(date), subject, topic, minutes: 8, correct, total: qs.length, xp: examXp(answers, score), label: `Examen de ${subject}: ${topic} (${score.toFixed(1)})`, demo: true });
  };

  mkExam("Biología", "La célula", 9, 0.5);
  mkExam("Historia", "Revolución Francesa", 7, 0.67);
  mkExam("Matemáticas", "Ecuaciones", 6, 0.34);
  mkExam("Biología", "La célula", 4, 0.84);
  mkExam("Matemáticas", "Ecuaciones", 2, 0.5);
  mkExam("Inglés", "Verb tenses", 1, 1);

  for (const [daysAgo, minutes] of [[8, 25], [6, 25], [5, 50], [3, 25], [1, 25]] as const) {
    const date = iso(daysAgo, 17);
    activities.push({ id: uid("act"), type: "focus", date, day: dateKey(date), subject: "Matemáticas", minutes, xp: 15 * (minutes / 25), label: `Concentración: ${minutes} min`, demo: true });
  }
  for (const [daysAgo, total, correct] of [[7, 20, 14], [5, 15, 12], [3, 18, 15], [2, 12, 10]] as const) {
    const date = iso(daysAgo, 20);
    activities.push({ id: uid("act"), type: "flashcards", date, day: dateKey(date), subject: "Biología", minutes: 10, correct, total, xp: correct * 4 + (total - correct), label: `Repaso de ${total} flashcards`, demo: true });
  }

  const deckId = uid("deck");
  const decks: Deck[] = [{ id: deckId, name: "Biología — La célula (demo)", subject: "Biología", createdAt: iso(10), demo: true }];
  const pairs: [string, string][] = [
    ["¿Qué orgánulo produce la energía de la célula?", "La mitocondria (respiración celular → ATP)."],
    ["¿Qué diferencia a una célula procariota de una eucariota?", "La procariota no tiene núcleo definido; la eucariota sí."],
    ["¿Dónde se realiza la fotosíntesis?", "En los cloroplastos."],
    ["¿Qué función tienen los ribosomas?", "Sintetizar proteínas."],
    ["¿Qué es la membrana plasmática?", "La envoltura que delimita la célula y regula qué entra y sale."],
    ["¿Qué estructura exclusiva tiene la célula vegetal?", "Pared celular de celulosa (y cloroplastos)."],
    ["¿Qué hace el aparato de Golgi?", "Modifica, empaqueta y distribuye proteínas y lípidos."],
    ["¿Qué contienen los lisosomas?", "Enzimas digestivas."],
  ];
  const cards: Flashcard[] = pairs.map(([front, back], i) => ({
    id: uid("card"), deckId, front, back, createdAt: iso(10), ...newCardFields(),
    ...(i < 3 ? { reps: 2, interval: 4, due: dateKey(addDays(new Date(), 2)), reviews: 3, correctReviews: 3 } : {}),
    ...(i === 4 ? { lapses: 2, difficult: true, reviews: 3, correctReviews: 1 } : {}),
    demo: true,
  }));

  const events: PlannerEvent[] = [
    { id: uid("ev"), type: "exam", title: "Examen de Matemáticas: ecuaciones", subject: "Matemáticas", date: dateKey(addDays(new Date(), 5)), time: "09:00", done: false, remind: true, remindMinutesBefore: 1440, demo: true },
    { id: uid("ev"), type: "exam", title: "Control de Historia", subject: "Historia", date: dateKey(addDays(new Date(), 12)), time: "11:00", done: false, remind: true, remindMinutesBefore: 1440, demo: true },
    { id: uid("ev"), type: "task", title: "Ejercicios de física, pág. 84", subject: "Física y Química", date: dateKey(addDays(new Date(), 1)), done: false, remind: false, remindMinutesBefore: 60, demo: true },
    { id: uid("ev"), type: "session", title: "Repasar ecuaciones de 2.º grado", subject: "Matemáticas", date: dateKey(addDays(new Date(), 2)), time: "17:30", durationMin: 45, done: false, remind: true, remindMinutesBefore: 15, demo: true },
  ];

  const summaries: SummaryDoc[] = [
    {
      id: uid("sum"),
      createdAt: iso(3),
      source: "local",
      fileName: "apuntes-revolucion-francesa.txt",
      subject: "Historia",
      demo: true,
      result: {
        title: "La Revolución Francesa (demo)",
        overview: "Proceso político y social (1789-1799) que acabó con el Antiguo Régimen en Francia y difundió los principios de libertad, igualdad y soberanía nacional.",
        sections: [
          { heading: "Causas", points: ["Crisis económica y deuda de la monarquía.", "Sociedad estamental con privilegios para nobleza y clero.", "Difusión de las ideas ilustradas."] },
          { heading: "Etapas", points: ["Monarquía constitucional (1789-1792).", "República y el Terror (1792-1794).", "Directorio (1795-1799)."] },
        ],
        keyConcepts: [
          { term: "Antiguo Régimen", definition: "Sistema político, social y económico basado en la monarquía absoluta y la sociedad estamental." },
          { term: "Soberanía nacional", definition: "El poder reside en la nación, no en el rey." },
        ],
        dates: [
          { date: "14 de julio de 1789", event: "Toma de la Bastilla" },
          { date: "Agosto de 1789", event: "Declaración de los Derechos del Hombre y del Ciudadano" },
          { date: "1799", event: "Golpe de Estado de Napoleón (18 de brumario)" },
        ],
        formulas: [],
        outline: ["Revolución Francesa", "  Causas", "    Económicas", "    Sociales", "    Ideológicas", "  Etapas", "    Monarquía constitucional", "    República", "    Directorio"],
        questions: [
          { question: "¿Qué hecho se considera el inicio de la Revolución?", answer: "La toma de la Bastilla, el 14 de julio de 1789." },
          { question: "¿Qué es la soberanía nacional?", answer: "La idea de que el poder reside en la nación." },
        ],
      },
    },
  ];
  const sumDate = summaries[0].createdAt;
  activities.push({ id: uid("act"), type: "summary", date: sumDate, day: dateKey(sumDate), subject: "Historia", minutes: 5, xp: 5, label: "Resumen: La Revolución Francesa", demo: true });

  return { activities, exams, decks, cards, events, summaries };
}
