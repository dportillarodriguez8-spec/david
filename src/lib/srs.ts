import type { Flashcard, Rating } from "./types";
import { addDays, dateKey, todayKey } from "./utils";

/**
 * Repetición espaciada basada en SM-2 (algoritmo de SuperMemo, el mismo
 * principio que usa Anki). Cada valoración ajusta la "facilidad" de la
 * tarjeta y el intervalo hasta el siguiente repaso.
 *
 *  0 = Otra vez  → se repite hoy, cuenta como fallo
 *  1 = Difícil   → intervalo corto
 *  2 = Bien      → intervalo normal
 *  3 = Fácil     → intervalo largo
 */
export function review(card: Flashcard, rating: Rating): Flashcard {
  let { ease, interval, reps, lapses } = card;

  if (rating === 0) {
    reps = 0;
    lapses += 1;
    interval = 0;
    ease = Math.max(1.3, ease - 0.2);
  } else {
    reps += 1;
    if (reps === 1) interval = rating === 1 ? 1 : rating === 2 ? 1 : 3;
    else if (reps === 2) interval = rating === 1 ? 3 : rating === 2 ? 4 : 6;
    else {
      const mult = rating === 1 ? 1.2 : rating === 2 ? ease : ease * 1.3;
      interval = Math.max(interval + 1, Math.round(interval * mult));
    }
    ease = Math.max(1.3, ease + (rating === 1 ? -0.15 : rating === 3 ? 0.15 : 0));
  }

  const due = dateKey(addDays(new Date(), interval));
  // Una tarjeta que se falla dos o más veces se marca automáticamente como difícil.
  const difficult = card.difficult || lapses >= 2 || rating === 0;

  return {
    ...card,
    ease,
    interval,
    reps,
    lapses,
    due,
    difficult,
    lastRating: rating,
    reviews: card.reviews + 1,
    correctReviews: card.correctReviews + (rating >= 2 ? 1 : 0),
  };
}

export function isDue(card: Flashcard, today = todayKey()): boolean {
  return card.due <= today;
}

/** Texto amigable del próximo intervalo para cada botón. */
export function previewInterval(card: Flashcard, rating: Rating): string {
  const next = review(card, rating);
  if (next.interval === 0) return "hoy";
  if (next.interval === 1) return "1 día";
  if (next.interval < 30) return `${next.interval} días`;
  const months = Math.round(next.interval / 30);
  return months === 1 ? "1 mes" : `${months} meses`;
}

export function newCardFields() {
  return {
    ease: 2.5,
    interval: 0,
    reps: 0,
    lapses: 0,
    due: todayKey(),
    difficult: false,
    reviews: 0,
    correctReviews: 0,
  };
}

/** XP por repaso: se premia recordar, no solo pasar tarjetas. */
export function xpForRating(rating: Rating): number {
  return [1, 2, 4, 4][rating];
}
