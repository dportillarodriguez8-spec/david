"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  Activity,
  ChatMessage,
  ChatThread,
  Deck,
  ExamResult,
  Flashcard,
  FocusSettings,
  FocusState,
  Lesson,
  LessonProgress,
  PlannerEvent,
  Profile,
  Rating,
  SummaryDoc,
} from "./types";
import { review } from "./srs";
import { dateKey, uid } from "./utils";
import { buildDemoData } from "./demo/seed";

/**
 * Estado global persistente.
 * - Se guarda en localStorage del navegador (funciona sin conexión y sin cuenta).
 * - Si hay sesión de Supabase, `CloudSync` sincroniza este mismo estado con la nube.
 */

export interface PersistedData {
  profile: Profile | null;
  activities: Activity[];
  exams: ExamResult[];
  decks: Deck[];
  cards: Flashcard[];
  events: PlannerEvent[];
  threads: ChatThread[];
  summaries: SummaryDoc[];
  lessonProgress: Record<string, LessonProgress>;
  generatedLessons: Lesson[];
  claimedMissions: Record<string, string[]>;
  seenAchievements: string[];
  focusSettings: FocusSettings;
  focus: FocusState;
  theme: "light" | "dark" | "system";
  updatedAt: string;
}

interface Actions {
  hydrated: boolean;
  setHydrated: () => void;
  touch: () => void;

  setProfile: (p: Profile) => void;
  updateProfile: (p: Partial<Profile>) => void;
  setTheme: (t: PersistedData["theme"]) => void;

  addActivity: (a: Omit<Activity, "id" | "date" | "day"> & { date?: string }) => void;
  saveExam: (e: ExamResult, xp: number) => void;
  deleteExam: (id: string) => void;

  addDeck: (name: string, subject?: string) => string;
  updateDeck: (id: string, patch: Partial<Deck>) => void;
  deleteDeck: (id: string) => void;
  addCards: (cards: Flashcard[]) => void;
  updateCard: (id: string, patch: Partial<Flashcard>) => void;
  deleteCard: (id: string) => void;
  reviewCard: (id: string, rating: Rating) => void;

  addEvent: (e: PlannerEvent) => void;
  updateEvent: (id: string, patch: Partial<PlannerEvent>) => void;
  deleteEvent: (id: string) => void;

  createThread: (subject?: string) => string;
  appendMessage: (threadId: string, m: ChatMessage) => void;
  updateMessage: (threadId: string, msgId: string, patch: Partial<ChatMessage>) => void;
  renameThread: (threadId: string, title: string) => void;
  deleteThread: (threadId: string) => void;

  addSummary: (s: SummaryDoc) => void;
  deleteSummary: (id: string) => void;

  completeLesson: (id: string, p: LessonProgress) => void;
  addGeneratedLesson: (l: Lesson) => void;

  claimMission: (day: string, missionId: string, reward: number, title: string) => void;
  markAchievementsSeen: (ids: string[]) => void;

  setFocusSettings: (s: Partial<FocusSettings>) => void;
  setFocus: (s: Partial<FocusState>) => void;

  loadDemo: () => void;
  clearDemo: () => void;
  resetAll: () => void;
  importData: (d: Partial<PersistedData>) => void;
}

export const DEFAULT_FOCUS_SETTINGS: FocusSettings = {
  workMin: 25,
  shortBreakMin: 5,
  longBreakMin: 15,
  cyclesBeforeLong: 4,
  sound: true,
};

const initialFocus = (s = DEFAULT_FOCUS_SETTINGS): FocusState => ({
  phase: "work",
  running: false,
  endsAt: null,
  remainingMs: s.workMin * 60_000,
  cycle: 0,
  workedMs: 0,
  lastTick: null,
});

export const initialData = (): PersistedData => ({
  profile: null,
  activities: [],
  exams: [],
  decks: [],
  cards: [],
  events: [],
  threads: [],
  summaries: [],
  lessonProgress: {},
  generatedLessons: [],
  claimedMissions: {},
  seenAchievements: [],
  focusSettings: DEFAULT_FOCUS_SETTINGS,
  focus: initialFocus(),
  theme: "system",
  updatedAt: new Date(0).toISOString(),
});

const now = () => new Date().toISOString();

export const useStore = create<PersistedData & Actions>()(
  persist(
    (set, get) => ({
      ...initialData(),
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
      touch: () => set({ updatedAt: now() }),

      setProfile: (profile) => set({ profile, updatedAt: now() }),
      updateProfile: (p) =>
        set((s) => (s.profile ? { profile: { ...s.profile, ...p }, updatedAt: now() } : {})),
      setTheme: (theme) => set({ theme, updatedAt: now() }),

      addActivity: (a) => {
        const date = a.date ?? now();
        set((s) => ({
          activities: [...s.activities, { ...a, id: uid("act"), date, day: dateKey(date) }],
          updatedAt: now(),
        }));
      },

      saveExam: (e, xp) => {
        set((s) => ({ exams: [...s.exams, e], updatedAt: now() }));
        const correct = e.answers.filter((a) => a.verdict === "correct").length;
        get().addActivity({
          type: "exam",
          subject: e.subject,
          topic: e.topic,
          minutes: e.durationMin,
          correct,
          total: e.questions.length,
          xp,
          label: `Examen de ${e.subject}: ${e.topic} (${e.score.toFixed(1)})`,
          date: e.date,
          demo: e.demo,
        });
      },
      deleteExam: (id) => set((s) => ({ exams: s.exams.filter((e) => e.id !== id), updatedAt: now() })),

      addDeck: (name, subject) => {
        const id = uid("deck");
        set((s) => ({ decks: [...s.decks, { id, name, subject, createdAt: now() }], updatedAt: now() }));
        return id;
      },
      updateDeck: (id, patch) =>
        set((s) => ({ decks: s.decks.map((d) => (d.id === id ? { ...d, ...patch } : d)), updatedAt: now() })),
      deleteDeck: (id) =>
        set((s) => ({
          decks: s.decks.filter((d) => d.id !== id),
          cards: s.cards.filter((c) => c.deckId !== id),
          updatedAt: now(),
        })),
      addCards: (cards) => set((s) => ({ cards: [...s.cards, ...cards], updatedAt: now() })),
      updateCard: (id, patch) =>
        set((s) => ({ cards: s.cards.map((c) => (c.id === id ? { ...c, ...patch } : c)), updatedAt: now() })),
      deleteCard: (id) => set((s) => ({ cards: s.cards.filter((c) => c.id !== id), updatedAt: now() })),
      reviewCard: (id, rating) =>
        set((s) => ({ cards: s.cards.map((c) => (c.id === id ? review(c, rating) : c)), updatedAt: now() })),

      addEvent: (e) => set((s) => ({ events: [...s.events, e], updatedAt: now() })),
      updateEvent: (id, patch) =>
        set((s) => ({ events: s.events.map((e) => (e.id === id ? { ...e, ...patch } : e)), updatedAt: now() })),
      deleteEvent: (id) => set((s) => ({ events: s.events.filter((e) => e.id !== id), updatedAt: now() })),

      createThread: (subject) => {
        const id = uid("chat");
        set((s) => ({
          threads: [{ id, title: "Nueva conversación", subject, messages: [], updatedAt: now() }, ...s.threads],
          updatedAt: now(),
        }));
        return id;
      },
      appendMessage: (threadId, m) =>
        set((s) => ({
          threads: s.threads.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  title:
                    t.messages.length === 0 && m.role === "user"
                      ? m.content.slice(0, 60) || m.attachments?.[0]?.name || t.title
                      : t.title,
                  messages: [...t.messages, m].slice(-200),
                  updatedAt: now(),
                }
              : t,
          ),
          updatedAt: now(),
        })),
      updateMessage: (threadId, msgId, patch) =>
        set((s) => ({
          threads: s.threads.map((t) =>
            t.id === threadId
              ? { ...t, messages: t.messages.map((m) => (m.id === msgId ? { ...m, ...patch } : m)), updatedAt: now() }
              : t,
          ),
          updatedAt: now(),
        })),
      renameThread: (threadId, title) =>
        set((s) => ({ threads: s.threads.map((t) => (t.id === threadId ? { ...t, title } : t)), updatedAt: now() })),
      deleteThread: (threadId) =>
        set((s) => ({ threads: s.threads.filter((t) => t.id !== threadId), updatedAt: now() })),

      addSummary: (doc) => set((s) => ({ summaries: [doc, ...s.summaries], updatedAt: now() })),
      deleteSummary: (id) => set((s) => ({ summaries: s.summaries.filter((d) => d.id !== id), updatedAt: now() })),

      completeLesson: (id, p) =>
        set((s) => ({ lessonProgress: { ...s.lessonProgress, [id]: p }, updatedAt: now() })),
      addGeneratedLesson: (l) =>
        set((s) => ({ generatedLessons: [l, ...s.generatedLessons].slice(0, 50), updatedAt: now() })),

      claimMission: (day, missionId, reward, title) => {
        const already = get().claimedMissions[day]?.includes(missionId);
        if (already) return;
        set((s) => ({
          claimedMissions: { ...s.claimedMissions, [day]: [...(s.claimedMissions[day] ?? []), missionId] },
          updatedAt: now(),
        }));
        get().addActivity({ type: "mission", minutes: 0, xp: reward, label: `Misión: ${title}` });
      },
      markAchievementsSeen: (ids) =>
        set((s) => ({ seenAchievements: [...new Set([...s.seenAchievements, ...ids])] })),

      setFocusSettings: (patch) =>
        set((s) => {
          const focusSettings = { ...s.focusSettings, ...patch };
          // Si el temporizador está parado al inicio de una fase, refleja la nueva duración.
          const focus = !s.focus.running && s.focus.workedMs === 0 ? { ...s.focus, remainingMs: phaseMs(s.focus.phase, focusSettings) } : s.focus;
          return { focusSettings, focus, updatedAt: now() };
        }),
      setFocus: (patch) => set((s) => ({ focus: { ...s.focus, ...patch } })),

      loadDemo: () => {
        const d = buildDemoData();
        set((s) => ({
          activities: [...s.activities, ...d.activities],
          exams: [...s.exams, ...d.exams],
          decks: [...s.decks, ...d.decks],
          cards: [...s.cards, ...d.cards],
          events: [...s.events, ...d.events],
          summaries: [...s.summaries, ...d.summaries],
          updatedAt: now(),
        }));
      },
      clearDemo: () =>
        set((s) => ({
          activities: s.activities.filter((x) => !x.demo),
          exams: s.exams.filter((x) => !x.demo),
          decks: s.decks.filter((x) => !x.demo),
          cards: s.cards.filter((x) => !x.demo),
          events: s.events.filter((x) => !x.demo),
          summaries: s.summaries.filter((x) => !x.demo),
          updatedAt: now(),
        })),
      resetAll: () => set({ ...initialData(), updatedAt: now() }),
      importData: (d) => set({ ...initialData(), ...pickData(d), updatedAt: now() }),
    }),
    {
      name: "studyverse-v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => pickData(s),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);

export function phaseMs(phase: FocusState["phase"], s: FocusSettings) {
  return (phase === "work" ? s.workMin : phase === "short" ? s.shortBreakMin : s.longBreakMin) * 60_000;
}

const DATA_KEYS: (keyof PersistedData)[] = [
  "profile",
  "activities",
  "exams",
  "decks",
  "cards",
  "events",
  "threads",
  "summaries",
  "lessonProgress",
  "generatedLessons",
  "claimedMissions",
  "seenAchievements",
  "focusSettings",
  "focus",
  "theme",
  "updatedAt",
];

/** Extrae solo los datos persistibles (sin funciones ni flags de sesión). */
export function pickData(s: Partial<PersistedData>): PersistedData {
  const base = initialData();
  const out = { ...base } as Record<string, unknown>;
  for (const k of DATA_KEYS) if (s[k] !== undefined) out[k] = s[k];
  return out as unknown as PersistedData;
}

export const hasDemoData = (s: PersistedData) =>
  [s.activities, s.exams, s.decks, s.cards, s.events, s.summaries].some((list) =>
    (list as { demo?: boolean }[]).some((x) => x.demo),
  );
