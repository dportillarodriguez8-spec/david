"use client";

import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";
import { useStore } from "./store";
import type { Snapshot } from "./gamification";

/** Instantánea de los datos usados por gamificación y estadísticas. */
export function useSnapshot(): Snapshot {
  const s = useStore(
    useShallow((st) => ({
      profile: st.profile,
      activities: st.activities,
      exams: st.exams,
      cards: st.cards,
      decks: st.decks,
      events: st.events,
      lessonProgress: st.lessonProgress,
      summaries: st.summaries,
      claimedMissions: st.claimedMissions,
    })),
  );
  return useMemo(() => s, [s]);
}
