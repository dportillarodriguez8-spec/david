/**
 * Modelo de datos de STUDYVERSE.
 * Todo lo que lleva `demo: true` son datos de demostración: la interfaz los
 * marca con una etiqueta "DEMO" y se pueden borrar de golpe desde el banner o el perfil.
 */

export type ExplanationLevel = "basico" | "intermedio" | "avanzado";
export type Difficulty = "facil" | "media" | "dificil";
export type QuestionType = "mcq" | "tf" | "open";

export interface Profile {
  name: string;
  course: string;
  subjects: string[];
  level: ExplanationLevel;
  dailyGoalXp: number;
  dailyGoalMinutes: number;
  weeklyGoalDays: number;
  goals: string; // objetivos personales en texto libre
  avatar: string; // emoji
  createdAt: string;
}

export type ActivityType = "exam" | "flashcards" | "lesson" | "focus" | "summary" | "mission";

/** Registro de aprendizaje real. Es la fuente de XP, rachas, tiempo y estadísticas. */
export interface Activity {
  id: string;
  type: ActivityType;
  date: string; // ISO
  day: string; // YYYY-MM-DD local
  subject?: string;
  topic?: string;
  minutes: number;
  correct?: number;
  total?: number;
  xp: number;
  label: string;
  demo?: boolean;
}

export interface ExamQuestion {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[]; // mcq
  correctIndex?: number; // mcq
  correctBool?: boolean; // tf
  modelAnswer?: string; // open
  keywords?: string[]; // open (corrección local aproximada)
  explanation: string;
  concept?: string; // concepto evaluado (para errores frecuentes)
}

export type Verdict = "correct" | "partial" | "incorrect";

export interface ExamAnswer {
  value: number | boolean | string | null;
  verdict: Verdict;
  feedback?: string;
}

export interface ExamResult {
  id: string;
  subject: string;
  topic: string;
  difficulty: Difficulty;
  date: string;
  durationMin: number;
  questions: ExamQuestion[];
  answers: ExamAnswer[];
  score: number; // 0–10
  source: "ai" | "demo-bank";
  demo?: boolean;
}

export interface Deck {
  id: string;
  name: string;
  subject?: string;
  createdAt: string;
  demo?: boolean;
}

export type Rating = 0 | 1 | 2 | 3; // otra vez, difícil, bien, fácil

export interface Flashcard {
  id: string;
  deckId: string;
  front: string;
  back: string;
  createdAt: string;
  // Repetición espaciada (SM-2 simplificado)
  ease: number;
  interval: number; // días
  reps: number;
  lapses: number;
  due: string; // YYYY-MM-DD
  difficult: boolean; // marcada para repaso posterior
  lastRating?: Rating;
  reviews: number;
  correctReviews: number;
  demo?: boolean;
}

export type EventType = "exam" | "task" | "session" | "goal";

export interface PlannerEvent {
  id: string;
  type: EventType;
  title: string;
  subject?: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:MM
  durationMin?: number;
  notes?: string;
  done: boolean;
  remind: boolean;
  remindMinutesBefore: number;
  notified?: boolean;
  demo?: boolean;
}

export interface Attachment {
  name: string;
  kind: "image" | "pdf" | "text";
  mediaType: string;
  /** base64 (image/pdf) o texto plano. No se persiste para no llenar el almacenamiento. */
  data?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  attachments?: { name: string; kind: Attachment["kind"] }[];
  createdAt: string;
  error?: boolean;
}

export interface ChatThread {
  id: string;
  title: string;
  subject?: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface SummaryResult {
  title: string;
  overview: string;
  sections: { heading: string; points: string[] }[];
  keyConcepts: { term: string; definition: string }[];
  dates: { date: string; event: string }[];
  formulas: { formula: string; meaning: string }[];
  outline: string[]; // líneas de esquema; la sangría se indica con "  " por nivel
  questions: { question: string; answer: string }[];
}

export interface SummaryDoc {
  id: string;
  createdAt: string;
  source: "ai" | "local";
  fileName?: string;
  subject?: string;
  result: SummaryResult;
  demo?: boolean;
}

export interface Lesson {
  id: string;
  category: LessonCategory;
  title: string;
  hook: string;
  explanation: string[]; // párrafos
  examples: string[];
  curiosities: string[];
  quiz: { question: string; options: string[]; correctIndex: number; explanation: string }[];
  recommendation: string;
  minutes: number;
  generated?: boolean;
}

export type LessonCategory =
  | "ciencia"
  | "historia"
  | "tecnologia"
  | "psicologia"
  | "matematicas"
  | "economia"
  | "geografia"
  | "cultura"
  | "ia";

export interface LessonProgress {
  completedAt: string;
  correct: number;
  total: number;
}

export interface FocusSettings {
  workMin: number;
  shortBreakMin: number;
  longBreakMin: number;
  cyclesBeforeLong: number;
  sound: boolean;
}

export type FocusPhase = "work" | "short" | "long";

export interface FocusState {
  phase: FocusPhase;
  running: boolean;
  endsAt: number | null; // timestamp cuando está en marcha
  remainingMs: number; // cuando está en pausa
  cycle: number; // bloques de trabajo completados en la serie actual
  subject?: string;
  workedMs: number; // tiempo efectivo de trabajo en el bloque actual
  lastTick: number | null;
}
